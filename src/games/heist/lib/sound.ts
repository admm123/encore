/**
 * Music and sound effects of The Heist (files from Mixkit, free licence, in /public/sounds/heist).
 * Nothing plays before the player clicked something (browsers want that), and a mute switch is
 * remembered in this browser. The music gets faster and brighter as the bag fills (`setHeat`).
 */
const SOUNDS = {
  music: "heist",
  lock: "lock",
  door: "door",
  count: "count",
  cash: "cash",
  tick: "tick",
  wrong: "wrong",
  alarm: "alarm",
  siren: "siren",
  getaway: "getaway",
  win: "win",
  steps: "steps",
  whistle: "whistle",
  slam: "slam",
} as const;
export type SoundName = Exclude<keyof typeof SOUNDS, "music">;

/** how loud each sound is (the files differ a lot) */
const LEVEL: Record<keyof typeof SOUNDS, number> = {
  music: 0.5,
  lock: 0.7,
  door: 1,
  count: 0.35,
  cash: 0.8,
  tick: 0.45,
  wrong: 0.5,
  alarm: 0.28,
  siren: 0.35,
  getaway: 0.7,
  win: 0.6,
  steps: 0.55,
  whistle: 0.8,
  slam: 0.6,
};
/** the music file fades out at its end: it loops before that */
const LOOP = { start: 0.4, end: 93 };
const MUTED_KEY = "encore:heist:muted";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTone: BiquadFilterNode | null = null;
let music: AudioBufferSourceNode | null = null;
let heat = 0;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
const listeners = new Set<() => void>();
let muted: boolean | null = null;

export function isMuted(): boolean {
  if (muted === null) {
    try {
      muted = localStorage.getItem(MUTED_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    if (value) localStorage.setItem(MUTED_KEY, "1");
    else localStorage.removeItem(MUTED_KEY);
  } catch {}
  if (ctx && master)
    master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.08);
  listeners.forEach((l) => l());
}

/** for useSyncExternalStore */
export function onMutedChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function load(name: keyof typeof SOUNDS) {
  let buffer = buffers.get(name);
  if (!buffer) {
    buffer = fetch(`/sounds/heist/${SOUNDS[name]}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((data) => ctx!.decodeAudioData(data))
      .catch(() => null);
    buffers.set(name, buffer);
  }
  return buffer;
}

/** Call from a click: starts the sound engine and loads the files. */
export function unlock() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = isMuted() ? 0 : 1;
    master.connect(ctx.destination);
    // a hidden page stays silent
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) void ctx?.suspend();
      else void ctx?.resume();
    });
    for (const name of Object.keys(SOUNDS) as (keyof typeof SOUNDS)[])
      void load(name);
  }
  if (ctx.state === "suspended" && !document.hidden) void ctx.resume();
}

/** Plays a sound once; `seconds` cuts it short (with a quick fade). Returns a way to stop it. */
export function play(
  name: SoundName,
  {
    seconds,
    delay = 0,
    rate = 1,
  }: { seconds?: number; delay?: number; rate?: number } = {},
): () => void {
  if (!ctx || !master) return () => {};
  let source: AudioBufferSourceNode | null = null;
  let stopped = false;
  const gain = ctx.createGain();
  gain.gain.value = LEVEL[name];
  gain.connect(master);
  void load(name).then((buffer) => {
    if (!buffer || stopped || !ctx) return;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(gain);
    const at = ctx.currentTime + delay;
    source.start(at);
    if (seconds) {
      gain.gain.setValueAtTime(LEVEL[name], at + seconds - 0.15);
      gain.gain.linearRampToValueAtTime(0, at + seconds);
      source.stop(at + seconds + 0.05);
    }
  });
  return () => {
    stopped = true;
    if (!ctx || !source) return;
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    source.stop(ctx.currentTime + 0.3);
  };
}

/** Starts the music (if it isn't playing yet). */
export function startMusic() {
  if (!ctx || !master || music) return;
  const source = ctx.createBufferSource();
  music = source;
  musicTone = ctx.createBiquadFilter();
  musicTone.type = "lowpass";
  musicGain = ctx.createGain();
  musicGain.gain.value = 0;
  source.connect(musicTone).connect(musicGain).connect(master);
  setHeat(heat);
  void load("music").then((buffer) => {
    if (!buffer || music !== source || !ctx || !musicGain) return;
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LOOP.start;
    source.loopEnd = Math.min(LOOP.end, buffer.duration);
    source.start(ctx.currentTime, LOOP.start);
    musicGain.gain.setTargetAtTime(LEVEL.music, ctx.currentTime, 0.6);
  });
}

/** 0 = empty bag, 1 = right at the limit: faster and brighter. */
export function setHeat(value: number) {
  heat = Math.max(0, Math.min(1, value));
  if (!ctx || !music || !musicTone) return;
  music.playbackRate.setTargetAtTime(1 + heat * 0.12, ctx.currentTime, 1.5);
  musicTone.frequency.setTargetAtTime(900 + heat * 9000, ctx.currentTime, 1);
}

export function stopMusic(fade = 1) {
  if (!ctx || !music || !musicGain) return;
  const [source, gain] = [music, musicGain];
  music = null;
  gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
  setTimeout(
    () => {
      try {
        source.stop();
      } catch {} // never started: the file hadn't loaded
    },
    fade * 1000 + 200,
  );
}
