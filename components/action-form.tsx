"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type FormState = { error?: string };
export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

export function ActionForm({ action, children, label }: { action: FormAction; children: ReactNode; label: string }) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form action={dispatch} className="grid gap-4">
      {children}
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{state.error}</p>}
      <Button disabled={pending}>{pending ? "Memproses…" : label}</Button>
    </form>
  );
}
