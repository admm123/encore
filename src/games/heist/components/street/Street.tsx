"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import * as sound from "../../lib/sound";
import {
  Bag,
  Bank,
  Bench,
  Building,
  Bush,
  Containers,
  Crane,
  DistrictSign,
  House,
  Lamp,
  MoneySign,
  PoliceBlock,
  Tree,
  Van,
  VAN_SCALE,
  Warehouse,
  seeded,
} from "./art";

/** the whole vault is this long (px of street); the van waits at its end */
const ROUTE = 3200;
const ZONE = ROUTE / 5;
/** the police wait this far behind the van */
const POLICE_AT = ROUTE + 230;
const VAN_W = 124 * VAN_SCALE;
/** where on the screen the robber runs (share of the width) */
const ROBBER_AT = 0.3;
const MID = 0.6;
const FAR = 0.25;
const GROUND = 44;
/** the street is drawn this tall and scaled to the screen (sky above it) */
const WORLD_H = 210;
/** how big the street may get: up to half the screen's height, never too wide for the screen */
const scaleFor = (w: number, h: number) =>
  Math.max(1, Math.min(1.9, (h * 0.5) / WORLD_H, w / 330));
const RUN = ["run0", "run1", "run2", "run1"];
const POSES = [
  "idle",
  "think",
  "run0",
  "run1",
  "run2",
  "jump",
  "flinch",
  "handsUp",
  "cuffed",
  "cheer1",
];

export type Ending = "caught" | "escaped" | null;

/** How long the run from `from` to `to` takes; the money counts for just as long. */
export function runSeconds(from: number, to: number, vault: number) {
  if (to <= from) return 0;
  const share = (Math.min(to, vault * 1.1) - from) / vault;
  return Math.min(3.4, 1.2 + share * 3);
}

/** where the money takes him; too much: past the van, right into the police */
const toX = (money: number, vault: number) =>
  money > vault ? POLICE_AT - 44 : (money / vault) * ROUTE;

/**
 * The street of the heist, like a side-scrolling game: the camera follows the robber from the bank
 * through the town; each answer makes him run as far as the film earned. The getaway van waits
 * where the vault's amount ends, the police right behind it. `ending` plays the last scene:
 * caught by the police, or the van comes to pick him up. `onDone`: the last scene is over.
 */
