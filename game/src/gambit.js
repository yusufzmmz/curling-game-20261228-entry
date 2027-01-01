// The Skip's Gambit: before an end is decided, each skip publicly declares
// ONE named promise for that end (key G cycles yours while you aim). The
// declaration is a real decision, not a label: it changes which shot is
// correct — a Blank Bank makes the peel right, Two-or-Bust makes the raise
// right, Sentinel Slayer makes the heavy take-out right — and it is priced
// live in the HUD beside the forecast. Win your gambit and you bank a
// resurface charge (max 3) plus a momentum streak; the rival declares too,
// and a rival gambit won burns one of your resurface charges. So every end
// now carries four interlocking plans: furrows, the walking house, the
// sentinel, and two declared gambits the other skip can spoil.
export const GAMBITS = [
  { id: 'two-or-bust', name: 'Two-or-Bust', promise: 'Score 2 or more this end' },
  { id: 'daylight-steal', name: 'Daylight Steal', promise: 'Score without the hammer' },
  { id: 'blank-bank', name: 'Blank Bank', promise: 'Blank the end, keep hammer' },
  { id: 'sentinel-slayer', name: 'Sentinel Slayer', promise: 'Their sentinel gone, you score' },
  { id: 'wide-pull', name: 'Wide Pull', promise: 'Score wide: walk house 0.8 m+' },
  { id: 'button-sniper', name: 'Button Sniper', promise: 'Shot stone within 25 cm, you score' },
];

export function gambitById(id) {
  return GAMBITS.find((g) => g.id === id) || GAMBITS[0];
}

// The rival declares from the position: steal when it lacks hammer and a
// sentinel stands against it, blank-bank with hammer late, two-or-bust
// when behind, wide-pull when ahead and dragging the house its way.
export function rivalGambit(ctx) {
  const { hammer, end, scoreYou, scoreFoe, sentinelTeam } = ctx;
  if (sentinelTeam === 'you') return 'sentinel-slayer';
  if (hammer === 'foe' && end >= 6 && scoreFoe >= scoreYou) return 'blank-bank';
  if (scoreFoe < scoreYou) return 'two-or-bust';
  if (hammer === 'you') return 'daylight-steal';
  return 'wide-pull';
}

// Judge one declared gambit at end resolution. ctx carries the facts of
// the finished end from the declaring team's point of view.
export function gambitWon(id, ctx) {
  const { team, result, hammer, pullMetres, shotCm, rivalSentinelGone } = ctx;
  const scored = result.team === team;
  switch (id) {
    case 'two-or-bust': return scored && result.points >= 2;
    case 'daylight-steal': return scored && hammer !== team;
    case 'blank-bank': return !result.team && hammer === team;
    case 'sentinel-slayer': return scored && rivalSentinelGone;
    case 'wide-pull': return scored && pullMetres >= 0.8;
    case 'button-sniper': return scored && shotCm <= 25;
    default: return false;
  }
}

const SHORT = { 'two-or-bust': 'TWO-OR-BUST', 'daylight-steal': 'STEAL', 'blank-bank': 'BLANK BANK', 'sentinel-slayer': 'SLAY SENTINEL', 'wide-pull': 'WIDE PULL', 'button-sniper': 'SNIPER' };
export function gambitLine(yoursId, rivalId, foeShort, streak) {
  const fire = streak >= 2 ? ` x${streak}` : '';
  return `GAMBIT YOU: ${SHORT[yoursId] || yoursId}${fire} · ${foeShort}: ${SHORT[rivalId] || rivalId}`;
}
