// The Sentinel: the stone that scored an end does not leave the sheet.
// It stays exactly where it rested — in a house that has just walked
// toward it — and opens the next end as a live stone for its team. So
// scoring buys three things at once: points, geography, and a head start
// the other skip must spend stones to remove. A blank end plants no
// sentinel: blanking keeps the hammer, freezes the house, and clears
// the sheet. Where you score now decides where your sentinel stands.
import { makeStone, inHouse } from './physics.js';

// After an end is scored (and the house has walked), record the shot
// stone as next end's sentinel. Blank or unscored ends clear it.
export function plantSentinel(result, end) {
  if (!result || !result.team || !result.shot) return null;
  const s = result.shot;
  return { team: s.team, name: s.name, x: s.x, y: s.y, angle: s.angle || 0.6, plantedEnd: end, heldEnds: 0 };
}

// Put the sentinel back on the ice for the new end, live and removable.
export function sentinelStone(sentinel) {
  if (!sentinel) return null;
  const s = makeStone(sentinel.team, sentinel.name, sentinel.x, sentinel.y);
  s.delivered = true;
  s.sentinel = true;
  s.angle = sentinel.angle;
  return s;
}

export function liveSentinel(stones) {
  return (stones || []).find((s) => s.sentinel && !s.removed) || null;
}

// Is the sentinel still doing its job: standing in the rings it won?
export function sentinelHolding(stones) {
  const s = liveSentinel(stones);
  return !!s && inHouse(s);
}

export function sentinelLabel(sentinel, foeShort) {
  if (!sentinel) return 'NO SENTINEL — SHEET CLEAR';
  const who = sentinel.team === 'you' ? 'YOUR' : `${foeShort || 'RIVAL'}`;
  return `SENTINEL: ${who} ${sentinel.name.toUpperCase()} STANDS`;
}
