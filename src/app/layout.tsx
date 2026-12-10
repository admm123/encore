import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PageViewTracker } from "@/components/layout/PageViewTracker";
import { LocaleProvider } from "@/i18n/client";
import { getLocale, getT } from "@/i18n/server";
import { SITE } from "@/config/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getT();
  return {
    title: {
      default: `${SITE.name} — ${site.tagline}`,
      template: `%s · ${SITE.name}`,
    },
    description: site.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body className="antialiased">
        <LocaleProvider locale={locale}>
          <PageViewTracker />
          <Navbar />
          {children}
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
