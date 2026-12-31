// Housewalk: the house itself is the prize that moves. When a team scores
// an end, the rings step toward that team's shot stone — a wide scoring
// stone drags the house farther than a button-perfect one, so where you
// score matters as much as how many. The walk is permanent for the match:
// resurfacing wipes the furrow lanes but never brings the house home, and
// only a blank end holds it still (blanking keeps the hammer AND freezes
// the house). Seven scored ends can walk it over seven metres, onto your
// lanes or away from the rival's, and every later draw, guard and take-out
// is planned around geography the players themselves moved.
import { SHEET } from './physics.js';

// 80 px = 1 m on this sheet (the 292 px house is the real 3.65 m rings).
export const PX_PER_METRE = 80;
const BASE_STEP = 34; // px: scoring always moves the house some way
const PULL_SHARE = 0.45; // plus this share of the shot stone's offset
const MAX_STEP = 84; // px = 1.05 m, the longest single walk
const BOUNDS = { minX: 636, maxX: 800, minY: 270, maxY: 516 };

export function freshHouse() {
  return {
    x: SHEET.originX,
    y: SHEET.originY,
    trail: [{ x: SHEET.originX, y: SHEET.originY, end: 0, team: null }],
    walkedPx: 0,
    lastPull: null,
  };
}

// Keep the shared SHEET button where the house now stands.
export function syncHouse(house) {
  SHEET.houseX = house.x;
  SHEET.houseY = house.y;
  SHEET.teeX = house.x;
}

// The step a scoring shot stone at (x, y) would cause, without taking it:
// direction toward the stone, length base + share of its offset, capped,
// then clamped so the rings stay on the sheet.
export function previewPull(house, x, y) {
  const dx = x - house.x;
  const dy = y - house.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) return { dx: 0, dy: 0, metres: 0, compass: '·' };
  const step = Math.min(MAX_STEP, BASE_STEP + PULL_SHARE * dist);
  const nx = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, house.x + (dx / dist) * step));
  const ny = Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, house.y + (dy / dist) * step));
  const walked = Math.hypot(nx - house.x, ny - house.y);
  return {
    dx: nx - house.x,
    dy: ny - house.y,
    metres: walked / PX_PER_METRE,
    compass: compassOf(nx - house.x, ny - house.y),
  };
}

// Score an end and the house walks. Mutates house, records the numbered
// stop on the trail, and returns the pull for the callout and the feats.
export function pullHouse(house, shot, team, end) {
  const pull = previewPull(house, shot.x, shot.y);
  house.x += pull.dx;
  house.y += pull.dy;
  house.walkedPx += pull.metres * PX_PER_METRE;
  house.trail.push({ x: house.x, y: house.y, end, team });
  house.lastPull = { ...pull, team, end };
  syncHouse(house);
  return pull;
}

export function walkedMetres(house) {
  return house.walkedPx / PX_PER_METRE;
}

// How far the button now sits from where it was born, in metres.
export function fromBirthplaceMetres(house) {
  return Math.hypot(house.x - SHEET.originX, house.y - SHEET.originY) / PX_PER_METRE;
}

export function compassOf(dx, dy) {
  if (Math.hypot(dx, dy) < 4) return '·';
  const names = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const idx = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return names[((idx % 8) + 8) % 8];
}

// Whose ice the house now stands on: furrow strength within reach of the
// button, per team. The forecast prices it and the rival aims to change it.
export function houseIce(furrows, house) {
  const near = (f) => Math.hypot(f.x - house.x, f.y - house.y) < 190;
  const strength = (team) => (furrows || [])
    .filter((f) => near(f) && (team === 'foe' ? f.team === 'foe' : f.team !== 'foe'))
    .reduce((sum, f) => sum + (f.strength ?? 1), 0);
  const you = strength('you');
  const foe = strength('foe');
  const total = you + foe || 1;
  return { you: you / total, foe: foe / total };
}
