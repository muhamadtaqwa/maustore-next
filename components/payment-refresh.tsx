"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type Props = {
  invoice: string;
  initialStatus: string;
  initialProofUploaded: boolean;
  expiredAt: string | null;
};

type StatusPayload = {
  status: string;
  proof_uploaded: boolean;
};

export function PaymentRefresh({ invoice, initialStatus, initialProofUploaded, expiredAt }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (initialStatus !== "pending") return;
    const expiryTime = expiredAt ? Date.parse(expiredAt) : null;
    let active = true;

    const timer = window.setInterval(async () => {
      if (!active || document.visibilityState !== "visible") return;
      if (!initialProofUploaded && expiryTime !== null && Date.now() >= expiryTime) {
        window.clearInterval(timer);
        router.refresh();
        return;
      }
      try {
        const response = await fetch("/checkout/" + encodeURIComponent(invoice) + "/status", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as StatusPayload;
        if (!active) return;
        if (data.status !== initialStatus || data.proof_uploaded !== initialProofUploaded) {
          window.clearInterval(timer);
          router.refresh();
        }
      } catch {
        // Ignore transient network errors and retry on the next interval.
      }
    }, 15_000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [invoice, initialStatus, initialProofUploaded, expiredAt, router]);

  return null;
}
