# Judge Playbook

A five-minute path to verifying CanopyMRV, plus the deeper checks if you want them.
Nothing here needs a wallet, a key, an API token, or testnet CSPR.

**Live cockpit:** https://canopy-mrv.vercel.app
**Demo video (49 seconds):** https://youtu.be/x371ZInTrww
**Source:** https://github.com/stetang98/canopy-mrv

---

## What this project claims

Before a carbon credit is issued, someone has to decide whether the evidence
supports issuing it. That decision is usually opaque. CanopyMRV makes it an
agent decision with a receipt: the agent validates an evidence bundle, scores
freshness and conflict risk, hashes both the evidence and its own report, and
the resulting `ISSUE` or `FREEZE` verdict is recorded on Casper Testnet.

The claim worth testing is therefore narrow and checkable: **the verdict you see
in the browser is the verdict that is recorded on chain.**

---

## Five-minute verification

### 1. Open the cockpit — 60 seconds

Go to https://canopy-mrv.vercel.app.

It opens on **Clean issuance**. You should see verdict `ISSUE`, an MRV score of
`91.4/100`, and `1,280` demo credits against a Kampot mangrove restoration
bundle.

Switch to **Conflict freeze** in the header. The same project now returns
`FREEZE`, score `0`, `0` credits, and registry state `Frozen`. The `Risk Flags`
panel explains why.

That is the product thesis in two clicks: the same registry, two evidence
bundles, two opposite and explained outcomes.

### 2. Read the chain verification panel — 90 seconds

On the right, the **Casper Testnet Verification** panel is doing the check for
you, live, on page load. For each scenario it fetches the Testnet transaction
that recorded that assessment, decodes the strings that contract call wrote
into global state, and compares them against the hashes your browser just
computed locally.

Expect, for both scenarios:

- a real block height
- `Execution: no error`
- `evidence hash matches chain`
- `report hash matches chain`

If those two badges are green, the local verdict and the on-chain record agree.

### 3. Cross-check on the public explorer — 2 minutes

Do not take our panel's word for it. The panel links to `cspr.live` for each
scenario, or go directly:

| What | Link |
|---|---|
| Contract deploy | https://testnet.cspr.live/transaction/b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b |
| `register_project` | https://testnet.cspr.live/transaction/b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72 |
| Clean `submit_assessment` → ISSUE | https://testnet.cspr.live/transaction/343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082 |
| Conflict `submit_assessment` → FREEZE | https://testnet.cspr.live/transaction/2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a |

Contract hash: `contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b`
Package hash: `hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0`

### 4. Query the node yourself — 30 seconds

The cockpit reads through a same-origin proxy because the public Casper node
sends no CORS headers. The proxy forwards three read-only methods and rejects
everything else. You can call it directly:

```bash
curl -s -X POST https://canopy-mrv.vercel.app/api/casper \
  -H "Content-Type: application/json" \
  -d '{"method":"info_get_transaction","params":{"transaction_hash":{"Version1":"343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082"}}}'
```

Or skip us entirely and ask the public node, which is what the proxy talks to:

```bash
curl -s -X POST https://node.testnet.casper.network/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"info_get_transaction","params":{"transaction_hash":{"Version1":"343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082"}}}'
```

---

## Deeper checks

### Reproduce the hashes locally

Requires pnpm and Node 24+.

```bash
git clone https://github.com/stetang98/canopy-mrv
cd canopy-mrv
pnpm install
pnpm demo:agent      # clean bundle  -> ISSUE
pnpm demo:conflict   # conflict bundle -> FREEZE
```

The `evidenceHash` and `reportHash` these print are the same values the
browser computes and the same values written on chain. Hashing is canonical
and deterministic, so your machine should produce them byte for byte.

### Run the test suite

```bash
pnpm test        # 20 Vitest tests
pnpm typecheck   # core + web
pnpm build       # production bundle
```

### Check the contract

```bash
pnpm contract:check   # fmt, clippy -D warnings, cargo check, wasm32 check
pnpm contract:build   # produces the Odra WASM artifact
```

The contract source is `contracts/canopy-mrv-registry/src/lib.rs`. The parts
worth reading are the authorization guard (`assert_authorized`), the score
validation and freeze logic in `submit_assessment`, and the checked credit
arithmetic that makes overflow a revert rather than a wrap.

---

## Where to look in the code

| Concern | File |
|---|---|
| MRV scoring, risk flags, deterministic hashing | `packages/core/src/` |
| Registry model mirroring the contract | `packages/core/src/` |
| Casper/Odra registry contract | `contracts/canopy-mrv-registry/src/lib.rs` |
| Cockpit UI | `apps/web/src/App.tsx` |
| Live chain verification | `apps/web/src/ChainProof.tsx` |
| Read-only RPC proxy | `api/casper.mjs` |
| Testnet deployment script and record | `scripts/casper/`, `docs/TESTNET_DEPLOYMENT.md` |

---

## What this project does not do

Stated plainly so you do not have to go looking for it.

- **Evidence is fixture-based.** The two bundles in `fixtures/evidence/` stand
  in for live satellite and auditor feeds. The agent logic is real; the inputs
  are staged.
- **The browser does not sign contract calls.** The cockpit reads chain state
  and verifies it, but writes are made by the contract's authorized agent out
  of band. The contract deliberately restricts writes — an open write path
  would defeat the point of an auditable registry — so a wallet-connect demo
  would return `UnauthorizedCaller` rather than demonstrate anything.
- **Contract behavior is compile-checked, not runtime-tested.** Odra
  host/runtime tests are the next piece of work, not a finished one.
- **`FREEZE` does not revoke already-issued credits.** It records a zero-credit
  assessment and blocks future issuance for that project.

The roadmap for each of these is in the Launch Plan section of the
[README](README.md).
