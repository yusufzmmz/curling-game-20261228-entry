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

function furrowLane(points, r, team, age) {
  const out = [];
  const strength = age ? Math.pow(0.68, age) : 1;
  for (const [x, y] of points) out.push({ x, y, r, team: team || 'you', age: age || 0, strength });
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
  state.furrows = [
    // Ghost lanes from ends 3 and 5: faded, dashed, still steering.
    ...furrowLane([[180, 540], [300, 516], [420, 486], [540, 452], [650, 424], [740, 404]], 44, 'you', 4),
    ...furrowLane([[190, 238], [320, 262], [450, 300], [570, 340], [680, 372], [752, 388]], 42, 'foe', 1),
    ...furrowLane([[210, 300], [300, 312], [390, 326], [480, 340], [570, 352], [660, 360], [740, 366]], 42, 'foe'),
    ...furrowLane([[190, 452], [280, 440], [370, 428], [460, 416], [540, 406], [610, 398], [680, 394], [745, 392]], 46, 'you'),
  ];
  state.resurfaces = 2;
  state.brush = { x: 636, y: 398, angle: -0.25, active: true, visible: true, phase: 1.2 };
  state.beatenSkips = ['wren', 'otter', 'badger', 'heron', 'fox'];
  state.lastGrade = 'A';
  state.rivalPlan = 'LYNX PLANS: FREEZE THE BUTTON';
  state.statusLine = 'Last stone, hammer in hand — five ends of lanes carry it.';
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
  state.beatenSkips = ['wren', 'otter', 'badger', 'heron', 'fox'];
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
  // You truly sit two: your counters are closest, rival pushed wide.
  state.stones[0].x = 868; state.stones[0].y = 322;
  state.stones[5].x = 820; state.stones[5].y = 362;
  const draw = state.stones[state.stones.length - 1];
  draw.x = 668;
  draw.y = 448;
  draw.vx = 150;
  draw.vy = -38;
  draw.trail = [];
  for (let i = 0; i < 24; i++) draw.trail.push({ x: 668 - i * 14, y: 448 + i * 2.2 });
  state.brush = { x: 716, y: 442, angle: 0.35, active: true, visible: true, phase: 2.6 };
  state.furrows = [
    ...furrowLane([[180, 250], [310, 282], [440, 322], [560, 362], [670, 392], [748, 402]], 42, 'foe', 2),
    ...furrowLane([[190, 560], [320, 528], [450, 492], [570, 460], [680, 438], [752, 424]], 44, 'you', 4),
    ...furrowLane([[230, 330], [330, 338], [430, 346], [530, 354], [630, 360], [720, 366]], 42, 'foe'),
    ...furrowLane([[200, 512], [300, 500], [400, 488], [500, 476], [590, 464], [660, 452], [720, 438], [765, 424]], 48, 'you'),
  ];
  state.resurfaces = 1;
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