export function Street({
  vault,
  from,
  to,
  ending,
  onDone,
}: {
  vault: number;
  from: number;
  to: number;
  ending: Ending;
  onDone?: () => void;
}) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  /** visible width of the street, in street px */
  const width = useMotionValue(640);
  const [scale, setScale] = useState(1);
  const robber = useMotionValue(toX(from, vault));
  const van = useMotionValue(ROUTE - VAN_W);
  const camera = useTransform(
    [robber, width],
    ([x, w]: number[]) => x - w * ROBBER_AT,
  );
  const farX = useTransform(camera, (c) => -c * FAR);
  const midX = useTransform(camera, (c) => -c * MID);
  const streetX = useTransform(camera, (c) => -c);
  const [pose, setPose] = useState("idle");
  const [running, setRunning] = useState(false);
  const [scene, setScene] = useState<"run" | "caught" | "pickup" | "gone">(
    "run",
  );
  /**
   * The money he has run to. Not a yes/no: when the alarm answer comes, the new money and the
   * ending arrive together, and the last scene must wait for this run, not count the last one.
   */
  const [arrivedAt, setArrivedAt] = useState<number | null>(null);
  const arrived = arrivedAt === to;
  const fill = Math.min(1.15, to / vault);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const s = scaleFor(el.clientWidth, el.clientHeight);
      setScale(s);
      width.set((el.clientWidth || 640) / s);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [width]);

  // the run: from where he stands to where the film's money takes him
  useEffect(() => {
    const target = toX(to, vault);
    const seconds = runSeconds(from, to, vault);
    if (target <= robber.get() + 1 || !seconds) {
      robber.set(Math.max(robber.get(), target));
      setArrivedAt(to);
      return;
    }
    // the run is the game telling what happened: it plays also when the phone asks for less
    // motion (Android's "Remove animations", often switched on by battery saver, iPhone's
    // "Reduce motion"); the vault zoom, the shaking and the flashing lights respect it
    setRunning(true);
    let frame = 0;
    const legs = setInterval(() => setPose(RUN[frame++ % RUN.length]), 95);
    const steps = sound.play("steps", { seconds, rate: 1.3 });
    const run = animate(robber, target, {
      duration: seconds,
      ease: [0.35, 0, 0.35, 1],
    });
    run.then(() => {
      clearInterval(legs);
      setRunning(false);
      setPose("idle");
      setArrivedAt(to);
    });
    return () => {
      run.stop();
      clearInterval(legs);
      steps();
    };
    // a new run only when the money changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);

  // waiting: now and then he looks around nervously
  useEffect(() => {
    if (!arrived || ending || running) return;
    const look = setInterval(
      () => setPose((p) => (p === "idle" ? "think" : "idle")),
      2200,
    );
    return () => clearInterval(look);
  }, [arrived, ending, running]);

  // the last scene, once he has stopped running
  useEffect(() => {
    if (!ending || !arrived) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    if (ending === "caught") {
      setScene("caught");
      // the arrest: he flinches, puts his hands up, then stands there in handcuffs
      setPose("flinch");
      later(450, () => setPose("handsUp"));
      later(1600, () => setPose("cuffed"));
      later(3000, () => onDone?.());
    } else {
      setScene("pickup");
      setPose("cheer1");
      sound.play("whistle");
      const w = width.get();
      const stop = robber.get() + 18;
      // the van drives back to him (or is already there)
      if (van.get() > robber.get() + w) van.set(robber.get() + w * 0.8);
      later(500, () => {
        sound.play("getaway");
        void animate(van, stop, {
          duration: 1,
          ease: [0.2, 0.8, 0.3, 1],
        });
      });
      later(1500, () => {
        setPose("jump");
        sound.play("slam", { delay: 0.35 });
      });
      later(1900, () => setScene("gone"));
      later(2200, () => {
        void animate(van, stop + w * 1.6, {
          duration: 1.3,
          ease: [0.6, 0, 0.9, 0.6],
        });
      });
      later(3500, () => onDone?.());
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ending, arrived]);

  const world = useWorld(t.heist.zones, t.money, vault);
  const vanLights = scene === "pickup" || scene === "gone";

  return (
    <div
      ref={box}
      aria-hidden
      className="absolute inset-0 overflow-hidden bg-[linear-gradient(to_bottom,#05071a_0%,#0f1433_45%,#1d1d45_80%,#2a2150_100%)]"
    >
      {/* sky: moon and stars stay put */}
      <div className="absolute top-[18%] right-[8%] size-14 rounded-full bg-[#fdf6d8] shadow-[0_0_60px_rgba(253,246,216,0.45)] sm:size-20" />
      {world.stars.map(([x, y, s], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/70"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s }}
        />
      ))}

      {/* the street, scaled to the screen */}
      <div
        className="absolute bottom-0 left-0 origin-bottom-left"
        style={{
          width: `${100 / scale}%`,
          height: WORLD_H,
          transform: `scale(${scale})`,
        }}
      >
        <motion.div className="absolute inset-0" style={{ x: farX }}>
          {world.far}
        </motion.div>
        <motion.div
          className="absolute inset-x-0"
          style={{ x: midX, bottom: GROUND + 4 }}
        >
          {world.mid}
        </motion.div>

        {/* the street: sidewalk and road */}
        <div className="absolute inset-x-0 bottom-0 h-[52px] bg-[#1b1e30]">
          <div className="absolute inset-x-0 top-0 h-3 bg-[#363b57]" />
          <div className="absolute inset-x-0 top-3 h-[3px] bg-[#4a5075]" />
        </div>
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[52px]"
          style={{ x: streetX }}
        >
          {world.road}
        </motion.div>
        <motion.div
          className="absolute inset-x-0"
          style={{ x: streetX, bottom: GROUND }}
        >
          {world.street}
          <PoliceBlock x={POLICE_AT} />
          {/* caught: the driver has fled, no van waits for him */}
          <motion.div
            className="absolute bottom-[-34px]"
            style={{ x: van, zIndex: 2 }}
            animate={{ opacity: ending === "caught" ? 0 : 1 }}
            transition={{ duration: 0.4 }}
          >
            <Van lights={vanLights} />
          </motion.div>
        </motion.div>

        {/* the robber, always at the same place on the screen */}
        <motion.div
          className="absolute"
          style={{ left: `${ROBBER_AT * 100}%`, bottom: GROUND - 6, zIndex: 3 }}
          animate={
            scene === "gone"
              ? { y: -26, x: 30, scale: 0.7, opacity: 0 }
              : { y: 0, x: 0, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
        >
          <div className="relative -translate-x-1/2">
            {/* the bag on his back grows with the money */}
            <motion.div
              className="absolute origin-bottom-right"
              style={{ width: 40, height: 42, right: 30, bottom: 18 }}
              animate={
                scene === "caught"
                  ? // dropped: it lands on the street behind him
                    { scale: 0.6 + fill * 0.8, y: 10, x: -34, rotate: -28 }
                  : {
                      scale: 0.6 + fill * 0.8,
                      y: running ? [0, -3, 0] : 0,
                      rotate: running ? -8 : 0,
                      x: 0,
                    }
              }
              transition={
                running
                  ? {
                      y: { duration: 0.2, repeat: Infinity },
                      scale: { duration: 0.6 },
                    }
                  : { duration: 0.5 }
              }
            >
              <Bag />
            </motion.div>
            {/* all poses are loaded at once, only one is shown: no flicker while running */}
            {POSES.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p}
                src={`/images/heist/robber/${p}.webp`}
                alt=""
                width={60}
                height={80}
                className={`block h-20 w-[60px] ${p === pose ? "relative" : "absolute inset-0 opacity-0"}`}
                draggable={false}
              />
            ))}
            {running && <Dust />}
          </div>
        </motion.div>

        {/* caught: the money flies, police lights all over */}
        {scene === "caught" && (
          <>
            <Burst />
          </>
        )}
      </div>
      {scene === "caught" && (
        <>
          <div className="heist-police pointer-events-none absolute inset-0 bg-red-600/25" />
          <div
            className="heist-police pointer-events-none absolute inset-0 bg-blue-600/25"
            style={{ animationDelay: "-0.5s" }}
          />
        </>
      )}
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.06]" />
    </div>
  );
}

