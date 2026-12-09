/**
 * Soft "elevator" lounge music, made in the browser with Web Audio (no audio files): electric
 * piano chords, a walking-ish bass and a few vibraphone notes, through a small reverb.
 * `startLounge()` returns a handle to fade it out / change the volume.
 */
const BPM = 76;
const BEAT = 60 / BPM;
// ii–V–I–vi in C, jazzy voicings (MIDI notes), one bar each
const CHORDS = [
  { bass: 38, notes: [53, 57, 60, 64] }, // Dm9
  { bass: 43, notes: [53, 57, 59, 64] }, // G13
  { bass: 36, notes: [52, 55, 59, 62] }, // Cmaj9
  { bass: 45, notes: [52, 55, 60, 64] }, // Am9
];
const MELODY = [72, 74, 76, 79, 81, 84]; // C major pentatonic
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export type Lounge = { setVolume: (v: number) => void; stop: () => void };

export function startLounge(volume = 0.5): Lounge {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(volume * 0.22, ctx.currentTime + 3); // fade in
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2800;
  tone.connect(master);
  master.connect(ctx.destination);

  // reverb: a decaying noise impulse
  const reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.5;
  const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = impulse.getChannelData(ch);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  reverb.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  reverb.connect(wet).connect(tone);

  const out = (node: AudioNode) => {
    node.connect(tone);
    node.connect(reverb);
  };

  /** a soft bell/piano tone: sine + quieter octave, quick attack, long decay */
  const note = (
    midi: number,
    t: number,
    dur: number,
    level: number,
    bright = 0.25,
  ) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.015);
    g.gain.exponentialRampToValueAtTime(level * 0.3, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out(g);
    for (const [mult, amp] of [
      [1, 1],
      [2, bright],
    ] as const) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.frequency.value = hz(midi) * mult;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  };

  let bar = 0;
  let nextBar = ctx.currentTime + 0.1;
  const schedule = () => {
    while (nextBar < ctx.currentTime + 1.5) {
      const c = CHORDS[bar % CHORDS.length];
      const t = nextBar;
      // piano comp: on 1 and on the "and" of 2
      for (const at of [0, 1.5])
        c.notes.forEach((n, i) =>
          note(n, t + at * BEAT + i * 0.012, BEAT * 2.2, 0.07, 0.3),
        );
      // bass: root on 1, fifth on 3
      note(c.bass, t, BEAT * 1.8, 0.22, 0.1);
      note(c.bass + 7, t + 2 * BEAT, BEAT * 1.8, 0.16, 0.1);
      // a few vibraphone notes
      for (let e = 0; e < 8; e++) {
        if (Math.random() < 0.22)
          note(
            MELODY[Math.floor(Math.random() * MELODY.length)],
            t + e * (BEAT / 2),
            BEAT * 1.6,
            0.045,
            0.6,
          );
      }
      bar++;
      nextBar += 4 * BEAT;
    }
  };
  schedule();
  const timer = setInterval(schedule, 300);

  return {
    setVolume: (v) =>
      master.gain.setTargetAtTime(v * 0.22, ctx.currentTime, 0.3),
    stop: () => {
      clearInterval(timer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      setTimeout(() => ctx.close(), 1200);
    },
  };
}
