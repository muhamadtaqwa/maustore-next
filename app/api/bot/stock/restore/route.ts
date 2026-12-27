import { botStock } from "@/lib/bot-stock";

export function POST(request: Request) {
  return botStock(request, "restore");
}
