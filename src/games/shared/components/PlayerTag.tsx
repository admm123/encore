import type { Player } from "../types";

/** A player's name with their colour dot. */
export function PlayerTag({
  player,
  className = "",
}: {
  player: Player;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: player.color }}
      />
      <span className="truncate">{player.name}</span>
    </span>
  );
}
