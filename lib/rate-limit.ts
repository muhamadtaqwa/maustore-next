import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };

const stores = new Map<string, Map<string, Bucket>>();
const MAX_ENTRIES = 2000;

export function checkRateLimit(namespace: string, key: string, max: number, windowMs: number) {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map();
    stores.set(namespace, store);
  }
  const now = Date.now();
  if (store.size >= MAX_ENTRIES) {
    for (const [k, v] of store) {
      if (v.resetAt <= now) store.delete(k);
    }
    while (store.size >= MAX_ENTRIES) {
      const oldest = store.keys().next().value;
      if (oldest === undefined) break;
      store.delete(oldest);
    }
  }
  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= max) return false;
  existing.count++;
  store.delete(key);
  store.set(key, existing);
  return true;
}

export function clearRateLimit(namespace: string, key: string) {
  stores.get(namespace)?.delete(key);
}

export function ipFromRequest(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
}

export async function clientIp() {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip")?.trim() ||
    "unknown";
}
