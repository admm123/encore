import type { ReactNode } from "react";
import { HomeMusic } from "@/components/HomeMusic";

/** Songs and Movies home pages: the lounge music keeps playing when switching between them. */
export default function TenantsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <HomeMusic />
    </>
  );
}
