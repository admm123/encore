import type { Metadata } from "next";
import { LegalPage, Owner } from "@/components/legal/LegalPage";
import { siteOwner } from "@/config/legal";

export const metadata: Metadata = { title: "Impressum" };
// the owner's details come from environment variables at request time
export const dynamic = "force-dynamic";

export default function ImpressumPage() {
  const owner = siteOwner();
  return (
    <LegalPage title="Impressum">
      <h2>Information according to § 5 DDG and § 18 MStV</h2>
      <Owner owner={owner} />
      <h2>Responsible for the content</h2>
      <p>{owner.name ?? "The site owner"} (address as above).</p>
      <h2>About this website</h2>
      <p>
        Encore is a free, private, non-commercial hobby project without
        advertising. Song previews, cover images and artist pictures are
        provided by Deezer through its official player and remain the property
        of Deezer and the respective rights holders.
      </p>
      <h2>Liability for links</h2>
      <p>
        This website links to external websites (for example Deezer). Their
        content is the responsibility of their operators; at the time of linking
        no unlawful content was apparent. If we become aware of any legal
        violation, we will remove such links immediately.
      </p>
      <h2>Online dispute resolution</h2>
      <p>
        We are neither obliged nor willing to take part in dispute resolution
        proceedings before a consumer arbitration board.
      </p>
    </LegalPage>
  );
}
