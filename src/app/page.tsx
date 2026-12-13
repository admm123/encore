import { getT } from "@/i18n/server";
import { PhotoCredit } from "@/components/landing/HomeShell";
import { TenantCard } from "@/components/landing/TenantCard";
import { LegalLinks } from "@/components/layout/LegalLinks";
import { TENANTS } from "@/config/tenants";

/** Start page: pick a world (songs, movies, …). */
export default async function StartPage() {
  const t = await getT();
  return (
    <main
      data-home
      data-picker
      className="relative isolate flex min-h-[calc(100dvh-var(--nav-h))] flex-col"
    >
      <h1 className="font-display px-4 pb-6 pt-8 text-center text-3xl font-extrabold tracking-tight sm:text-4xl short:pb-4 short:pt-5">
        {t.start.title}
      </h1>
      <div className="tenant-picker mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 sm:px-6 md:flex-row md:gap-6">
        {TENANTS.map((tenant) => (
          <TenantCard key={tenant.id} tenant={tenant} />
        ))}
      </div>
      <div className="px-4 pb-4 pt-5 text-center text-[11px] text-white/30 short:pb-2 short:pt-3">
        {t.footer.photos}: <PhotoCredit photo="concert" /> ·{" "}
        <PhotoCredit photo="cinema" />
        {TENANTS.some((tenant) => tenant.id === "world") && (
          <>
            {" "}
            · <PhotoCredit photo="earth" />
          </>
        )}
        <LegalLinks className="mt-1" />
      </div>
    </main>
  );
}
