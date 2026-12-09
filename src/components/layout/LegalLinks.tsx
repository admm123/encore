import Link from "next/link";

/** "Non-commercial" note + Impressum · Privacy · Terms on one line, for the footer and the home page. */
export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav className={`flex flex-wrap justify-center gap-x-3 ${className}`} aria-label="Legal">
      <span>Free, non-commercial hobby project. No ads, no income.</span>
      <span aria-hidden>·</span>
      <Link href="/impressum" className="hover:text-white">
        Impressum
      </Link>
      <span aria-hidden>·</span>
      <Link href="/privacy" className="hover:text-white">
        Privacy
      </Link>
      <span aria-hidden>·</span>
      <Link href="/terms" className="hover:text-white">
        Terms
      </Link>
    </nav>
  );
}
