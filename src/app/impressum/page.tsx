import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { ImpressumEn } from "@/components/legal/impressum.en";
import { ImpressumSk } from "@/components/legal/impressum.sk";
import { siteOwner } from "@/config/legal";
import { getLocale } from "@/i18n/server";

const PAGES = {
  en: { title: "Impressum", Text: ImpressumEn },
  sk: { title: "Impressum", Text: ImpressumSk },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: PAGES[await getLocale()].title };
}

export default async function ImpressumPage() {
  const { title, Text } = PAGES[await getLocale()];
  return (
    <LegalPage title={title}>
      <Text owner={siteOwner()} />
    </LegalPage>
  );
}
