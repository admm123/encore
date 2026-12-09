import Link from "next/link";

/** Impressum · Privacy · Terms, for the footer and the home page. */
export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav
      className={`flex justify-center gap-3 ${className}`}
      aria-label="Legal"
    >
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
