import type { ReactNode } from "react";
import { LegalLinks } from "@/components/layout/LegalLinks";

/**
 * The frame of a one-screen home page: background picture, content, credits at the bottom.
 * data-home hides the site footer (globals.css), because the credits are shown here.
 */
export function HomeShell({
  image,
  credits,
  children,
}: {
  image: string;
  credits: ReactNode;
  children: ReactNode;
}) {
  return (
    // at least one screen tall; content is sized to fit, so it only scrolls on very small screens
    <main
      data-home
      className="relative isolate flex min-h-[calc(100dvh-var(--nav-h))] flex-col overflow-hidden"
    >
      {/* the picture is prepared dark beforehand and dimmed further towards the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(7,7,12,0.45)_0%,rgba(7,7,12,0.8)_70%,#07070c_100%)]"
      />
      {/* keeps the small print at the bottom readable */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#07070c] via-[#07070c]/80 to-transparent"
      />
      {children}
      <div className="px-13 pb-4 text-center sm:px-4 text-[11px] text-white/30 short:pb-2">
        {credits}
        <LegalLinks className="mt-1" />
      </div>
    </main>
  );
}

const PHOTOS = {
  concert: {
    by: "Hanny Naibaho / Unsplash",
    href: "https://unsplash.com/photos/purple-and-red-led-lights-XH2JH5U3fe0",
  },
  cinema: {
    by: "Felix Mooneeram / Unsplash",
    href: "https://commons.wikimedia.org/wiki/File:Disused_Cinema_(Unsplash).jpg",
  },
  earth: {
    by: "NASA",
    href: "https://commons.wikimedia.org/wiki/File:ISS-53_Southern_Europe_with_the_%27boot%27_of_Italy_at_night.jpg",
  },
};

export function PhotoCredit({ photo }: { photo: keyof typeof PHOTOS }) {
  return (
    <a href={PHOTOS[photo].href} className="hover:text-white/60">
      {PHOTOS[photo].by}
    </a>
  );
}
