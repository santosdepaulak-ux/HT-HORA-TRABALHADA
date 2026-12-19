import { sql } from "./db.js";

const MAX_BYTES = 1_500_000;

export function ownerKey(identity) {
  const stage = identity.stage === "preview" ? "preview" : (identity.stage === "production" ? "production" : "local");
  return stage + ":" + identity.sub;
}

export function cleanPayload(input) {
  if (!input || typeof input !== "object") return null;
  if (!Array.isArray(input.partners) || typeof input.days !== "object" || input.days === null) return null;
  const raw = JSON.stringify({ partners: input.partners, days: input.days });
  if (raw.length > MAX_BYTES) return null;
  return JSON.parse(raw);
}

export async function readStore(key) {
  const rows = await sql("select version, payload from app_store where owner_key = $1", [key]);
  if (!rows.length) {
    return { version: 0, data: { partners: [], days: {} } };
  }
  const payload = rows[0].payload || {};
  return {
    version: Number(rows[0].version) || 0,
    data: {
      partners: Array.isArray(payload.partners) ? payload.partners : [],
      days: payload.days && typeof payload.days === "object" ? payload.days : {},
    },
  };
}

export async function writeStore(key, expectedVersion, payload) {
  const current = await readStore(key);
  if (current.version !== expectedVersion) {
    return { ok: false, conflict: true, store: current };
  }
  const nextVersion = current.version + 1;
  if (current.version === 0) {
    await sql(
      "insert into app_store (owner_key, version, payload, updated_at) values ($1, $2, $3::jsonb, now())",
      [key, nextVersion, JSON.stringify(payload)],
    );
  } else {
    const updated = await sql(
      "update app_store set version = $2, payload = $3::jsonb, updated_at = now() where owner_key = $1 and version = $4 returning version",
      [key, nextVersion, JSON.stringify(payload), expectedVersion],
    );
    if (!updated.length) {
      return { ok: false, conflict: true, store: await readStore(key) };
    }
  }
  return { ok: true, store: { version: nextVersion, data: payload } };
}
