// End forecast: a live read of the end from the stones on the ice, the
// stones still to come, who holds hammer, whose remembered lanes the
// sheet favours, and whose ice the walked house now stands on. It prices
// the three curling futures — you score, the end blanks (hammer kept and
// house frozen), or the rival steals — so every shot call, and every
// decision to score wide and pull the house, is made against numbers.
import { sitting } from './match.js';
import { laneOwnership, memoryDepth } from './sheet-memory.js';
import { houseIce, walkedMetres, fromBirthplaceMetres } from './house-walk.js';

export function forecastEnd(state) {
  const sit = sitting(state.stones || []);
  const leftYou = state.leftYou ?? 0;
  const leftFoe = state.leftFoe ?? 0;
  const hammerYou = state.hammer === 'you';
  const own = laneOwnership(state.furrows || []);
  // Base: hammer is worth roughly a two-in-three end in club curling.
  let win = hammerYou ? 0.58 : 0.34;
  let blank = hammerYou ? 0.22 : 0.16;
  if (sit) {
    const swing = 0.1 + 0.07 * sit.count;
    if (sit.team === 'you') win += swing; else win -= swing;
  }
  // Stones in hand are options; the side throwing last keeps the edge.
  win += (leftYou - leftFoe) * 0.018;
  // Remembered ice favours whoever laid more of it.
  win += (own.you - own.foe) * 0.06;
  // And the house itself: rings standing on your lanes are worth points
  // before a stone is thrown — that is what the walk is fought over.
  const ice = state.house ? houseIce(state.furrows || [], state.house) : { you: 0.5, foe: 0.5 };
  win += (ice.you - ice.foe) * 0.07;
  // A standing sentinel is a stone already scored once: priced in.
  const sentinel = (state.stones || []).find((s) => s.sentinel && !s.removed);
  if (sentinel) win += sentinel.team === 'you' ? 0.09 : -0.09;
  if (leftYou === 0 && leftFoe === 0) blank = sit ? 0.02 : 0.96;
  win = Math.max(0.03, Math.min(0.94, win));
  blank = Math.max(0.02, Math.min(0.9, blank));
  let steal = Math.max(0.02, 1 - win - blank);
  const total = win + blank + steal;
  return {
    win: Math.round((win / total) * 100),
    blank: Math.round((blank / total) * 100),
    steal: Math.round((steal / total) * 100),
    memory: memoryDepth(state.furrows || []),
    laneYou: Math.round(own.you * 100),
    houseWalked: state.house ? walkedMetres(state.house) : 0,
    houseFromBirth: state.house ? fromBirthplaceMetres(state.house) : 0,
    houseIceYou: Math.round(ice.you * 100),
    sentinelTeam: sentinel ? sentinel.team : null,
  };
}
