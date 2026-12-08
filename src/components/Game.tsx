"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import roundsData from "@/data/years.json";
import type { Answer, Song, YearRound } from "@/lib/types";
import { themeFor } from "@/lib/theme";
import { fetchMeta, useAudio } from "@/lib/useAudio";

const ROUNDS = roundsData as YearRound[];
const STORAGE_KEY = "hitparada-v1";
const SNIPPET_MS = 5000;
const AUTO_NEXT_MS = 3000; // after picking, show the result this long, then go to the next year
const SNIPPET_START = 0.4; // intro snippets start ~12 s into the 30 s preview

type Phase = "intro" | "transition" | "round" | "reveal" | "end";
type Saved = { index: number; answers: Answer[] };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Saved;
    return typeof s.index === "number" && Array.isArray(s.answers) ? s : null;
  } catch {
    return null;
  }
}
function save(s: Saved | null) {
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export default function Game() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [prevYear, setPrevYear] = useState<number | null>(null);
  const audio = useAudio();

  useEffect(() => setSaved(loadSaved()), []);

  const round = ROUNDS[index];
  const year = phase === "intro" ? ROUNDS[0].year : (round?.year ?? ROUNDS[ROUNDS.length - 1].year);
  const theme = themeFor(phase === "end" ? ROUNDS[ROUNDS.length - 1].year : year);
  const score = answers.filter((a) => a.correct).length;
  const streak = useMemo(() => {
    let s = 0;
    for (let i = answers.length - 1; i >= 0 && answers[i].correct; i--) s++;
    return s;
  }, [answers]);

  const goTo = useCallback(
    (i: number, from: number | null) => {
      audio.stop();
      setPrevYear(from);
      setIndex(i);
      setPhase("transition");
    },
    [audio],
  );

  const start = (resume: boolean) => {
    if (resume && saved) {
      setAnswers(saved.answers);
      goTo(saved.index, null);
    } else {
      setAnswers([]);
      save({ index: 0, answers: [] });
      goTo(0, null);
    }
  };

  const pick = (song: Song) => {
    if (phase !== "round") return;
    const correct = song.id === round.hitId;
    const next = [...answers, { year: round.year, pickedId: song.id, correct }];
    setAnswers(next);
    save({ index: index + 1, answers: next });
    setPhase("reveal");
    audio.play(round.hitId);
  };

  const nextRound = () => {
    if (phase !== "reveal") return; // already moving on (button + auto timer can both fire)
    if (index + 1 >= ROUNDS.length) {
      audio.stop();
      save(null);
      setPhase("end");
    } else goTo(index + 1, round.year);
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#07070c] text-white">
      <Backdrop a={theme.a} b={theme.b} />

      {phase !== "intro" && phase !== "end" && (
        <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-4 sm:px-6">
          <button
            onClick={() => {
              audio.stop();
              setSaved(loadSaved());
              setPhase("intro");
            }}
            className="font-display text-lg font-extrabold tracking-tight opacity-90 hover:opacity-100"
          >
            Hitparáda<span style={{ color: theme.accent }}>.</span>
          </button>
          <div className="flex items-center gap-2 text-sm">
            {streak >= 2 && (
              <motion.span
                key={streak}
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-full bg-white/10 px-3 py-1 font-semibold"
              >
                🔥 {streak} v rade
              </motion.span>
            )}
            <span className="rounded-full bg-white/10 px-3 py-1 font-semibold tabular-nums">
              {score} / {answers.length}
            </span>
          </div>
        </header>
      )}

      {phase !== "intro" && phase !== "end" && (
        <Timeline index={index} answers={answers} accent={theme.accent} />
      )}

      <AnimatePresence mode="wait">
        {phase === "intro" && <Intro key="intro" saved={saved} onStart={start} />}

        {phase === "transition" && round && (
          <YearTransition
            key={`t-${round.year}`}
            from={prevYear}
            to={round.year}
            onDone={() => setPhase("round")}
          />
        )}

        {(phase === "round" || phase === "reveal") && round && (
          <RoundView
            key={`r-${round.year}`}
            round={round}
            revealed={phase === "reveal"}
            picked={phase === "reveal" ? answers[answers.length - 1] : undefined}
            audio={audio}
            onPick={pick}
            onNext={nextRound}
            isLast={index + 1 >= ROUNDS.length}
          />
        )}

        {phase === "end" && (
          <EndScreen key="end" answers={answers} onRestart={() => start(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- Backdrop */

function Backdrop({ a, b }: { a: string; b: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <motion.div
        className="absolute -left-40 -top-40 h-[42rem] w-[42rem] rounded-full blur-[120px]"
        animate={{ backgroundColor: a, x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{
          backgroundColor: { duration: 1.6 },
          x: { duration: 18, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 14, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ opacity: 0.35 }}
      />
      <motion.div
        className="absolute -bottom-48 -right-40 h-[40rem] w-[40rem] rounded-full blur-[120px]"
        animate={{ backgroundColor: b, x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{
          backgroundColor: { duration: 1.6 },
          x: { duration: 16, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 20, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ opacity: 0.35 }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_0,#07070c_75%)]" />
      <div className="noise absolute inset-0 opacity-[0.06]" />
    </div>
  );
}

/* ------------------------------------------------------------------- Intro */

function Intro({ saved, onStart }: { saved: Saved | null; onStart: (resume: boolean) => void }) {
  const first = ROUNDS[0].year;
  const last = ROUNDS[ROUNDS.length - 1].year;
  const canResume = saved && saved.index > 0 && saved.index < ROUNDS.length;
  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
    >
      <Vinyl size={180} spinning />
      <motion.p
        className="mt-10 text-sm font-semibold uppercase tracking-[0.3em] text-amber-300"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        🇸🇰 Slovenské a české hity 🇨🇿
      </motion.p>
      <motion.h1
        className="font-display mt-3 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Hitparáda
        <br />
        <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
          {first}–{last}
        </span>
      </motion.h1>
      <motion.p
        className="mt-6 max-w-xl text-lg text-white/70"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        Cestuj časom rok po roku. V každom roku zaznie 10 piesní — uhádni, ktorá z nich bola
        najväčší hit.
      </motion.p>
      <motion.div
        className="mt-10 flex flex-col gap-3 sm:flex-row"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {canResume && (
          <button
            onClick={() => onStart(true)}
            className="rounded-full bg-white px-8 py-4 text-lg font-bold text-black shadow-[0_0_40px_rgba(255,255,255,0.25)] transition hover:scale-105"
          >
            Pokračovať od roku {ROUNDS[saved!.index].year}
          </button>
        )}
        <button
          onClick={() => onStart(false)}
          className={
            canResume
              ? "rounded-full border border-white/25 px-8 py-4 text-lg font-bold transition hover:bg-white/10"
              : "rounded-full bg-white px-10 py-4 text-lg font-bold text-black shadow-[0_0_40px_rgba(255,255,255,0.25)] transition hover:scale-105"
          }
        >
          {canResume ? "Začať odznova" : `Štart — rok ${first}`}
        </button>
      </motion.div>
      <p className="mt-8 text-xs text-white/40">
        Ukážky piesní: Deezer · Popularita: počet prehratí na Deezeri · Roky vydania: MusicBrainz
      </p>
    </motion.main>
  );
}

/* --------------------------------------------------------------- Timeline */

function Timeline({ index, answers, accent }: { index: number; answers: Answer[]; accent: string }) {
  return (
    <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="flex h-6 items-center gap-[3px]">
        {ROUNDS.map((r, i) => {
          const ans = answers.find((a) => a.year === r.year);
          const current = i === index;
          const decadeStart = r.year % 10 === 0;
          return (
            <div key={r.year} className="relative flex flex-1 justify-center">
              {decadeStart && (
                <span className="absolute -top-4 text-[10px] font-semibold text-white/40">
                  {r.year}
                </span>
              )}
              <motion.div
                layout
                className="h-2 w-full rounded-full"
                animate={{
                  backgroundColor: ans
                    ? ans.correct
                      ? "#22c55e"
                      : "#ef4444"
                    : current
                      ? accent
                      : "rgba(255,255,255,0.12)",
                  scaleY: current ? 2 : 1,
                }}
                transition={{ duration: 0.4 }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- Year transition */

function YearTransition({ from, to, onDone }: { from: number | null; to: number; onDone: () => void }) {
  const theme = themeFor(to);
  const newDecade = from === null || Math.floor(from / 10) !== Math.floor(to / 10);
  useEffect(() => {
    const t = setTimeout(onDone, newDecade ? 2100 : 1500);
    return () => clearTimeout(t);
  }, [onDone, newDecade]);

  const digits = String(to).split("");
  const fromDigits = from ? String(from).split("") : digits.map(() => "");

  return (
    <motion.div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.15, filter: "blur(12px)" }}
      transition={{ duration: 0.45 }}
    >
      <motion.div
        className="absolute"
        initial={{ scale: 0.4, opacity: 0, rotate: -90 }}
        animate={{ scale: 1, opacity: 0.25, rotate: 360 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
      >
        <Vinyl size={520} />
      </motion.div>

      {newDecade && (
        <motion.p
          className="font-display relative mb-2 text-xl font-bold uppercase tracking-[0.4em]"
          style={{ color: theme.accent }}
          initial={{ opacity: 0, letterSpacing: "1em" }}
          animate={{ opacity: 1, letterSpacing: "0.4em" }}
          transition={{ duration: 0.8 }}
        >
          {theme.label}
        </motion.p>
      )}

      <div className="font-display relative flex text-[28vw] leading-none font-extrabold tracking-tighter sm:text-[13rem]">
        {digits.map((d, i) => {
          const changed = fromDigits[i] !== d;
          return (
            <span key={i} className="relative inline-block overflow-hidden" style={{ height: "1em" }}>
              {changed ? (
                <>
                  {fromDigits[i] && (
                    <motion.span
                      className="absolute inset-0 text-white/40"
                      initial={{ y: "0%" }}
                      animate={{ y: "-110%" }}
                      transition={{ delay: 0.15 + i * 0.08, duration: 0.55, ease: [0.7, 0, 0.3, 1] }}
                    >
                      {fromDigits[i]}
                    </motion.span>
                  )}
                  <motion.span
                    className="inline-block"
                    style={{ textShadow: `0 0 60px ${theme.accent}` }}
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ delay: 0.15 + i * 0.08, duration: 0.55, ease: [0.7, 0, 0.3, 1] }}
                  >
                    {d}
                  </motion.span>
                </>
              ) : (
                <span className="inline-block">{d}</span>
              )}
            </span>
          );
        })}
      </div>
      <motion.p
        className="relative mt-4 text-white/60"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        Ktorá pieseň vládla tomuto roku?
      </motion.p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------- Round */

type AudioApi = ReturnType<typeof useAudio>;

function RoundView({
  round,
  revealed,
  picked,
  audio,
  onPick,
  onNext,
  isLast,
}: {
  round: YearRound;
  revealed: boolean;
  picked?: Answer;
  audio: AudioApi;
  onPick: (s: Song) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const theme = themeFor(round.year);
  const songs = useMemo(() => shuffle(round.songs), [round]);
  // how many cards are on screen; during the intro they appear one by one
  const [shown, setShown] = useState(0);
  // index of the song the sequence is currently playing (null = not running)
  const [seqIdx, setSeqIdx] = useState<number | null>(0);
  const introDone = shown >= songs.length && seqIdx === null;
  const hit = round.songs.find((s) => s.id === round.hitId)!;

  // prefetch covers, artist photos + preview urls for this round
  useEffect(() => {
    round.songs.forEach((s) => fetchMeta(s.id));
  }, [round]);

  // the sequence: show card i, play it for SNIPPET_MS, then move on
  useEffect(() => {
    if (seqIdx === null || revealed) return;
    if (seqIdx >= songs.length) {
      setSeqIdx(null);
      audio.stop();
      return;
    }
    setShown((n) => Math.max(n, seqIdx + 1));
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      setSeqIdx((i) => (i === null ? null : i + 1));
    };
    // small pause so the card can animate in before the music starts
    let cancelFade = () => {};
    // safety net if the audio never starts (e.g. slow network or missing preview)
    const safety = setTimeout(next, 8000);
    const startT = setTimeout(() => {
      // start from the middle of the preview, count the 5 s from when sound actually starts
      audio.play(songs[seqIdx].id, next, SNIPPET_START).then((started) => {
        if (!started || done) return;
        clearTimeout(safety);
        cancelFade = audio.fadeOutAfter(SNIPPET_MS, next);
      });
    }, 350);
    return () => {
      done = true;
      clearTimeout(startT);
      clearTimeout(safety);
      cancelFade();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seqIdx, revealed]);

  const skipIntro = () => {
    setSeqIdx(null);
    setShown(songs.length);
    audio.stop();
  };
  const replayAll = () => {
    audio.stop();
    setSeqIdx(0);
  };

  return (
    <motion.main
      className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-40 sm:px-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em]" style={{ color: theme.accent }}>
            {theme.label}
          </p>
          <h2 className="font-display text-7xl font-extrabold leading-none tracking-tighter sm:text-8xl">
            {round.year}
          </h2>
        </div>
        {!revealed && (
          <div className="flex items-center gap-3">
            {seqIdx !== null ? (
              <>
                <span className="text-sm tabular-nums text-white/60">
                  Pieseň {Math.min(seqIdx + 1, songs.length)} / {songs.length}
                </span>
                <button
                  onClick={skipIntro}
                  className="rounded-full border border-white/20 bg-white/5 px-5 py-3 font-semibold backdrop-blur transition hover:bg-white/15"
                >
                  Preskočiť ⏭
                </button>
              </>
            ) : (
              <button
                onClick={replayAll}
                className="rounded-full border border-white/20 bg-white/5 px-5 py-3 font-semibold backdrop-blur transition hover:bg-white/15"
              >
                ↻ Prehrať všetky znova
              </button>
            )}
          </div>
        )}
      </div>
      <p className="mt-3 text-white/60">
        {revealed
          ? "Kliknutím na pieseň si ju môžeš vypočuť znova."
          : seqIdx !== null && !introDone && shown < songs.length
            ? "Počúvaj… piesne prichádzajú jedna po druhej."
            : "Klikni na kartu a vypočuj si ju znova. Keď si istý, stlač „Toto je hit!“"}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <AnimatePresence>
          {songs.slice(0, shown).map((s, i) => (
            <SongCard
              key={s.id}
              n={i + 1}
              song={s}
              audio={audio}
              accent={theme.accent}
              revealed={revealed}
              canPick={shown >= songs.length}
              isHit={s.id === round.hitId}
              isPicked={picked?.pickedId === s.id}
              isCurrent={seqIdx === i}
              onPlay={() => {
                setSeqIdx(null);
                setShown((n) => Math.max(n, i + 1));
                if (audio.playingId === s.id) audio.stop();
                else audio.play(s.id);
              }}
              onPick={() => onPick(s)}
            />
          ))}
        </AnimatePresence>
        {/* placeholders for songs still to come */}
        {!revealed &&
          songs.slice(shown).map((s) => (
            <div
              key={`ph-${s.id}`}
              className="flex h-[92px] items-center justify-center rounded-2xl border border-dashed border-white/10 text-2xl text-white/15"
            >
              ♪
            </div>
          ))}
      </div>

      <AnimatePresence>
        {revealed && picked && (
          <RevealPanel hit={hit} correct={picked.correct} onNext={onNext} isLast={isLast} year={round.year} />
        )}
      </AnimatePresence>
    </motion.main>
  );
}

function useImage(id: number) {
  const [img, setImg] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetchMeta(id).then((m) => live && setImg(m.artistPic || m.cover || null));
    return () => {
      live = false;
    };
  }, [id]);
  return img;
}

function SongCard({
  n,
  song,
  audio,
  accent,
  revealed,
  canPick,
  isHit,
  isPicked,
  isCurrent,
  onPlay,
  onPick,
}: {
  n: number;
  song: Song;
  audio: AudioApi;
  accent: string;
  revealed: boolean;
  canPick: boolean;
  isHit: boolean;
  isPicked: boolean;
  isCurrent: boolean;
  onPlay: () => void;
  onPick: () => void;
}) {
  const img = useImage(song.id);
  const playing = audio.playingId === song.id;
  const loading = audio.loadingId === song.id;
  const failed = audio.failed.has(song.id);
  const wrongPick = revealed && isPicked && !isHit;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, scale: 0.9, rotateX: -35 }}
      animate={
        revealed
          ? isHit
            ? { opacity: 1, y: 0, scale: [1, 1.04, 1.02], rotateX: 0 }
            : wrongPick
              ? { opacity: 1, y: 0, scale: 1, rotateX: 0, x: [0, -10, 10, -6, 6, 0] }
              : { opacity: 0.35, y: 0, scale: 0.98, rotateX: 0 }
          : { opacity: 1, y: 0, scale: isCurrent ? 1.02 : 1, rotateX: 0 }
      }
      transition={{ type: "spring", damping: 20, stiffness: 200 }}
      style={{
        transformPerspective: 800,
        boxShadow: playing && !revealed ? `0 0 36px ${accent}55` : undefined,
        borderColor: playing && !revealed ? accent : undefined,
      }}
      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 backdrop-blur-md transition-colors ${
        revealed && isHit
          ? "border-green-400/80 bg-green-500/15 shadow-[0_0_40px_rgba(34,197,94,0.35)]"
          : wrongPick
            ? "border-red-400/80 bg-red-500/15"
            : playing
              ? "bg-white/12"
              : "border-white/10 bg-white/[0.06] hover:border-white/25 hover:bg-white/10"
      }`}
    >
      {/* progress bar */}
      {playing && (
        <div
          className="absolute bottom-0 left-0 h-[3px]"
          style={{ width: `${audio.progress * 100}%`, backgroundColor: accent }}
        />
      )}

      <button
        onClick={onPlay}
        className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/10"
        aria-label={playing ? "Zastaviť" : "Prehrať ukážku"}
      >
        {img && (
          <motion.img
            src={img}
            alt={song.artist}
            className="h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          />
        )}
        <span
          className={`absolute inset-0 flex items-center justify-center bg-black/40 text-2xl transition-opacity ${
            playing || loading ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {loading ? <Spinner /> : playing ? <Equalizer /> : failed ? "🔇" : "▶"}
        </span>
      </button>

      <button onClick={onPlay} className="relative min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 text-xs font-semibold text-white/50">
          <span className="tabular-nums">#{n}</span>
          <span>{song.country === "SK" ? "🇸🇰" : "🇨🇿"}</span>
          {revealed && isHit && <span className="text-green-300">👑 Hit roka</span>}
          {wrongPick && <span className="text-red-300">Tvoja voľba</span>}
          {failed && <span className="text-white/40">ukážka nedostupná</span>}
        </div>
        <div className="truncate text-base font-bold leading-tight sm:text-lg">{song.title}</div>
        <div className="truncate text-sm text-white/60">{song.artist}</div>
      </button>

      <AnimatePresence>
        {!revealed && canPick && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={onPick}
            className="relative shrink-0 rounded-full px-4 py-2 text-sm font-bold text-black transition hover:scale-105"
            style={{ backgroundColor: accent }}
          >
            Toto je hit!
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RevealPanel({
  hit,
  correct,
  onNext,
  isLast,
  year,
}: {
  hit: Song;
  correct: boolean;
  onNext: () => void;
  isLast: boolean;
  year: number;
}) {
  const [cover, setCover] = useState<string | null>(null);
  useEffect(() => {
    fetchMeta(hit.id).then((m) => setCover(m.coverBig || m.cover || m.artistPic || null));
  }, [hit.id]);
  // move on to the next year automatically (right or wrong); unmounting cancels the timer
  const onNextRef = useRef(onNext);
  useEffect(() => {
    onNextRef.current = onNext;
  });
  useEffect(() => {
    const t = setTimeout(() => onNextRef.current(), AUTO_NEXT_MS);
    return () => clearTimeout(t);
  }, []);
  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6"
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      exit={{ y: "110%" }}
      transition={{ type: "spring", damping: 24, stiffness: 220, delay: 0.25 }}
    >
      <div
        className={`relative mx-auto flex max-w-3xl items-center gap-4 overflow-hidden rounded-3xl border p-4 shadow-2xl backdrop-blur-xl ${
          correct ? "border-green-400/40 bg-green-950/80" : "border-red-400/40 bg-red-950/80"
        }`}
      >
        <motion.div
          className={`absolute bottom-0 left-0 h-1 ${correct ? "bg-green-400" : "bg-red-400"}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: AUTO_NEXT_MS / 1000, ease: "linear" }}
        />
        <motion.div
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full sm:h-24 sm:w-24"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        >
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover" />
          )}
          <span className="absolute inset-0 m-auto h-4 w-4 rounded-full bg-black ring-4 ring-white/30" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-extrabold ${correct ? "text-green-300" : "text-red-300"}`}>
            {correct ? "Správne! 🎉" : "Vedľa!"}
          </p>
          <p className="text-sm text-white/60">Najväčší hit roku {year}:</p>
          <p className="truncate text-lg font-bold">
            {hit.title} <span className="font-normal text-white/60">— {hit.artist}</span>
          </p>
        </div>
        <button
          onClick={onNext}
          autoFocus
          className="shrink-0 rounded-full bg-white px-5 py-3 font-bold text-black transition hover:scale-105"
        >
          {isLast ? "Výsledky" : `${year + 1} →`}
        </button>
      </div>
    </motion.div>
  );
}

/* --------------------------------------------------------------------- End */

function EndScreen({ answers, onRestart }: { answers: Answer[]; onRestart: () => void }) {
  const score = answers.filter((a) => a.correct).length;
  const total = ROUNDS.length;
  const pct = score / total;
  const verdict =
    pct >= 0.8
      ? "Si chodiaca hitparáda! 🏆"
      : pct >= 0.55
        ? "Výborné! Rádio by ťa zamestnalo. 📻"
        : pct >= 0.3
          ? "Slušný výkon, ale ešte si niečo pusti. 🎧"
          : "Čas na maratón československých hitov! 💿";

  const decades = [1970, 1980, 1990, 2000, 2010, 2020];
  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-6 py-16 text-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Vinyl size={140} spinning />
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-white/60">Koniec cesty</p>
      <h2 className="font-display mt-2 text-8xl font-extrabold tracking-tighter">
        <CountUp to={score} />
        <span className="text-white/30">/{total}</span>
      </h2>
      <p className="mt-4 text-xl">{verdict}</p>

      <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {decades.map((d) => {
          const inDecade = answers.filter((a) => Math.floor(a.year / 10) * 10 === d);
          const ok = inDecade.filter((a) => a.correct).length;
          const t = themeFor(d);
          return (
            <div key={d} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
              <p className="text-sm font-semibold" style={{ color: t.accent }}>
                {t.label}
              </p>
              <p className="text-2xl font-bold tabular-nums">
                {ok}
                <span className="text-white/40">/{inDecade.length}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {inDecade.map((a) => (
                  <span
                    key={a.year}
                    title={String(a.year)}
                    className={`h-2 w-2 rounded-full ${a.correct ? "bg-green-400" : "bg-red-400"}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={onRestart}
        className="mt-10 rounded-full bg-white px-10 py-4 text-lg font-bold text-black transition hover:scale-105"
      >
        Hrať znova od roku {ROUNDS[0].year}
      </button>
    </motion.main>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v}</>;
}

/* ------------------------------------------------------------------ Bits */

function Vinyl({ size, spinning }: { size: number; spinning?: boolean }) {
  return (
    <motion.div
      style={{ width: size, height: size }}
      className="relative rounded-full bg-[repeating-radial-gradient(circle,#111_0,#111_2px,#1c1c1c_3px,#111_4px)] shadow-[0_0_80px_rgba(0,0,0,0.6)]"
      animate={spinning ? { rotate: 360 } : undefined}
      transition={spinning ? { duration: 4, repeat: Infinity, ease: "linear" } : undefined}
    >
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgba(255,255,255,0.12)_40deg,transparent_80deg,transparent_180deg,rgba(255,255,255,0.08)_220deg,transparent_260deg)]" />
      <div
        className="absolute inset-0 m-auto rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400"
        style={{ width: size * 0.34, height: size * 0.34 }}
      />
      <div className="absolute inset-0 m-auto h-[6%] w-[6%] rounded-full bg-[#07070c]" />
    </motion.div>
  );
}

function Equalizer() {
  return (
    <span className="flex h-6 items-end gap-[3px]">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="w-[4px] rounded-sm bg-white"
          animate={{ height: ["30%", "100%", "50%", "85%", "30%"] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

function Spinner() {
  return (
    <motion.span
      className="block h-6 w-6 rounded-full border-2 border-white/30 border-t-white"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
    />
  );
}
