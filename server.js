import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { getIdentity } from "./cursor/identity.js";
import { cleanPayload, ownerKey, readStore, writeStore } from "./lib/store.js";

const root = resolve(".");
const port = Number(process.env.PORT || 8090);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".css": "text/css; charset=utf-8",
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "content-type": type || "application/json; charset=utf-8",
    "cache-control": "private, no-store",
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_500_000) throw new Error("too_large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function handleApi(req, res) {
  const identity = await getIdentity(req);
  if (!identity.verified) {
    send(res, 401, JSON.stringify({ error: "unauthorized" }));
    return;
  }
  const key = ownerKey(identity);
  if (req.method === "GET") {
    send(res, 200, JSON.stringify(await readStore(key)));
    return;
  }
  if (req.method === "PUT") {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (error) {
      send(res, 400, JSON.stringify({ error: "invalid_json" }));
      return;
    }
    const payload = cleanPayload(body && body.data);
    const version = Number(body && body.version);
    if (!payload || !Number.isInteger(version) || version < 0) {
      send(res, 400, JSON.stringify({ error: "invalid_payload" }));
      return;
    }
    const result = await writeStore(key, version, payload);
    send(res, result.ok ? 200 : 409, JSON.stringify(result.store));
    return;
  }
  send(res, 405, JSON.stringify({ error: "method_not_allowed" }));
}

async function handleStatic(req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const filePath = resolve(join(root, normalize(pathname)));
  if (!filePath.startsWith(root)) {
    send(res, 403, "forbidden", "text/plain; charset=utf-8");
    return;
  }
  const blocked = ["/server.js", "/lib/", "/scripts/", "/migrations/", "/cursor/", "/node_modules/", "/.pglite/", "/package.json", "/cursor-app.json"];
  if (blocked.some((item) => pathname === item || pathname.startsWith(item))) {
    send(res, 404, "not found", "text/plain; charset=utf-8");
    return;
  }
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("missing");
    const body = await readFile(filePath);
    send(res, 200, body, types[extname(filePath)] || "application/octet-stream");
  } catch (error) {
    send(res, 404, "not found", "text/plain; charset=utf-8");
  }
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname === "/api/dados") {
      await handleApi(req, res);
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      send(res, 405, "method not allowed", "text/plain; charset=utf-8");
      return;
    }
    await handleStatic(req, res);
  } catch (error) {
    send(res, 500, JSON.stringify({ error: "server_error" }));
  }
}).listen(port, "0.0.0.0", () => {
  console.log("HT Hora Trabalhada em http://127.0.0.1:" + port);
});
