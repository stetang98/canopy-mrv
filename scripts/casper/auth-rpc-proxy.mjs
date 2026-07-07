#!/usr/bin/env node
import http from "node:http";

const listenHost = process.env.RPC_PROXY_HOST ?? "127.0.0.1";
const listenPort = Number.parseInt(process.env.RPC_PROXY_PORT ?? "7777", 10);
const upstreamUrl = new URL(
  process.env.RPC_UPSTREAM ?? "https://node.testnet.cspr.cloud/rpc",
);
const maxBodyBytes = Number.parseInt(
  process.env.RPC_PROXY_MAX_BODY_BYTES ?? `${25 * 1024 * 1024}`,
  10,
);

function redactedUrlForLogs(url) {
  const safeUrl = new URL(url.href);
  safeUrl.username = "";
  safeUrl.password = "";
  safeUrl.search = "";
  safeUrl.hash = "";
  return `${safeUrl.origin}${safeUrl.pathname}`;
}

function upstreamHeaders() {
  const headers = {
    accept: "application/json",
    "content-type": "application/json",
  };

  if (process.env.TATUM_API_KEY) {
    headers["x-api-key"] = process.env.TATUM_API_KEY;
  }

  if (process.env.CSPR_CLOUD_TOKEN) {
    headers.authorization = `Bearer ${process.env.CSPR_CLOUD_TOKEN}`;
  }

  if (process.env.RPC_AUTH_HEADER) {
    const [name, ...valueParts] = process.env.RPC_AUTH_HEADER.split(":");
    const value = valueParts.join(":").trim();
    if (!name || !value) {
      throw new Error("RPC_AUTH_HEADER must be formatted as 'Header-Name: value'");
    }
    headers[name.trim()] = value;
  }

  return headers;
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    request.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBodyBytes) {
        request.destroy(new Error(`Request body exceeds ${maxBodyBytes} bytes`));
        return;
      }
      chunks.push(chunk);
    });

    request.on("end", () => resolve(Buffer.concat(chunks)));
    request.on("error", reject);
  });
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "content-type": "application/json" });
  response.end(JSON.stringify(payload));
}

const server = http.createServer(async (request, response) => {
  if (request.url === "/health") {
    sendJson(response, 200, { ok: true, upstream: upstreamUrl.origin });
    return;
  }

  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Only POST JSON-RPC requests are proxied" });
    return;
  }

  try {
    const body = await readRequestBody(request);
    const upstreamResponse = await fetch(upstreamUrl, {
      method: "POST",
      headers: upstreamHeaders(),
      body,
    });
    const responseBody = await upstreamResponse.arrayBuffer();

    response.writeHead(upstreamResponse.status, {
      "content-type": upstreamResponse.headers.get("content-type") ?? "application/json",
    });
    response.end(Buffer.from(responseBody));
  } catch (error) {
    sendJson(response, 502, {
      error: error instanceof Error ? error.message : "RPC proxy error",
    });
  }
});

server.listen(listenPort, listenHost, () => {
  console.log(`Casper RPC proxy listening on http://${listenHost}:${listenPort}`);
  console.log(`Forwarding JSON-RPC to ${redactedUrlForLogs(upstreamUrl)}`);
});