/** puffs of dust behind his feet while he runs */
function Dust() {
  return (
    <div className="absolute bottom-0 left-0">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="heist-dust absolute bottom-0 size-3 rounded-full bg-white/40"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

/** banknotes flying out of the dropped bag */
function Burst() {
  return (
    <div
      className="pointer-events-none absolute"
      style={{ left: `${ROBBER_AT * 100 - 4}%`, bottom: GROUND + 10 }}
    >
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI - Math.PI;
        return (
          <motion.span
            key={i}
            className="absolute h-3 w-6 rounded-[2px] bg-gradient-to-br from-emerald-200 to-emerald-500"
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: Math.cos(a) * (60 + (i % 3) * 25),
              y: [0, Math.sin(a) * (70 + (i % 4) * 15), 40],
              opacity: [1, 1, 0],
              rotate: (i % 2 ? 1 : -1) * 300,
            }}
            transition={{
              duration: 1.6,
              delay: 0.3 + (i % 4) * 0.05,
              ease: "easeOut",
            }}
          />
        );
      })}
    </div>
  );
}

/** The town, the same on every visit: far skyline, the parts of town, and the street itself. */
function useWorld(
  zones: readonly string[],
  money: (n: number) => string,
  vault: number,
) {
  const scenery = useMemo(() => {
    const r = seeded(11);
    const end = POLICE_AT + 1400;
    const zoneOf = (x: number) =>
      Math.max(0, Math.min(4, Math.floor(x / ZONE)));

    // far: a low skyline in the distance
    const far = [];
    for (let x = -300; x < end * FAR + 1400; x += 22 + r() * 40) {
      const h = 30 + r() * 70;
      far.push(
        <div
          key={x}
          className="absolute bottom-[52px] bg-[#10142c]"
          style={{ left: x, width: 26 + r() * 40, height: h }}
        />,
      );
    }

    // middle: what the part of town looks like
    const mid = [];
    for (let m = -400 * MID; m < end * MID;) {
      const zone = zoneOf(m / MID);
      if (zone === 0) {
        const w = 60 + r() * 55;
        mid.push(
          <Building
            key={m}
            x={m}
            w={w}
            h={80 + r() * 90}
            color={["#1c2340", "#222a4d", "#1a2038"][Math.floor(r() * 3)]}
            lit={Math.floor(r() * 2 ** 29)}
          />,
        );
        m += w + 4 + r() * 16;
      } else if (zone === 1) {
        const s = 18 + r() * 16;
        mid.push(<Tree key={m} x={m} size={s} />);
        m += s * 1.6 + r() * 30;
      } else if (zone === 2) {
        // the river under the bridge, with lights of the far bank
        const w = ZONE * MID;
        mid.push(
          <div
            key={m}
            className="absolute -bottom-1 h-12"
            style={{ left: m, width: w + 40 }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#16306b] to-[#0b1636]" />
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                className="absolute h-[2px] rounded bg-[#fbd38d]/50"
                style={{
                  left: (i / 18) * w + r() * 20,
                  top: 8 + r() * 30,
                  width: 10 + r() * 22,
                }}
              />
            ))}
          </div>,
        );
        m = ZONE * 3 * MID;
      } else if (zone === 3) {
        const w = 56 + r() * 26;
        mid.push(
          <House
            key={m}
            x={m}
            w={w}
            h={34 + r() * 16}
            color={["#2d3557", "#3a3254", "#283b50"][Math.floor(r() * 3)]}
            roof={["#5b2a3a", "#3b2f55", "#4a3426"][Math.floor(r() * 3)]}
            lit={r() > 0.4}
          />,
        );
        m += w + 18 + r() * 30;
      } else {
        const kind = r();
        if (kind < 0.45) {
          const w = 120 + r() * 60;
          mid.push(<Warehouse key={m} x={m} w={w} h={50 + r() * 30} />);
          m += w + 10;
        } else if (kind < 0.8) {
          mid.push(<Containers key={m} x={m} seed={Math.floor(m)} />);
          m += 140;
        } else {
          mid.push(<Crane key={m} x={m} />);
          m += 110;
        }
      }
    }

    // street level: lamps, park things, the bridge's railing, the bank
    const street = [<Bank key="bank" x={-330} />];
    const road = [];
    for (let x = -600; x < end; x += 46)
      road.push(
        <span
          key={x}
          className="absolute top-8 h-[3px] w-6 rounded bg-[#e8d48b]/45"
          style={{ left: x }}
        />,
      );
    for (let x = 140; x < end; x += 300) {
      if (zoneOf(x) === 2) continue;
      street.push(<Lamp key={`l${x}`} x={x} />);
    }
    for (let x = ZONE + 40; x < ZONE * 2; x += 120 + r() * 100)
      street.push(
        r() > 0.5 ? (
          <Bush key={`b${x}`} x={x} w={36 + r() * 20} />
        ) : (
          <Bench key={`b${x}`} x={x} />
        ),
      );
    // the bridge: railing with posts and its own little lamps
    street.push(
      <div
        key="bridge"
        className="absolute bottom-0 h-6"
        style={{ left: ZONE * 2, width: ZONE }}
      >
        <div className="absolute inset-x-0 top-0 h-[4px] rounded bg-[#5b6488]" />
        <div className="absolute inset-x-0 top-3 h-[2px] bg-[#454d70]" />
        {Array.from({ length: Math.floor(ZONE / 32) + 1 }, (_, i) => (
          <span
            key={i}
            className="absolute top-0 h-6 w-[4px] bg-[#5b6488]"
            style={{ left: i * 32 }}
          />
        ))}
      </div>,
    );
    for (let x = ZONE * 2 + 60; x < ZONE * 3; x += 200)
      street.push(<Lamp key={`bl${x}`} x={x} tall={80} />);
    zones.forEach((name, i) =>
      street.push(
        <DistrictSign
          key={`d${i}`}
          x={i === 0 ? 40 : i * ZONE + 30}
          name={name}
        />,
      ),
    );

    // stars, in percent of the screen so they stay put
    const stars: [number, number, number][] = Array.from({ length: 60 }, () => [
      r() * 100,
      2 + r() * 55,
      r() > 0.8 ? 2 : 1,
    ]);
    return { far, mid, street, road, stars };
  }, [zones]);

  // the money signs depend on the day's vault
  const signs = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => (
        <MoneySign
          key={`s${i}`}
          x={((i + 1) / 10) * ROUTE}
          label={money(((i + 1) / 10) * vault)}
        />
      )),
    [money, vault],
  );
  return { ...scenery, street: [...scenery.street, ...signs] };
}
