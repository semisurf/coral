"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const MIN_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Asks the server for the page again when someone comes back to its tab. That
 * counts as a visit, and shows them as signed out if their session has ended.
 */
export function SessionRefresh() {
  const router = useRouter();

  useEffect(() => {
    let lastRefresh = Date.now();
    const refresh = () => {
      const isTooSoon = Date.now() - lastRefresh < MIN_INTERVAL_MS;
      if (document.visibilityState !== "visible" || isTooSoon) return;
      lastRefresh = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);

  return null;
}
