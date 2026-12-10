import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { PrivacyEn } from "@/components/legal/privacy.en";
import { PrivacySk } from "@/components/legal/privacy.sk";
import { LEGAL_UPDATED, siteOwner } from "@/config/legal";
import { getLocale } from "@/i18n/server";

const PAGES = {
  en: { title: "Privacy policy", Text: PrivacyEn },
  sk: { title: "Ochrana súkromia", Text: PrivacySk },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: PAGES[await getLocale()].title };
}

export default async function PrivacyPage() {
  const { title, Text } = PAGES[await getLocale()];
  return (
    <LegalPage title={title} updated={LEGAL_UPDATED}>
      <Text owner={siteOwner()} />
    </LegalPage>
  );
}
