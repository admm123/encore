"use client";
import { dailyDay } from "@/lib/daily-clock";
import { loadSaved as heistSaved } from "./heist/lib/saved";

/**
 * For each daily game: did this browser already play today's one? Read from what the game
 * itself keeps in the browser, nothing is sent anywhere. A new daily game adds its line here.
 */
export const PLAYED_TODAY: Record<string, () => boolean> = {
  heist: () => heistSaved().daily?.day === dailyDay(),
};
