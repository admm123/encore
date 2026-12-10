import type { Locale } from "./config";
import { en, type Messages } from "./messages/en";
import { sk } from "./messages/sk";

export type { Messages };
export const MESSAGES: Record<Locale, Messages> = { en, sk };
