"use client";
import { useEffect, useState } from "react";
import { hasDeezerConsent, setDeezerConsent } from "@/lib/consent";

/** Shows whether the Deezer player is allowed in this browser, with a button to withdraw it. */
export function WithdrawConsent() {
  const [given, setGiven] = useState<boolean | null>(null);
  useEffect(() => setGiven(hasDeezerConsent()), []);
  if (given === null) return null;
  return (
    <p className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      {given ? (
        <>
          You have allowed the Deezer player in this browser.{" "}
          <button
            onClick={() => {
              setDeezerConsent(false);
              setGiven(false);
            }}
            className="font-semibold text-white underline underline-offset-4"
          >
            Withdraw consent
          </button>
        </>
      ) : (
        "The Deezer player is not allowed in this browser. You will be asked before the next game starts."
      )}
    </p>
  );
}
