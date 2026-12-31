// Shot grading against the CALLED target, not just the button: the weight
// you set is judged against the shot you called, in centimetres, the moment
// the stone rests. S = within 12 cm of the call, then A/B/C/D. Consecutive
// S/A grades build a visible streak, so feel is scored every delivery —
// a guard graded against the guard spot, a take-out against the stone it
// removed — and the HUD shows grade, error and streak together.
export function gradeShot(errorPx) {
  const cm = Math.round(errorPx * 1.25);
  const grade = cm <= 12 ? 'S' : cm <= 35 ? 'A' : cm <= 80 ? 'B' : cm <= 150 ? 'C' : 'D';
  return { grade, cm };
}

export function gradeLine(grade, cm, streak) {
  if (!grade) return '';
  const fire = streak >= 2 ? ` 🔥x${streak}` : '';
  return `GRADE ${grade} · ${cm} cm FROM CALL${fire}`;
}
