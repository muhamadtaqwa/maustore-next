"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Delivery = { error?: string; content?: { name: string; text: string }[] };

export function DeliveryForm({ invoice }: { invoice: string }) {
  const [result, setResult] = useState<Delivery>({});
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setResult({});
    try {
      const response = await fetch("/cek-pesanan/" + encodeURIComponent(invoice) + "/delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.get("phone") }),
      });
      setResult(await response.json() as Delivery);
    } catch {
      setResult({ error: "Produk digital belum bisa ditampilkan. Coba lagi." });
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={submit} className="grid gap-3">
    <label className="form-label">Nomor WhatsApp saat checkout<Input name="phone" type="tel" autoComplete="tel" required /></label>
    <Button disabled={pending} className="w-fit">{pending ? "Memproses…" : "Tampilkan produk digital"}</Button>
    {result.error && <p role="alert" className="text-sm text-red-800">{result.error}</p>}
    {result.content?.map((item, index) => <article key={index} className="rounded-xl bg-muted p-4"><h3 className="font-bold">{item.name}</h3><pre className="mt-2 whitespace-pre-wrap break-words font-sans text-sm">{item.text}</pre></article>)}
  </form>;
}
