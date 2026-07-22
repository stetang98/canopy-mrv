import { useEffect, useState } from "react";

// Reads the recorded assessment back from Casper Testnet and checks that the
// hashes this cockpit computed locally are the ones actually written on chain.
//
// This is a read-only path: the public node needs no key, no wallet, and no
// gas. Writes stay restricted to the contract's authorized agent.

const EXPLORER = "https://testnet.cspr.live/transaction/";

interface ChainState {
  status: "loading" | "ready" | "unavailable";
  blockHeight?: number;
  executionError?: string | null;
  gasConsumed?: string;
  onChainHashes: string[];
}

export function ChainProof({
  evidenceHash,
  reportHash,
  transactionHash
}: {
  evidenceHash: string;
  reportHash: string;
  transactionHash: string;
}) {
  const [state, setState] = useState<ChainState>({
    status: "loading",
    onChainHashes: []
  });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading", onChainHashes: [] });

    fetch("/api/casper", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: "info_get_transaction",
        params: { transaction_hash: { Version1: transactionHash } }
      })
    })
      .then((response) => response.json())
      .then((payload) => {
        if (cancelled) return;
        const info = payload?.result?.execution_info;
        const result = info?.execution_result?.Version2;
        if (!info || !result) {
          setState({ status: "unavailable", onChainHashes: [] });
          return;
        }
        setState({
          status: "ready",
          blockHeight: info.block_height,
          executionError: result.error_message ?? null,
          gasConsumed: result.consumed,
          onChainHashes: collectHashes(result.effects ?? [])
        });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "unavailable", onChainHashes: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [transactionHash]);

  const evidenceMatches = state.onChainHashes.includes(evidenceHash);
  const reportMatches = state.onChainHashes.includes(reportHash);

  return (
    <div className="chainProof">
      {state.status === "loading" && <p className="chainNote">Reading Casper Testnet…</p>}

      {state.status === "unavailable" && (
        <p className="chainNote">
          Live chain read unavailable right now. The recorded transaction is still
          verifiable directly on{" "}
          <a href={`${EXPLORER}${transactionHash}`} rel="noreferrer" target="_blank">
            cspr.live
          </a>
          .
        </p>
      )}

      {state.status === "ready" && (
        <>
          <div className="chainRows">
            <div>
              <span>Block</span>
              <strong>{state.blockHeight?.toLocaleString() ?? "—"}</strong>
            </div>
            <div>
              <span>Execution</span>
              <strong>{state.executionError ? "reverted" : "no error"}</strong>
            </div>
            <div>
              <span>Gas consumed</span>
              <strong>{Number(state.gasConsumed ?? 0).toLocaleString()}</strong>
            </div>
          </div>

          <div className="flagList">
            <span className={evidenceMatches ? "flag ok" : "flag"}>
              {evidenceMatches ? "evidence hash matches chain" : "evidence hash not found on chain"}
            </span>
            <span className={reportMatches ? "flag ok" : "flag"}>
              {reportMatches ? "report hash matches chain" : "report hash not found on chain"}
            </span>
          </div>

          <p className="chainNote">
            Hashes above were decoded from the bytes this contract call wrote to
            global state, then compared with the hashes computed in your browser.{" "}
            <a href={`${EXPLORER}${transactionHash}`} rel="noreferrer" target="_blank">
              View transaction
            </a>
          </p>
        </>
      )}
    </div>
  );
}

// Casper serializes a String as a 4-byte little-endian length followed by UTF-8
// bytes. The written payload is an opaque `Any` blob, so rather than assuming a
// field layout we scan it for length-prefixed strings and keep the hashes.
function collectHashes(effects: Array<Record<string, unknown>>): string[] {
  const found = new Set<string>();

  for (const effect of effects) {
    const kind = effect?.kind as Record<string, unknown> | undefined;
    const write = kind?.Write as Record<string, unknown> | undefined;
    const clValue = write?.CLValue as { cl_type?: string; bytes?: string } | undefined;
    if (!clValue?.bytes) continue;

    for (const value of readStrings(clValue.bytes)) {
      if (value.startsWith("sha256:")) found.add(value);
    }
  }

  return [...found];
}

function readStrings(hex: string): string[] {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const values: string[] = [];
  let cursor = 0;

  while (cursor + 4 <= bytes.length) {
    const length =
      bytes[cursor] |
      (bytes[cursor + 1] << 8) |
      (bytes[cursor + 2] << 16) |
      (bytes[cursor + 3] << 24);

    if (length >= 1 && length <= 200 && cursor + 4 + length <= bytes.length) {
      try {
        const text = decoder.decode(bytes.slice(cursor + 4, cursor + 4 + length));
        if (/^[\x20-\x7e]+$/.test(text)) {
          values.push(text);
          cursor += 4 + length;
          continue;
        }
      } catch {
        // Not a string at this offset; fall through and keep scanning.
      }
    }

    cursor += 1;
  }

  return values;
}
