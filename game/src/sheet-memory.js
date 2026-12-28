// Sheet memory: the ice remembers. A glide furrow swept in end 2 is still
// there, faded, in end 5 — weaker each end, but a stone crossing it still
// runs straighter and farther. Where your lane crosses the rival's they
// braid into a polished knot that carries hardest of all. Twice a match
// you may resurface: scrape the whole sheet clean and wipe every lane,
// yours and theirs. So every sweep is a loan against future ends, and
// choosing when to forget is a decision the rival plans around too.

// Age every furrow by one end: strength fades, ghosts older than the ice
// can hold are gone. Returns the surviving lanes for the next end.
export function ageFurrows(furrows) {
  return furrows
    .map((f) => ({ ...f, age: (f.age || 0) + 1, strength: (f.strength ?? 1) * 0.68 }))
    .filter((f) => f.strength >= 0.16)
    .slice(-320);
}

// Scrape the sheet: every remembered lane, both teams, is wiped.
export function resurfaceSheet() {
  return [];
}

// How many ends of memory the sheet is carrying right now (1 = this end
// only, 6 = lanes from five ends ago still steer stones).
export function memoryDepth(furrows) {
  if (!furrows.length) return 0;
  return Math.max(...furrows.map((f) => (f.age || 0) + 1));
}

// Who owns the remembered ice: total lane strength per team, so the HUD
// and the rival can read whose plan the sheet currently favours.
export function laneOwnership(furrows) {
  const own = { you: 0, foe: 0 };
  for (const f of furrows) own[f.team === 'foe' ? 'foe' : 'you'] += f.strength ?? 1;
  const total = own.you + own.foe || 1;
  return { you: own.you / total, foe: own.foe / total };
}

// Braid knots: points where a gold lane and a pink lane cross. The double
// polish there is the fastest ice on the sheet — and both teams know it.
export function braidKnots(furrows) {
  const knots = [];
  const mine = furrows.filter((f) => f.team !== 'foe');
  const theirs = furrows.filter((f) => f.team === 'foe');
  for (const a of mine) {
    for (const b of theirs) {
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      if (Math.hypot(a.x - b.x, a.y - b.y) < 46 &&
          !knots.some((k) => Math.hypot(k.x - x, k.y - y) < 90)) {
        knots.push({ x, y });
      }
    }
  }
  return knots.slice(0, 6);
}
