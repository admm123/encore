import { Fragment } from "react";
import { INK } from "./theme";

/** The few sentences before a question; "___" (what would give the answer away) as a "?" chip. */
export function Context({ text }: { text: string }) {
  const parts = text.split("___");
  return (
    <p
      className="mx-auto max-w-2xl rounded-2xl border-2 border-dashed px-4 py-3 text-center text-[15px] leading-relaxed sm:text-base"
      style={{ borderColor: `${INK}40`, backgroundColor: "#ffffff80" }}
    >
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && (
            <span
              className="mx-0.5 inline-flex h-5 min-w-8 items-center justify-center rounded-full border-2 px-1.5 align-[-3px] text-xs font-bold"
              style={{
                borderColor: INK,
                backgroundColor: "#ffd166",
                color: INK,
              }}
              aria-label="?"
            >
              ?
            </span>
          )}
        </Fragment>
      ))}
    </p>
  );
}
