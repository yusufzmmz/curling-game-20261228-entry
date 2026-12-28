// The rival skip's brain. It reads the same board the player sees and picks
// a real curling shot: hit when you sit shot, guard a lead, draw when the
// house is open, freeze late, and blank rather than give up the hammer.
// Each named skip bends those choices with nerve/guard/accuracy from data.
import { SHEET, distToButton, inHouse } from './physics.js';
import { scoreEnd } from './match.js';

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

export function chooseShot(skip, ctx) {
  const { stones, stonesLeft, hammer, rng } = ctx;
  const lanes = readFurrows(ctx.furrows);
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
    if (rng() < skip.nerve || lastStone) {
      plan = { call: 'Take-out', targetX: yourShot.x, targetY: yourShot.y, weight: 0.84, reason: `${skip.name} calls the take-out` };
    } else {
      plan = { call: 'Freeze', targetX: yourShot.x - 34, targetY: yourShot.y, weight: 0.54, reason: `${skip.name} freezes to your stone` };
    }
  } else if (myShot && sittingNow.team === 'foe') {
    // I sit shot: guard it, or draw a second counter behind cover.
    if (rng() < skip.guard) {
      plan = { call: 'Guard', targetX: SHEET.houseX - 190, targetY: myShot.y, weight: 0.4, reason: `${skip.name} guards the shot stone` };
    } else {
      plan = { call: 'Draw', targetX: SHEET.houseX + jitter(40, rng), targetY: SHEET.houseY + jitter(46, rng), weight: 0.53, reason: `${skip.name} draws a second counter` };
    }
  } else if (!yours.some(inHouse) && !mine.some(inHouse)) {
    // Open house: with hammer late, blanking is a real option for tacticians.
    if (iHaveHammer && lastStone && skip.id === 'raven') {
      plan = { call: 'Peel', targetX: SHEET.houseX, targetY: SHEET.houseY, weight: 0.95, reason: `${skip.name} blanks to keep hammer` };
    } else if (rng() < skip.guard * 0.7 && !iHaveHammer) {
      plan = { call: 'Corner Guard', targetX: SHEET.houseX - 165, targetY: SHEET.houseY - 105, weight: 0.41, reason: `${skip.name} posts a corner guard` };
    } else {
      plan = { call: 'Draw', targetX: SHEET.houseX + jitter(30, rng), targetY: SHEET.houseY + jitter(38, rng), weight: 0.52, reason: `${skip.name} draws to the button` };
    }
  } else if (lanes.yourLane > lanes.myLane + 2) {
    // Your remembered lane is the best road in: ride it and make you
    // regret every sweep that laid it.
    plan = { call: 'Draw', targetX: SHEET.houseX - 10, targetY: SHEET.houseY + jitter(30, rng), weight: 0.47, reason: `${skip.name} rides YOUR remembered lane in` };
  } else {
    plan = { call: 'Draw', targetX: SHEET.houseX - 18, targetY: SHEET.houseY + jitter(52, rng), weight: 0.51, reason: `${skip.name} draws around cover` };
  }

  // Delivery error: better skips miss by less. Aim is solved in main.js from
  // target + weight, so error lands on the target the way a real miss does.
  plan.targetX += jitter(skip.accuracy, rng);
  plan.targetY += jitter(skip.accuracy, rng);
  plan.weight = Math.max(0.2, Math.min(1, plan.weight + jitter(skip.accuracy / 260, rng)));
  plan.spin = plan.targetY >= SHEET.houseY ? 1 : -1;
  return plan;
}

// Solve launch angle/weight for a target: iterate the ghost prediction is
// main.js's job; here we give the analytic first guess both sides share.
export function aimAt(fromX, fromY, targetX, targetY, weight) {
  return { angle: Math.atan2(targetY - fromY, targetX - fromX), weight };
}
