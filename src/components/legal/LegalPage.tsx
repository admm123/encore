import { getT } from "@/i18n/server";

/** Layout of the legal pages (Impressum, privacy, terms): readable text on the dark site. */
export async function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  /** shows the date of the last change */
  updated?: Date;
  children: React.ReactNode;
}) {
  const { legal: t, date } = await getT();
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        {title}
      </h1>
      {updated && (
        <p className="mt-2 text-sm text-white/40">{t.updated(date(updated))}</p>
      )}
      <div className="legal mt-8 space-y-4 leading-relaxed text-white/75">
        {children}
      </div>
    </main>
  );
}

export async function Owner({
  owner,
}: {
  owner: { name: string | null; address: string[]; email: string | null };
}) {
  const { legal: t } = await getT();
  if (!owner.name)
    return (
      <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-amber-200">
        {t.noOwner}
      </p>
    );
  return (
    <address className="not-italic">
      {owner.name}
      {owner.address.map((line) => (
        <span key={line}>
          <br />
          {line}
        </span>
      ))}
      {owner.email && (
        <>
          <br />
          {t.email}: <a href={`mailto:${owner.email}`}>{owner.email}</a>
        </>
      )}
    </address>
  );
}
