import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

const state = globalThis as typeof globalThis & { mauStoreDb?: PrismaClient };
let client: PrismaClient | undefined;

export function db() {
  const cached = state.mauStoreDb ?? client;
  if (cached) return cached;
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum dikonfigurasi.");

  const url = new URL(process.env.DATABASE_URL);
  if (!["mysql:", "mariadb:"].includes(url.protocol) || url.pathname.length < 2) {
    throw new Error("DATABASE_URL harus mengarah ke database MariaDB.");
  }

  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    connectionLimit: 5,
    timezone: "+00:00",
    ssl: url.searchParams.get("ssl") === "true" ? { rejectUnauthorized: true } : undefined,
  });
  client = new PrismaClient({ adapter });
  if (process.env.NODE_ENV !== "production") state.mauStoreDb = client;
  return client;
}
