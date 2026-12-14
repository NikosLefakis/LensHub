"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Simple polling so a conversation picks up the other person's reply without a manual reload.
export function AutoRefresh({ everyMs = 8000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => clearInterval(id);
  }, [router, everyMs]);
  return null;
}
