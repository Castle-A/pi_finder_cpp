/**
 * A date that stays secret. The exact position in π would give it away, because the date stands right there.
 * So the position is rounded up, in steps so large that many days share the same number.
 * The later in π, the fewer days there are, and the larger the steps.
 */
const STEPS = [[1e8, 1e6], [3e8, 1e7], [6e8, 1e8]];

export function roundedPosition(position) {
  const step = STEPS.find(([end]) => position <= end)?.[1];
  return step ? Math.ceil(position / step) * step : 1e9;
}

/** How many days share the rounded position. `days` comes from listDays(). */
export const crowdOf = (days, position) => days.filter((day) => day.position && roundedPosition(day.position) === roundedPosition(position)).length;
