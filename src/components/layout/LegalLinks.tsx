"use client";
import { useT } from "@/i18n/client";
import Link from "next/link";

/** "Non-commercial" note + Impressum · Privacy · Terms on one line, for the footer and the home page. */
export function LegalLinks({ className = "" }: { className?: string }) {
  const { footer: t } = useT();
  return (
    <nav
      className={`flex flex-wrap justify-center gap-x-3 ${className}`}
      aria-label={t.legal}
    >
      <span>{t.nonCommercial}</span>
      <span aria-hidden>·</span>
      <Link href="/impressum" className="hover:text-white">
        {t.impressum}
      </Link>
      <span aria-hidden>·</span>
      <Link href="/privacy" className="hover:text-white">
        {t.privacy}
      </Link>
      <span aria-hidden>·</span>
      <Link href="/terms" className="hover:text-white">
        {t.terms}
      </Link>
    </nav>
  );
}
