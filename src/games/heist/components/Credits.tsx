"use client";
import { useT } from "@/i18n/client";

const link = "underline decoration-white/20 hover:text-white/70";

/** Where the photos, music and sounds come from (the photo licences ask for this). */
export function Credits() {
  const t = useT();
  const c = t.heist.credits;
  return (
    <p className="text-[11px] leading-relaxed text-white/35">
      {c.photos}:{" "}
      <a
        className={link}
        href="https://commons.wikimedia.org/wiki/File:University_National_Bank_building_-_safe_deposit_boxes_01.jpg"
      >
        Joe Mabel
      </a>{" "}
      (
      <a
        className={link}
        href="https://creativecommons.org/licenses/by-sa/4.0/"
      >
        CC BY-SA 4.0
      </a>
      , {c.edited}),{" "}
      <a
        className={link}
        href="https://commons.wikimedia.org/wiki/File:Highway_light_trains_at_night_(Unsplash).jpg"
      >
        Jamie Street
      </a>{" "}
      (CC0) · {c.robber}:{" "}
      <a className={link} href="https://kenney.nl/assets/toon-characters">
        Kenney
      </a>{" "}
      (CC0) · {c.sounds}:{" "}
      <a className={link} href="https://mixkit.co/">
        Mixkit
      </a>
    </p>
  );
}
