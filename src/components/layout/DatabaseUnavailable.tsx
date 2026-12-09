/** Shown when a page can't reach the database (usually: it isn't running locally). */
export function DatabaseUnavailable({
  reason = "The database isn't reachable.",
}: {
  reason?: string;
}) {
  const dev = process.env.NODE_ENV === "development";
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl">🔌</p>
      <h1 className="font-display mt-4 text-3xl font-bold">
        The music stopped
      </h1>
      <p className="mt-3 text-white/60">
        {dev
          ? reason
          : "Something went wrong on our side. Please try again in a minute."}
      </p>
      {dev && (
        <pre className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-left text-sm text-white/80">
          npm run db:setup
        </pre>
      )}
    </main>
  );
}
