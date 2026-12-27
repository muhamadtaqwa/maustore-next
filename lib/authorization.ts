import { createHash, timingSafeEqual } from "node:crypto";

export function matchesSecret(provided: string, expected: string | undefined) {
  if (!expected || !provided) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}

export function botAuthorized(request: Request) {
  const token = request.headers.get("x-bot-token") || request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  return matchesSecret(token, process.env.BOT_SYNC_TOKEN);
}
