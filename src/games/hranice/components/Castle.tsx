import { CAPITAL_TOWERS } from "../config";
import { INK } from "./theme";

const RUBBLE = "#9aa0ad";

/** one tower: whole with battlements, or broken with a jagged top */
function tower(
  x: number,
  top: number,
  w: number,
  bottom: number,
  whole: boolean,
) {
  if (!whole)
    return `M${x} ${bottom}V${top + 12}l${w / 4} -4l${w / 4} 5l${w / 4} -6l${w / 4} 4V${bottom}Z`;
  const m = w / 3;
  return `M${x} ${bottom}V${top}h${m}v4h${m}v-4h${m}V${bottom}Z`;
}

/**
 * A cartoon castle for a capital: three towers, one for each life. They break right, left, then
 * the keep in the middle.
 */
export function Castle({ color, towers }: { color: string; towers: number }) {
  const lost = CAPITAL_TOWERS - towers;
  const right = lost < 1;
  const left = lost < 2;
  const keep = lost < 3;
  const stroke = {
    stroke: INK,
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
  };
  return (
    <g>
      <ellipse cx={0} cy={13} rx={22} ry={5} fill={INK} opacity={0.35} />
      {keep && (
        <>
          <path d="M0 -24V-38" {...stroke} />
          <path
            d="M1 -38l13 4l-13 4z"
            fill={color}
            {...stroke}
            strokeWidth={2}
          />
        </>
      )}
      <path
        d={tower(-19, -14, 10, 11, left)}
        fill={left ? color : RUBBLE}
        {...stroke}
      />
      <path
        d={tower(9, -14, 10, 11, right)}
        fill={right ? color : RUBBLE}
        {...stroke}
      />
      <path
        d={tower(-6, -24, 12, 11, keep)}
        fill={keep ? color : RUBBLE}
        {...stroke}
      />
      <path d="M-11 11V-2h22v13z" fill={color} {...stroke} />
      <path d="M-4 11v-6a4 4 0 0 1 8 0v6z" fill={INK} />
    </g>
  );
}
