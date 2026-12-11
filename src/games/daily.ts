"use client";
import { dailyDay } from "@/lib/daily-clock";
import { loadSaved as heistSaved } from "./heist/lib/saved";

/**
 * For each daily game: did this browser already finish today's one? (Started is not enough.) Read from what the game
 * itself keeps in the browser, nothing is sent anywhere. A new daily game adds its line here.
 */
export const PLAYED_TODAY: Record<string, () => boolean> = {
  heist: () => {
    const today = heistSaved().daily;
    return today?.day === dailyDay() && today.done === true;
  },
};
