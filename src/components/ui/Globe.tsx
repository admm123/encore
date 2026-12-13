"use client";

import { useEffect, useRef } from "react";
// where the land is: [longitude, latitude] every ~3°, from NASA's "Whole world – land and
// oceans" map (public domain)
import LAND from "./globe-dots.json";

/** the latitude facing us (Europe), and where the turning starts (degrees east) */
const VIEW_LAT = 35;
const START_LON = -15;
/** one turn in this many seconds */
const TURN_SECONDS = 30;
const RAD = Math.PI / 180;

/**
 * A globe, the world tenant's counterpart of the Vinyl and the FilmReel: a dark metal ball with
 * the continents as glowing dots, Europe facing us. It turns when `spinning` is set, or while its
 * tenant card is hovered; never with reduced motion.
 */
export function Globe({
  size,
  spinning,
}: {
  size: number;
  spinning?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let turning = !!spinning;
    let frame = 0;
    let last = 0;
    let turned = START_LON * RAD;

    const scale = Math.min(devicePixelRatio || 1, 2);
    const px = Math.round(size * scale);
    el.width = px;
    el.height = px;
    const ctx = el.getContext("2d")!;
    const c = px / 2;
    const r = px * 0.48;
    const sinT = Math.sin(VIEW_LAT * RAD),
      cosT = Math.cos(VIEW_LAT * RAD);
    const points = (LAND as [number, number][]).map(([lon, lat]) => [
      lon * RAD,
      Math.cos(lat * RAD),
      Math.sin(lat * RAD),
    ]);

    // the metal ball, its light and its rim, like the film reel
    const ball = ctx.createRadialGradient(
      c - r * 0.35,
      c - r * 0.4,
      r * 0.05,
      c,
      c,
      r,
    );
    ball.addColorStop(0, "#4a4a54");
    ball.addColorStop(0.55, "#1d1d24");
    ball.addColorStop(1, "#0b0b10");
    const land = ctx.createLinearGradient(c - r, c - r, c + r, c + r);
    land.addColorStop(0, "#fcd34d");
    land.addColorStop(0.55, "#f97316");
    land.addColorStop(1, "#dc2626");

    function draw(now: number) {
      frame = 0;
      if (last && turning && !still)
        turned += ((now - last) / 1000) * ((2 * Math.PI) / TURN_SECONDS);
      last = turning ? now : 0;
      ctx.clearRect(0, 0, px, px);
      ctx.beginPath();
      ctx.arc(c, c, r, 0, 2 * Math.PI);
      ctx.fillStyle = ball;
      ctx.fill();

      ctx.fillStyle = land;
      const dot = r * 0.026;
      for (const [lon, cosLat, sinLat] of points) {
        const a = lon + turned;
        const x = cosLat * Math.sin(a);
        const z0 = cosLat * Math.cos(a);
        // turn the Earth's axis towards us, so Europe sits in the middle
        const y = sinLat * cosT - z0 * sinT;
        const z = sinLat * sinT + z0 * cosT;
        if (z <= 0.02) continue;
        ctx.globalAlpha = 0.25 + 0.75 * z;
        ctx.beginPath();
        ctx.arc(c + x * r, c - y * r, dot * (0.45 + 0.55 * z), 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // a soft shine on top and a thin rim
      const shine = ctx.createRadialGradient(
        c - r * 0.4,
        c - r * 0.45,
        0,
        c - r * 0.4,
        c - r * 0.45,
        r * 0.7,
      );
      shine.addColorStop(0, "rgba(255,255,255,0.14)");
      shine.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.lineWidth = r * 0.03;
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.stroke();

      if (turning && !still) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);

    const card = el.closest(".tenant-card");
    const hover = (on: boolean) => () => {
      turning = on || !!spinning;
      if (turning && !frame) frame = requestAnimationFrame(draw);
    };
    const enter = hover(true);
    const leave = hover(false);
    card?.addEventListener("mouseenter", enter);
    card?.addEventListener("mouseleave", leave);
    card?.addEventListener("focusin", enter);
    card?.addEventListener("focusout", leave);
    return () => {
      cancelAnimationFrame(frame);
      card?.removeEventListener("mouseenter", enter);
      card?.removeEventListener("mouseleave", leave);
      card?.removeEventListener("focusin", enter);
      card?.removeEventListener("focusout", leave);
    };
  }, [size, spinning]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="rounded-full drop-shadow-[0_0_40px_rgba(0,0,0,0.7)]"
      style={{ width: size, height: size }}
    />
  );
}
