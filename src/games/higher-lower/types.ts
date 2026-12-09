/** A song of the chain, with its play count (ListenBrainz listens, summed over all versions). */
export type ChainSong = {
  id: number;
  artist: string;
  title: string;
  plays: number;
};

/** A new game: the songs in the order they come up, and the anonymous stats session (if any). */
export type Chain = { sessionId: string | null; songs: ChainSong[] };
