/** Layout of the legal pages (Impressum, privacy, terms): readable text on the dark site. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        {title}
      </h1>
      {updated && (
        <p className="mt-2 text-sm text-white/40">Last updated: {updated}</p>
      )}
      <div className="legal mt-8 space-y-4 leading-relaxed text-white/75">
        {children}
      </div>
    </main>
  );
}

export function Owner({
  owner,
}: {
  owner: { name: string | null; address: string[]; email: string | null };
}) {
  if (!owner.name)
    return (
      <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-amber-200">
        The site owner&apos;s details are not configured yet.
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
          Email: <a href={`mailto:${owner.email}`}>{owner.email}</a>
        </>
      )}
    </address>
  );
}
