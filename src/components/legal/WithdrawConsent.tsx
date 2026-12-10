"use client";
import { useT } from "@/i18n/client";
import { useEffect, useState } from "react";
import { hasDeezerConsent, setDeezerConsent } from "@/lib/consent";

/** Shows whether the Deezer player is allowed in this browser, with a button to withdraw it. */
export function WithdrawConsent() {
  const { consent: t } = useT();
  const [given, setGiven] = useState<boolean | null>(null);
  useEffect(() => setGiven(hasDeezerConsent()), []);
  if (given === null) return null;
  return (
    <p className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      {given ? (
        <>
          {t.given}{" "}
          <button
            onClick={() => {
              setDeezerConsent(false);
              setGiven(false);
            }}
            className="font-semibold text-white underline underline-offset-4"
          >
            {t.withdraw}
          </button>
        </>
      ) : (
        t.notGiven
      )}
    </p>
  );
}
