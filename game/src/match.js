// Match rules: ends, hammer, scoring, the free-guard zone, and trial goals.
// Pure functions over plain state so the renderer and the AI share one truth.
import { SHEET, distToButton, inHouse } from './physics.js';

export const STONES_PER_END = 8;

// Who scores this end and by how much. Only the team holding shot stone
// scores: one point per stone closer than the opponent's best.
export function scoreEnd(stones) {
  const live = stones.filter((s) => inHouse(s));
  if (!live.length) return { team: null, points: 0, shot: null };
  const sorted = [...live].sort((a, b) => distToButton(a) - distToButton(b));
  const shot = sorted[0];
  const foeBest = sorted.find((s) => s.team !== shot.team);
  const limit = foeBest ? distToButton(foeBest) : Infinity;
  const points = sorted.filter((s) => s.team === shot.team && distToButton(s) < limit).length;
  return { team: shot.team, points, shot };
}

// Shot stone right now (for the HUD "sitting N" readout), or null.
export function sitting(stones) {
  const result = scoreEnd(stones);
  return result.team ? { team: result.team, count: result.points } : null;
}

// Hammer passes to the team that did not score; a blank end keeps it.
export function nextHammer(hammer, scoredTeam) {
  if (!scoredTeam) return hammer;
  return scoredTeam === 'you' ? 'foe' : 'you';
}

// Free-guard zone: before the sixth stone of the end, an opponent guard in
// front of the tee may not be removed. main.js snapshots positions and calls
// this after a stone rests to decide whether to restore the guard.
export function isFreeGuard(stone, stonesThrown) {
  return stonesThrown < 5 && !stone.removed &&
    stone.x > SHEET.hogX && stone.x < SHEET.teeX && !inHouse(stone);
}

export function guardSnapshot(stones, stonesThrown, throwingTeam) {
  return stones
    .filter((s) => s.team !== throwingTeam && isFreeGuard(s, stonesThrown))
    .map((s) => ({ stone: s, x: s.x, y: s.y }));
}

// Grade a finished trial. Returns 0-3 stars and a one-line verdict.
export function gradeTrial(trial, stones, furrowCount) {
  const you = stones.filter((s) => s.team === 'you' && !s.removed);
  const foe = stones.filter((s) => s.team === 'foe' && !s.removed);
  const bestYou = you.length ? Math.min(...you.map(distToButton)) : Infinity;
  const bestFoe = foe.length ? Math.min(...foe.map(distToButton)) : Infinity;
  const end = scoreEnd(stones);
  let metric = 0;
  let lowerIsBetter = false;
  if (trial.metric === 'closest') { metric = bestYou; lowerIsBetter = true; }
  if (trial.metric === 'remove') metric = foe.some((s) => inHouse(s) || s.x > 600) ? 0 : 1;
  if (trial.metric === 'remove2') metric = 2 - foe.filter((s) => !s.removed).length;
  if (trial.metric === 'guard') {
    const guards = you.filter((s) => s.x > SHEET.hogX && s.x < SHEET.teeX && Math.abs(s.y - SHEET.houseY) < 90);
    metric = guards.length ? Math.min(...guards.map((s) => Math.abs(s.y - SHEET.houseY))) : 999;
    lowerIsBetter = true;
  }
  if (trial.metric === 'promote') metric = you.some((s) => inHouse(s)) ? 1 : 0;
  if (trial.metric === 'score') metric = end.team === 'you' ? end.points : 0;
  if (trial.metric === 'blank') metric = stones.some((s) => inHouse(s)) ? 0 : 1;
  let stars = 0;
  for (const threshold of trial.stars) {
    if (lowerIsBetter ? metric <= threshold : metric >= threshold) stars++;
  }
  if (trial.id === 'furrow-rider' && furrowCount < 6) stars = Math.min(stars, 1);
  const verdict = stars === 3 ? 'Perfect — three stars!'
    : stars === 2 ? 'Two stars. One more polish?'
    : stars === 1 ? 'One star — trial cleared.'
    : 'Not yet. Read the goal and throw again.';
  return { stars, verdict, metric };
}

// Hammer efficiency and steal tracking: the numbers a real skip plans by.
// A steal is scoring without hammer; hammer efficiency is how often the
// hammer team converts last stone into points instead of blanking/giving up.
export function recordEndStats(stats, hammerBefore, result) {
  if (!result.team) stats.blanks++;
  else if (result.team !== hammerBefore) stats.steals++;
  if (hammerBefore === 'you') {
    stats.hammerEnds++;
    if (result.team === 'you') stats.hammerScores++;
  }
  return stats;
}

export function hammerEfficiency(stats) {
  if (!stats.hammerEnds) return '—';
  return `${Math.round((stats.hammerScores / stats.hammerEnds) * 100)}%`;
}

// Club ladder: beating a skip unlocks the next rink on the road to Bruno
// Bear. Progress is shown on the menu roster as filled crest pips.
export function ladderProgress(beatenIds, skips) {
  return skips.map((skip) => ({ name: skip.name, beaten: beatenIds.includes(skip.id) }));
}

// A readable end-by-end scoreboard line, e.g. "2 · 0 · 1 · — · 3".
export function scoreboardLine(ends, team) {
  return ends.map((e) => (e.team === team ? String(e.points) : e.team ? '0' : '—')).join(' · ');
}
