// Same-origin proxy for public Casper Testnet JSON-RPC reads.
//
// The public node does not send CORS headers, so the browser cannot call it
// directly. This function forwards a small allowlist of read-only methods and
// nothing else, so it cannot be used as a general-purpose relay.

const RPC_ENDPOINT = "https://node.testnet.casper.network/rpc";
const ALLOWED_METHODS = new Set([
  "info_get_status",
  "info_get_transaction",
  "query_global_state"
]);

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.status(405).json({ error: "Use POST." });
    return;
  }

  let body = request.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      response.status(400).json({ error: "Body must be JSON." });
      return;
    }
  }

  const method = body?.method;
  if (!ALLOWED_METHODS.has(method)) {
    response.status(400).json({ error: "Method not allowed." });
    return;
  }

  try {
    const upstream = await fetch(RPC_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method,
        params: body?.params ?? {}
      })
    });

    const payload = await upstream.json();
    // Chain history for a finalized transaction never changes, so this is
    // aggressively cacheable at the edge.
    response.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
    response.status(200).json(payload);
  } catch {
    response.status(502).json({ error: "Casper node unavailable." });
  }
}
