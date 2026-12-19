import { getIdentity } from "../cursor/identity.js";
import { cleanPayload, ownerKey, readStore, writeStore } from "../lib/store.js";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "private, no-store" },
  });
}

async function viewer(request) {
  const identity = await getIdentity(request);
  if (!identity.verified) return null;
  return identity;
}

export async function GET(request) {
  const identity = await viewer(request);
  if (!identity) return json(401, { error: "unauthorized" });
  const store = await readStore(ownerKey(identity));
  return json(200, store);
}

export async function PUT(request) {
  const identity = await viewer(request);
  if (!identity) return json(401, { error: "unauthorized" });
  let body;
  try {
    body = await request.json();
  } catch (error) {
    return json(400, { error: "invalid_json" });
  }
  const payload = cleanPayload(body && body.data);
  const version = Number(body && body.version);
  if (!payload || !Number.isInteger(version) || version < 0) return json(400, { error: "invalid_payload" });
  const result = await writeStore(ownerKey(identity), version, payload);
  if (!result.ok) return json(409, result.store);
  return json(200, result.store);
}
