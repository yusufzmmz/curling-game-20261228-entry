// Deterministic screenshot setups (?shot=cover|menu|trials|steal). Each one
// arranges a real board through the same state the game plays with, so the
// screenshots are renders of the game's own code mid-action: a take-out
// sliding home with its brush trail, the roster, the trials board, and a
// hammer steal being swept in. No image editing anywhere.
import { SHEET, makeStone } from './physics.js';

function stoneAt(team, name, x, y, angle) {
  const s = makeStone(team, name, x, y);
  s.delivered = true;
  s.angle = angle || 0.6;
  return s;
}

function furrowLane(points, r) {
  const out = [];
  for (const [x, y] of points) out.push({ x, y, r });
  return out;
}

// Cover: end 6, you hold hammer, your take-out is mid-slide with the brush
// down and a furrow lane behind it; both teams crowd the house.
export function setupCover(state) {
  state.screen = 'play';
  state.mode = 'match';
  state.end = 6;
  state.endsTotal = 8;
  state.hammer = 'you';
  state.scoreYou = 5;
  state.scoreFoe = 4;
  state.ends = [
    { team: 'you', points: 2 }, { team: 'foe', points: 1 }, { team: null, points: 0 },
    { team: 'you', points: 3 }, { team: 'foe', points: 3 },
  ];
  state.stones = [
    stoneAt('foe', 'Basalt', 806, 368, 0.4),
    stoneAt('you', 'Ember', 762, 424, 1.1),
    stoneAt('foe', 'Quill', 852, 438, 2.0),
    stoneAt('you', 'Button', 724, 336, 0.2),
    stoneAt('foe', 'Harbour', 664, 392, 1.5),
    stoneAt('you', 'Lantern', 838, 318, 0.9),
  ];
  const shooter = stoneAt('you', 'Comet', 586, 382, 0.3);
  shooter.moving = true;
  shooter.vx = 300;
  shooter.vy = 14;
  shooter.spin = 1;
  shooter.trail = [];
  for (let i = 0; i < 26; i++) shooter.trail.push({ x: 586 - i * 13, y: 382 - i * 1.6 });
  state.stones.push(shooter);
  state.activeStone = shooter;
  state.phase = 'sliding';
  state.leftYou = 1;
  state.leftFoe = 0;
  state.furrows = furrowLane(
    [[300, 352], [360, 358], [420, 366], [480, 374], [540, 380], [600, 386], [660, 390], [720, 392]],
    46,
  );
  state.brush = { x: 636, y: 398, angle: -0.25, active: true, visible: true };
  state.statusLine = 'Last stone, hammer in hand: take-out on line, furrow carrying it.';
  state.callout = 'TAKE-OUT ON LINE!';
  state.calloutT = 2;
  state.sittingText = 'RIVAL SITTING 1';
  state.callId = 'takeout';
  state.shotStone = state.stones[0];
  state.frozen = true;
}

export function setupMenu(state) {
  state.screen = 'menu';
  state.menuIndex = 0;
  state.skipIndex = 5;
  state.sheetIndex = 1;
  state.broomIndex = 3;
  state.totalStars = 17;
  state.frozen = true;
}

export function setupTrials(state) {
  state.screen = 'trials';
  state.trialIndex = 4;
  state.totalStars = 17;
  state.trialStars = {
    'first-draw': 3, 'open-takeout': 3, 'guard-the-door': 2, 'freeze-frame': 2,
    'double-trouble': 1, 'raise-the-roof': 2, 'corner-pocket': 1, 'steal-one': 2,
    'blank-it': 1,
  };
  state.frozen = true;
}

// Fourth shot: a steal being swept home in end 8, scoreboard tight.
export function setupSteal(state) {
  setupCover(state);
  state.end = 8;
  state.hammer = 'foe';
  state.scoreYou = 6;
  state.scoreFoe = 6;
  state.ends = [
    { team: 'you', points: 2 }, { team: 'foe', points: 1 }, { team: null, points: 0 },
    { team: 'you', points: 3 }, { team: 'foe', points: 3 }, { team: 'foe', points: 2 },
    { team: 'you', points: 1 },
  ];
  const draw = state.stones[state.stones.length - 1];
  draw.x = 668;
  draw.y = 448;
  draw.vx = 150;
  draw.vy = -38;
  draw.trail = [];
  for (let i = 0; i < 24; i++) draw.trail.push({ x: 668 - i * 14, y: 448 + i * 2.2 });
  state.brush = { x: 716, y: 442, angle: 0.35, active: true, visible: true };
  state.furrows = furrowLane(
    [[320, 486], [400, 478], [480, 470], [560, 462], [640, 454], [700, 440], [750, 424]],
    48,
  );
  state.statusLine = 'End 8, no hammer: sweep the draw in and steal the match.';
  state.callout = 'STEAL INCOMING +2';
  state.sittingText = 'YOU SITTING 2';
  state.leftYou = 0;
  state.leftFoe = 1;
  state.shotStone = state.stones[1];
  state.frozen = true;
}

export const SHOT_SETUPS = {
  cover: setupCover,
  menu: setupMenu,
  trials: setupTrials,
  steal: setupSteal,
};

export { SHEET };
