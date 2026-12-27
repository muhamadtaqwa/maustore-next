import "dotenv/config";
import mariadb from "mariadb";
import { hash } from "bcryptjs";
import { z } from "zod";

const input = z.object({
  database: z.url({ protocol: /^mysql$|^mariadb$/ }),
  name: z.string().trim().min(1).max(255),
  email: z.email().max(255),
  password: z.string().min(12).refine((value) => Buffer.byteLength(value) <= 72),
}).safeParse({
  database: process.env.DATABASE_URL,
  name: process.env.ADMIN_NAME,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});

if (!input.success) {
  console.error("Isi DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, dan ADMIN_PASSWORD (12 karakter hingga 72 byte).");
  process.exit(1);
}

const { database, name, email, password } = input.data;
const url = new URL(database);
const connection = await mariadb.createConnection({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.slice(1)),
  timezone: "+00:00",
  ssl: url.searchParams.get("ssl") === "true" ? { rejectUnauthorized: true } : undefined,
});
try {
  await connection.query(
    "INSERT INTO users (name, email, password, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
    [name, email.toLowerCase(), await hash(password, 12)],
  );
  console.log("Akun admin dibuat.");
} catch (error) {
  if (error.code !== "ER_DUP_ENTRY") throw error;
  console.error("Email sudah digunakan.");
  process.exitCode = 1;
} finally {
  await connection.end();
}
