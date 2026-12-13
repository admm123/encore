/**
 * Music and sound effects of Hranice, made in the browser with Web Audio (no audio files): a
 * marching tune of drums, bass and horns that loops while the map is on screen (louder, with more
 * drums, during a battle), and short effects for what happens in the game.
 * Nothing plays before the first click (browsers want that). Music and effects can each be
 * switched off; that is remembered in this browser.
 */
export type Mood = "map" | "battle";
export type Sfx =
  | "pick"
  | "right"
  | "wrong"
  | "horn"
  | "whoosh"
  | "fill"
  | "claimed"
  | "failed"
  | "conquered"
  | "defended"
  | "boom"
  | "fall"
  | "victory"
  | "pop";

const KEYS = {
  music: "encore:hranice:music-off",
  sfx: "encore:hranice:sfx-off",
};
type Channel = keyof typeof KEYS;
const LEVEL = { music: 0.32, sfx: 0.7 };

let ctx: AudioContext | null = null;
let gains: Record<Channel, GainNode> | null = null;
let musicTone: BiquadFilterNode | null = null;
let noise: AudioBuffer | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let mood: Mood = "map";
let nextBeat = 0;
let beat = 0;
const off: Record<Channel, boolean | null> = { music: null, sfx: null };
const listeners = new Set<() => void>();

export function isOff(ch: Channel): boolean {
  if (off[ch] === null) {
    try {
      off[ch] = localStorage.getItem(KEYS[ch]) === "1";
    } catch {
      off[ch] = false;
    }
  }
  return off[ch]!;
}
export function setOff(ch: Channel, value: boolean) {
  off[ch] = value;
  try {
    if (value) localStorage.setItem(KEYS[ch], "1");
    else localStorage.removeItem(KEYS[ch]);
  } catch {}
  if (ctx && gains)
    gains[ch].gain.setTargetAtTime(
      value ? 0 : LEVEL[ch],
      ctx.currentTime,
      0.15,
    );
  listeners.forEach((l) => l());
}
/** for useSyncExternalStore */
export function onSoundChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Call from a click: starts the engine and the music. */
export function unlock() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  if (!ctx) {
    ctx = new AudioContext();
    // a limiter, so that a big boom over the music never crackles
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.ratio.value = 12;
    limiter.connect(ctx.destination);
    const master = ctx.createGain();
    master.connect(limiter);
    gains = { music: ctx.createGain(), sfx: ctx.createGain() };
    for (const ch of ["music", "sfx"] as const) {
      gains[ch].gain.value = isOff(ch) ? 0 : LEVEL[ch];
      gains[ch].connect(master);
    }
    musicTone = ctx.createBiquadFilter();
    musicTone.type = "lowpass";
    musicTone.frequency.value = 1600;
    musicTone.connect(gains.music);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // a hidden page stays silent
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) void ctx?.suspend();
      else void ctx?.resume();
    });
  }
  if (ctx.state === "suspended" && !document.hidden) void ctx.resume();
  if (!timer) {
    nextBeat = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 50);
  }
}

/** Stops the music (leaving the game). */
export function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
}

export function setMood(m: Mood) {
  if (m === mood) return;
  mood = m;
  if (ctx && musicTone)
    musicTone.frequency.setTargetAtTime(
      m === "battle" ? 3200 : 1600,
      ctx.currentTime,
      0.4,
    );
}

