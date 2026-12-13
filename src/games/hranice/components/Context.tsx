import { useT } from "@/i18n/client";
import { INK } from "./theme";

/** A fun fact about the question's subject, shown before the question. */
export function Context({ text }: { text: string }) {
  const t = useT().hranice;
  return (
    <div
      className="relative mx-auto mt-2 max-w-2xl rounded-2xl border-2 px-4 pt-4 pb-3 text-center text-[15px] leading-relaxed sm:text-base"
      style={{ borderColor: INK, backgroundColor: "#fff3c4" }}
    >
      <span
        className="font-display absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border-2 px-3 text-xs font-bold whitespace-nowrap"
        style={{ borderColor: INK, backgroundColor: "#ffd166", color: INK }}
      >
        💡 {t.funFact}
      </span>
      {text}
    </div>
  );
}
