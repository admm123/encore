import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { TermsEn } from "@/components/legal/terms.en";
import { TermsSk } from "@/components/legal/terms.sk";
import { LEGAL_UPDATED } from "@/config/legal";
import { getLocale } from "@/i18n/server";

const PAGES = {
  en: { title: "Terms of use", Text: TermsEn },
  sk: { title: "Podmienky používania", Text: TermsSk },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: PAGES[await getLocale()].title };
}

export default async function TermsPage() {
  const { title, Text } = PAGES[await getLocale()];
  return (
    <LegalPage title={title} updated={LEGAL_UPDATED}>
      <Text />
    </LegalPage>
  );
}
