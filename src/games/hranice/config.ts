/** Rules and timing of Hranice. */

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
/** a capital falls after this many lost battles */
export const CAPITAL_TOWERS = 3;
/** questions per battle and side: round 1 for both, round 2 for both, … */
export const BATTLE_ROUNDS = 3;
/** of the questions, this share is about history (2 history : 1 anything else) */
export const HISTORY_SHARE = 2 / 3;
/** a free territory's question: this often the answer is typed instead of chosen */
export const TYPED_SHARE = 0.5;
/** how often a question is about Europe in general or another country instead of the territory */
export const EUROPE_SHARE = 0.3;
/** after an answer, the right one stays visible this long */
export const FEEDBACK_MS = 1800;
