"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackPageView } from "@/lib/tracking/client";

/** Counts a page view on every page change (anonymous, no cookies). */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && !pathname.startsWith("/admin")) trackPageView(pathname);
  }, [pathname]);
  return null;
}
