import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const cookieName = "maustore-admin";
const duration = 8 * 60 * 60;

function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export const admin = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !process.env.DATABASE_URL) return null;
  const session = await db().adminSession.findFirst({
    where: { tokenHash: hash(token), expiresAt: { gt: new Date() } },
    select: { user: { select: { id: true, name: true } } },
  });
  return session?.user ?? null;
});

export async function requireAdmin() {
  const user = await admin();
  if (!user) redirect("/dashboard/login");
  return user;
}

export async function startAdminSession(userId: bigint) {
  const token = randomBytes(32).toString("hex");
  await db().$transaction([
    db().adminSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    db().adminSession.create({ data: { userId, tokenHash: hash(token), expiresAt: new Date(Date.now() + duration * 1000) } }),
  ]);
  (await cookies()).set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: duration,
  });
}

export async function endAdminSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token && process.env.DATABASE_URL) await db().adminSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(cookieName);
}