// ---------- instruments ----------
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** a brassy note: two detuned saws through a filter that opens as it is blown */
function brass(
  out: AudioNode,
  midi: number,
  t: number,
  dur: number,
  level: number,
  bright = 2200,
) {
  const c = ctx!;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.04);
  g.gain.setValueAtTime(level * 0.85, t + Math.max(0.05, dur - 0.08));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.12);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.Q.value = 2;
  f.frequency.setValueAtTime(400, t);
  f.frequency.linearRampToValueAtTime(bright, t + 0.08);
  f.frequency.linearRampToValueAtTime(bright * 0.6, t + dur);
  f.connect(g).connect(out);
  for (const detune of [-7, 7]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = hz(midi);
    o.detune.value = detune;
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.2);
  }
}
/** a timpani / bass drum: a sine falling in pitch */
function drum(
  out: AudioNode,
  t: number,
  level: number,
  from = 120,
  to = 48,
  len = 0.5,
) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6);
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}
/** noise through a filter: snare, hiss, rumble */
function hiss(
  out: AudioNode,
  t: number,
  len: number,
  level: number,
  freq: number,
  type: BiquadFilterType = "bandpass",
  to?: number,
) {
  const c = ctx!;
  const s = c.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + len);
  const g = c.createGain();
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + len + 0.05);
}
/** a bell: sine plus a quieter fifth above, long decay */
function bell(
  out: AudioNode,
  midi: number,
  t: number,
  level: number,
  len = 0.6,
) {
  const c = ctx!;
  for (const [m, l] of [
    [0, 1],
    [19, 0.3],
  ] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = hz(midi + m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level * l, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  }
}

// ---------- the march ----------
const BPM = 100;
// D minor, one chord per bar: i i VI VII · i III VII V
const BARS = [
  { root: 38, tune: [62, 62, 65, 69] },
  { root: 38, tune: [67, 65, 64, 62] },
  { root: 34, tune: [65, 65, 70, 69] },
  { root: 36, tune: [67, 64, 60, 64] },
  { root: 38, tune: [62, 69, 69, 74] },
  { root: 41, tune: [72, 69, 65, 69] },
  { root: 36, tune: [67, 64, 67, 72] },
  { root: 33, tune: [69, 67, 64, 61] },
];

function schedule() {
  if (!ctx || !musicTone) return;
  const beatLen = 60 / (mood === "battle" ? BPM * 1.15 : BPM);
  while (nextBeat < ctx.currentTime + 0.25) {
    const t = nextBeat;
    const bar = BARS[Math.floor(beat / 4) % BARS.length];
    const b = beat % 4;
    const battle = mood === "battle";
    // drums: big drum on 1 and 3, snare on 2 and 4, a roll at the end of every other bar
    if (b === 0 || b === 2) drum(musicTone, t, 0.9);
    if (b === 1 || b === 3) hiss(musicTone, t, 0.18, 0.35, 1800);
    if (battle) hiss(musicTone, t + beatLen / 2, 0.12, 0.22, 2200);
    if (b === 3 && beat % 8 === 7)
      for (let i = 1; i < 4; i++)
        hiss(musicTone, t + (i * beatLen) / 4, 0.1, 0.18 + i * 0.05, 2000);
    // bass: the root, marching in crotchets
    brass(musicTone, bar.root + (b % 2 ? 12 : 0), t, beatLen * 0.7, 0.16, 700);
    // horns: the tune, louder in battle; it rests every fourth bar in peace
    const rest = !battle && beat % 16 >= 12;
    if (!rest)
      brass(
        musicTone,
        bar.tune[b],
        t,
        beatLen * 0.85,
        battle ? 0.12 : 0.08,
        battle ? 2600 : 1800,
      );
    nextBeat += beatLen;
    beat++;
  }
}

// ---------- effects ----------
export function sfx(name: Sfx) {
  if (!ctx || !gains || isOff("sfx")) return;
  const out = gains.sfx;
  const t = ctx.currentTime + 0.02;
  const seq = (notes: number[], step: number, len: number, level: number) =>
    notes.forEach((n, i) =>
      brass(
        out,
        n,
        t + i * step,
        i === notes.length - 1 ? len : step * 0.9,
        level,
        3000,
      ),
    );
  switch (name) {
    case "pick":
      drum(out, t, 0.5, 400, 200, 0.08);
      break;
    case "pop":
      bell(out, 84, t, 0.2, 0.25);
      break;
    case "right":
      bell(out, 76, t, 0.35);
      bell(out, 83, t + 0.1, 0.35, 0.8);
      break;
    case "wrong":
      brass(out, 43, t, 0.18, 0.25, 900);
      brass(out, 42, t + 0.2, 0.35, 0.25, 700);
      break;
    case "horn": {
      // a war horn: a low note swelling, then a fifth up, over a drum roll
      brass(out, 45, t, 0.9, 0.3, 1400);
      brass(out, 52, t + 0.7, 1.1, 0.3, 1600);
      for (let i = 0; i < 10; i++)
        drum(out, t + i * 0.08, 0.3 + i * 0.05, 140, 60, 0.2);
      break;
    }
    case "whoosh":
      hiss(out, t, 0.9, 2.2, 300, "bandpass", 2600);
      break;
    case "fill":
      [74, 78, 81, 86, 90].forEach((n, i) =>
        bell(out, n, t + i * 0.09, 0.15, 0.5),
      );
      break;
    case "claimed":
      seq([62, 66, 69, 74], 0.12, 0.6, 0.22);
      break;
    case "failed":
      seq([60, 59, 58, 57], 0.32, 0.7, 0.18);
      break;
    case "conquered":
      drum(out, t, 1);
      seq([62, 62, 62, 66, 69, 74], 0.11, 0.9, 0.24);
      drum(out, t + 0.55, 1);
      break;
    case "defended":
      drum(out, t, 0.9);
      seq([57, 62, 57, 62], 0.16, 0.6, 0.22);
      break;
    case "boom":
      drum(out, t, 1.2, 90, 30, 0.9);
      hiss(out, t, 0.7, 0.6, 900, "lowpass", 120);
      break;
    case "fall":
      drum(out, t, 1.3, 80, 25, 1.4);
      hiss(out, t, 1.8, 0.7, 1200, "lowpass", 80);
      seq([50, 49, 48, 45], 0.3, 1.2, 0.2);
      break;
    case "victory":
      drum(out, t, 1);
      seq([62, 66, 69, 74, 69, 74, 78, 81], 0.14, 1.6, 0.24);
      [0.56, 0.84, 1.12].forEach((d) => drum(out, t + d, 0.9));
      break;
  }
}
