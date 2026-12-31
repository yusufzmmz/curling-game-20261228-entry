// The rival skip's brain. It reads the same board the player sees and picks
// a real curling shot: hit when you sit shot, guard a lead, draw when the
// house is open, freeze late, and blank rather than give up the hammer.
// It also plays the housewalk: its scoring draws land wide on its own
// side, so a scored end drags the rings onto pink ice and away from
// yours. Each named skip bends those choices with nerve/guard/accuracy.
import { SHEET, distToButton, inHouse } from './physics.js';
import { scoreEnd } from './match.js';
import { houseIce } from './house-walk.js';

function jitter(amount, rng) {
  return (rng() * 2 - 1) * amount;
}

// Decide a shot. ctx: {stones, stonesLeft, hammer, end, endsTotal, scoreYou,
// scoreFoe, rng}. Returns {call, targetX, targetY, weight, spin, reason}.
// Read the sheet's memory: whose lanes lead into the house, and is there
// a braid knot to ride? The rival plans on the ice as it is, ghosts and
// all — your old lanes are its roads too.
export function readFurrows(furrows) {
  const near = (f) => Math.hypot(f.x - SHEET.houseX, f.y - SHEET.houseY) < 320;
  const strength = (team) => (furrows || [])
    .filter((f) => near(f) && (team === 'foe' ? f.team === 'foe' : f.team !== 'foe'))
    .reduce((sum, f) => sum + (f.strength ?? 1), 0);
  return { yourLane: strength('you'), myLane: strength('foe') };
}

// Where the rival wants the house to walk: toward the centroid of its own
// remembered lanes near the rings, or straight away from yours. Returns a
// unit vector; its draws are offset along it so scoring pulls the house.
export function pullDirection(furrows, house) {
  const centroid = (team) => {
    const near = (furrows || []).filter((f) =>
      (team === 'foe' ? f.team === 'foe' : f.team !== 'foe') &&
      Math.hypot(f.x - house.x, f.y - house.y) < 340);
    if (!near.length) return null;
    return {
      x: near.reduce((s, f) => s + f.x, 0) / near.length,
      y: near.reduce((s, f) => s + f.y, 0) / near.length,
    };
  };
  const mine = centroid('foe');
  const yours = centroid('you');
  let dx = 0;
  let dy = 1;
  if (mine) { dx = mine.x - house.x; dy = mine.y - house.y; }
  else if (yours) { dx = house.x - yours.x; dy = house.y - yours.y; }
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

export function chooseShot(skip, ctx) {
  const { stones, stonesLeft, hammer, rng } = ctx;
  const lanes = readFurrows(ctx.furrows);
  const house = ctx.house || { x: SHEET.houseX, y: SHEET.houseY };
  const pull = pullDirection(ctx.furrows, house);
  const ice = houseIce(ctx.furrows, house);
  // A wide draw on the rival's side: still scores, and drags the house.
  const wideDraw = (spread) => ({
    x: SHEET.houseX + pull.x * 62 + jitter(spread, rng),
    y: SHEET.houseY + pull.y * 62 + jitter(spread, rng),
  });
  const mine = stones.filter((s) => s.team === 'foe' && !s.removed);
  const yours = stones.filter((s) => s.team === 'you' && !s.removed);
  const sittingNow = scoreEnd(stones);
  const yourShot = yours.filter(inHouse).sort((a, b) => distToButton(a) - distToButton(b))[0];
  const myShot = mine.filter(inHouse).sort((a, b) => distToButton(a) - distToButton(b))[0];
  const lastStone = stonesLeft === 1;
  const iHaveHammer = hammer === 'foe';

  let plan;
  if (yourShot && (!myShot || distToButton(yourShot) < distToButton(myShot))) {
    // You sit shot: hit it if brave or late, freeze against it if precise.
    // Your sentinel is the first target of the end: it scored last end,
    // dragged the house, and now has to be slain before it scores again.
    if (rng() < skip.nerve || lastStone || yourShot.sentinel) {
      plan = { call: 'Take-out', targetX: yourShot.x, targetY: yourShot.y, weight: 0.84, reason: yourShot.sentinel ? `${skip.name} hunts your SENTINEL first` : `${skip.name} calls the take-out` };
    } else {
      plan = { call: 'Freeze', targetX: yourShot.x - 34, targetY: yourShot.y, weight: 0.54, reason: `${skip.name} freezes to your stone` };
    }
  } else if (myShot && sittingNow.team === 'foe') {
    // I sit shot: guard it, or draw a second counter behind cover. A
    // standing sentinel gets its guard before anything else.
    if (rng() < skip.guard || myShot.sentinel) {
      plan = { call: 'Guard', targetX: SHEET.houseX - 190, targetY: myShot.y, weight: 0.4, reason: myShot.sentinel ? `${skip.name} guards the SENTINEL` : `${skip.name} guards the shot stone` };
    } else {
      const t = wideDraw(30);
      plan = { call: 'Draw', targetX: t.x, targetY: t.y, weight: 0.53, reason: `${skip.name} draws a second counter, wide to pull the house` };
    }
  } else if (!yours.some(inHouse) && !mine.some(inHouse)) {
    // Open house: with hammer late, blanking is a real option for tacticians.
    if (iHaveHammer && lastStone && skip.id === 'raven') {
      plan = { call: 'Peel', targetX: SHEET.houseX, targetY: SHEET.houseY, weight: 0.95, reason: `${skip.name} blanks to keep hammer` };
    } else if (rng() < skip.guard * 0.7 && !iHaveHammer) {
      plan = { call: 'Corner Guard', targetX: SHEET.houseX - 165, targetY: SHEET.houseY - 105, weight: 0.41, reason: `${skip.name} posts a corner guard` };
    } else {
      const t = wideDraw(26);
      plan = { call: 'Draw', targetX: t.x, targetY: t.y, weight: 0.52, reason: ice.you > 0.6
        ? `${skip.name} draws wide — scoring drags the house off your ice`
        : `${skip.name} draws wide to pull the house onto pink ice` };
    }
  } else if (lanes.yourLane > lanes.myLane + 2) {
    // Your remembered lane is the best road in: ride it and make you
    // regret every sweep that laid it.
    plan = { call: 'Draw', targetX: SHEET.houseX - 10, targetY: SHEET.houseY + jitter(30, rng), weight: 0.47, reason: `${skip.name} rides YOUR remembered lane in` };
  } else {
    const t = wideDraw(34);
    plan = { call: 'Draw', targetX: t.x, targetY: t.y, weight: 0.51, reason: `${skip.name} draws around cover, wide to pull the house` };
  }

  // Delivery error: better skips miss by less. Aim is solved in main.js from
  // target + weight, so error lands on the target the way a real miss does.
  plan.targetX += jitter(skip.accuracy * (1 - (skip.form || 0) * 0.06), rng);
  plan.targetY += jitter(skip.accuracy * (1 - (skip.form || 0) * 0.06), rng);
  plan.weight = Math.max(0.2, Math.min(1, plan.weight + jitter((skip.accuracy * (1 - (skip.form || 0) * 0.06)) / 260, rng)));
  plan.spin = plan.targetY >= SHEET.houseY ? 1 : -1;
  return plan;
}

// Solve launch angle/weight for a target: iterate the ghost prediction is
// main.js's job; here we give the analytic first guess both sides share.
export function aimAt(fromX, fromY, targetX, targetY, weight) {
  return { angle: Math.atan2(targetY - fromY, targetX - fromX), weight };
}
