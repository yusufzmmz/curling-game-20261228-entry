// Deterministic screenshot setups (?shot=cover|cup|trial|steal). Each one
// arranges a real board through the same state the game plays with, so the
// screenshots are renders of the game's own code mid-action: sheet from
// above, the house where it has WALKED to (ghost rings at its birthplace,
// numbered trail of pulls), both teams' stones, a brush trail, and end,
// hammer and score. Trail metres are summed from the trail geometry, so
// every number on screen agrees with the picture. No image editing.
import { SHEET, makeStone } from './physics.js';
import { freshHouse, syncHouse } from './house-walk.js';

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

// Place the house at the last trail stop. stops: [[x, y, end, team], ...]
// after the birthplace; walkedPx is the true length of the dotted trail.
function setHouse(state, stops) {
  const house = freshHouse();
  let prev = house.trail[0];
  for (const [x, y, end, team] of stops) {
    house.walkedPx += Math.hypot(x - prev.x, y - prev.y);
    house.trail.push({ x, y, end, team });
    prev = { x, y };
  }
  house.x = prev.x;
  house.y = prev.y;
  state.house = house;
  syncHouse(house);
}

const BASE_FEATS = ['first-pull', 'sentinel-planted', 'sentinel-slayed', 'rack-craft', 'grade-a', 'clean-hit', 'steal', 'blank-keep',
  'lane-laid', 'lane-rider', 'braid', 'trial-clear', 'trial-perfect',
  'beat-skip', 'cup-semi', 'cup-final'];

// Cover: end 6, hammer yours, take-out mid-slide with the brush down. The
// house has walked 4.7 m in five pulls and now sits south-west of its
// dashed birthplace; your gold lane runs to where the rings ARE, the
// ghost lane still points at where they were born.
export function setupCover(state) {
  state.screen = 'play';
  state.mode = 'match';
  state.end = 6;
  state.endsTotal = 8;
  state.hammer = 'you';
  state.scoreYou = 5;
  state.scoreFoe = 4;
  state.ends = [
    { team: 'you', points: 2 }, { team: 'foe', points: 1 }, { team: 'you', points: 2 },
    { team: 'foe', points: 3 }, { team: 'you', points: 1 },
  ];
  setHouse(state, [
    [730, 340, 1, 'you'], [782, 404, 2, 'foe'], [706, 420, 3, 'you'],
    [648, 478, 4, 'foe'], [690, 442, 5, 'you'],
  ]);
  state.stones = [
    stoneAt('foe', 'Basalt', 706, 424, 0.4),
    stoneAt('you', 'Ember', 652, 478, 1.1),
    stoneAt('foe', 'Quill', 744, 488, 2.0),
    stoneAt('you', 'Button', 628, 402, 0.2),
    stoneAt('foe', 'Harbour', 556, 428, 1.5),
    stoneAt('you', 'Lantern', 736, 384, 0.9),
  ];
  const shooter = stoneAt('you', 'Comet', 486, 428, 0.3);
  shooter.moving = true;
  shooter.vx = 300;
  shooter.vy = 8;
  shooter.spin = 1;
  shooter.trail = [];
  for (let i = 0; i < 26; i++) shooter.trail.push({ x: 486 - i * 13, y: 428 - i * 1.2 });
  state.stones.push(shooter);
  state.activeStone = shooter;
  state.phase = 'sliding';
  state.leftYou = 1;
  state.leftFoe = 0;
  state.furrows = [
    // Ghost lane to the birthplace: a road to rings that are not there.
    ...furrowLane([[190, 300], [320, 318], [450, 336], [570, 356], [680, 376], [760, 390]], 44, 'you', 4),
    ...furrowLane([[190, 250], [320, 272], [450, 300], [570, 340], [660, 390], [720, 420]], 42, 'foe', 1),
    ...furrowLane([[220, 340], [330, 352], [440, 368], [540, 392], [620, 414], [680, 430]], 42, 'foe'),
    ...furrowLane([[200, 520], [310, 508], [420, 494], [520, 478], [600, 462], [660, 450]], 46, 'you'),
  ];
  state.stones[0].sentinel = true;
  state.sentinel = { team: 'foe', name: 'Basalt', x: 706, y: 424, angle: 0.4, plantedEnd: 5, heldEnds: 0 };
  state.rackYou = ['Anvil', 'Button', 'Compass'];
  state.rackFoe = ['Summit', 'Tide'];
  state.nextStoneLabel = 'NEXT: ANVIL · HEAVY HITTER';
  state.sentinelText = '★ SENTINEL LYNX BASALT';
  state.effects = [{ x: 690, y: 430, t: 0.12, force: 210 }];
  state.hitChain = 1;
  state.resurfaces = 2;
  state.brush = { x: 536, y: 442, angle: -0.25, active: true, visible: true, phase: 1.2 };
  state.beatenSkips = ['wren', 'otter', 'badger', 'heron', 'fox', 'mink', 'goose'];
  state.feats = [...BASE_FEATS, 'hammer-two', 'memory-five', 'gambit-won', 'grade-s'];
  state.totalStars = 57;
  state.tracer = { peak: 318, travelled: 402, lastX: 486, lastY: 428 };
  state.lastGrade = 'S';
  state.gradeCm = 9;
  state.gradeStreak = 3;
  state.gambitYou = 'sentinel-slayer';
  state.gambitFoe = 'blank-bank';
  state.gambitStreak = 2;
  state.gambitsWon = 3;
  state.rivalPlan = 'LYNX PLANS: GUARD THE SENTINEL, PULL NE';
  state.statusLine = 'Hammer yours. Slay their sentinel, score wide, pull the house onto gold ice.';
  state.callout = 'TAKE-OUT! 💥 GAMBIT: SLAY SENTINEL!';
  state.calloutT = 2;
  state.sittingText = 'RIVAL SITTING 1';
  state.callId = 'takeout';
  state.shotStone = state.stones[0];
  state.replayOn = true;
  state.replay = { peak: 318, points: shooter.trail.slice().reverse().map((p, i) => ({ x: p.x, y: p.y, speed: 318 - i * 7 })) };
  state.frozen = true;
}

export function setupMenu(state) {
  state.screen = 'menu';
  state.menuIndex = 1;
  state.skipIndex = 11;
  state.sheetIndex = 6;
  state.broomIndex = 7;
  state.totalStars = 29;
  state.beatenSkips = ['wren', 'otter', 'badger', 'heron', 'fox', 'mink', 'goose'];
  state.feats = [...BASE_FEATS, 'hammer-two', 'memory-five'];
  state.frozen = true;
}

export function setupTrials(state) {
  state.screen = 'trials';
  state.trialIndex = 4;
  state.totalStars = 29;
  state.trialStars = {
    'first-draw': 3, 'open-takeout': 3, 'guard-the-door': 2, 'freeze-frame': 2,
    'double-trouble': 1, 'raise-the-roof': 2, 'corner-pocket': 1, 'steal-one': 2,
    'blank-it': 1, 'furrow-rider': 2, 'peel-the-wall': 3, 'hammer-time': 2,
    'lane-thief': 1, 'triple-threat': 2,
  };
  state.frozen = true;
}

// Second shot: Frost Cup final vs Yuki Yak, end 7. A blank froze the house
// in end 4; five pulls have walked it 4.6 m west, and your raise is being
// swept in to score two and drag it farther onto gold ice.
export function setupCup(state) {
  setupCover(state);
  state.cup = true;
  state.cupStage = 2;
  state.end = 7;
  state.hammer = 'foe';
  state.scoreYou = 6;
  state.scoreFoe = 5;
  state.ends = [
    { team: 'you', points: 2 }, { team: 'foe', points: 2 }, { team: 'you', points: 1 },
    { team: null, points: 0 }, { team: 'foe', points: 3 }, { team: 'you', points: 3 },
  ];
  setHouse(state, [
    [726, 352, 1, 'you'], [676, 414, 2, 'foe'], [720, 470, 3, 'you'],
    [646, 452, 5, 'foe'], [668, 392, 6, 'you'],
  ]);
  state.stones = [
    stoneAt('you', 'Ember', 650, 376, 1.1),
    stoneAt('foe', 'Basalt', 706, 424, 0.4),
    stoneAt('you', 'Button', 614, 430, 0.2),
    stoneAt('foe', 'Quill', 724, 348, 2.0),
    stoneAt('foe', 'Harbour', 548, 380, 1.5),
    stoneAt('you', 'Lantern', 700, 452, 0.9),
  ];
  const shooter = stoneAt('you', 'Comet', 470, 404, 0.3);
  shooter.moving = true;
  shooter.vx = 280;
  shooter.vy = -6;
  shooter.spin = -1;
  shooter.trail = [];
  for (let i = 0; i < 26; i++) shooter.trail.push({ x: 470 - i * 13, y: 404 + i * 0.8 });
  state.stones.push(shooter);
  state.activeStone = shooter;
  state.shotStone = state.stones[0];
  state.furrows = [
    ...furrowLane([[190, 310], [320, 330], [450, 350], [570, 368], [680, 384], [760, 392]], 44, 'you', 3),
    ...furrowLane([[200, 470], [320, 458], [440, 444], [550, 428], [630, 412]], 42, 'foe', 1),
    ...furrowLane([[220, 360], [340, 366], [460, 376], [560, 386], [640, 394]], 46, 'you'),
  ];
  state.stones[0].sentinel = true;
  state.sentinel = { team: 'you', name: 'Ember', x: 650, y: 376, angle: 1.1, plantedEnd: 6, heldEnds: 0 };
  state.sentinelText = '★ SENTINEL YOURS EMBER';
  state.effects = [{ x: 664, y: 390, t: 0.1, force: 170 }];
  state.brush = { x: 520, y: 418, angle: 0.2, active: true, visible: true, phase: 0.7 };
  state.tracer = { peak: 296, travelled: 386, lastX: 470, lastY: 404 };
  state.foeName = 'Yuki Yak';
  state.foeShort = 'YAK';
  state.foeId = 'yak';
  state.modeLabel = 'FROST CUP FINAL';
  state.sheetName = 'Summit Ice House';
  state.sheetIndex = 6;
  state.broomIndex = 7;
  state.callId = 'raise';
  state.callout = 'DOUBLE HIT! 💥 RAISE FOR TWO!';
  state.sittingText = 'YOU SITTING 1';
  state.rivalPlan = 'YAK PLANS: PEEL, THEN PULL IT EAST';
  state.statusLine = 'Cup final, end 7. Your sentinel Ember stands; raise for two and drag it west.';
  state.leftYou = 1;
  state.leftFoe = 1;
  state.frozen = true;
}

// Third shot: the Pull the House trial, aiming. The rings already stand
// walked south-west of their ghost birthplace; the aim ghost rests wide
// and the pull preview prices the next walk before the stone is thrown.
export function setupTrialPlay(state) {
  setupCover(state);
  state.mode = 'trial';
  state.trialIndex = 19;
  state.end = 1;
  state.endsTotal = 1;
  state.ends = [];
  state.hammer = 'you';
  state.scoreYou = 0;
  state.scoreFoe = 0;
  setHouse(state, [
    [726, 352, 1, 'you'], [676, 414, 2, 'foe'], [668, 452, 5, 'you'],
  ]);
  state.stones = [
    stoneAt('foe', 'Basalt', 686, 434, 0.4),
    stoneAt('you', 'Lantern', 612, 420, 0.9),
    stoneAt('foe', 'Harbour', 540, 440, 1.5),
  ];
  state.stones[0].sentinel = true;
  state.sentinel = { team: 'foe', name: 'Basalt', x: 686, y: 434, angle: 0.4, plantedEnd: 5, heldEnds: 0 };
  state.sentinelText = '★ SENTINEL TRIAL BASALT';
  state.rackYou = ['Anvil', 'Compass'];
  state.nextStoneLabel = 'NEXT: ANVIL · HEAVY HITTER';
  state.effects = [];
  state.activeStone = null;
  state.shotStone = state.stones[0];
  state.phase = 'aim';
  state.turn = 'you';
  state.callId = 'takeout';
  state.weight = 0.86;
  state.spin = 1;
  state.aimAngle = 0.13;
  state.furrows = [
    ...furrowLane([[200, 300], [330, 322], [460, 348], [580, 380], [680, 408]], 44, 'foe', 1),
    ...furrowLane([[210, 520], [330, 508], [450, 496], [560, 486], [630, 480]], 46, 'you'),
  ];
  state.brush = { x: 610, y: 400, angle: -0.2, active: false, visible: false, phase: 1.9 };
  state.tracer = null;
  state.lastGrade = '';
  state.foeName = 'Trial';
  state.foeShort = 'TRIAL';
  state.foeId = '';
  state.modeLabel = 'TRIAL: SLAY THE SENTINEL';
  state.sittingText = 'TRIAL SITTING 1';
  state.callout = 'SLAY THE SENTINEL! 💥';
  state.rivalPlan = 'GOAL: REMOVE SENTINEL, FINISH SCORING';
  state.statusLine = 'Trial 20 of 30. 57/90 stars. Pick Anvil (Z/X), hit the sentinel dead centre.';
  state.leftYou = 2;
  state.leftFoe = 0;
  state.frozen = true;
}

// Fourth shot: end 8, 6-6, no hammer. Six pulls have walked the house
// 5.1 m to the south-west corner of the sheet; your draw is being swept
// home to sit two and steal the match on geography you dragged there.
export function setupSteal(state) {
  setupCover(state);
  state.end = 8;
  state.hammer = 'foe';
  state.scoreYou = 6;
  state.scoreFoe = 6;
  state.ends = [
    { team: 'you', points: 2 }, { team: 'foe', points: 1 }, { team: 'you', points: 1 },
    { team: 'foe', points: 3 }, { team: null, points: 0 }, { team: 'you', points: 3 },
    { team: 'foe', points: 2 },
  ];
  setHouse(state, [
    [714, 362, 1, 'you'], [752, 430, 2, 'foe'], [676, 458, 3, 'you'],
    [716, 512, 4, 'foe'], [640, 492, 6, 'you'], [622, 486, 7, 'foe'],
  ]);
  state.stones = [
    stoneAt('you', 'Ember', 604, 468, 1.1),
    stoneAt('you', 'Button', 648, 512, 0.2),
    stoneAt('foe', 'Basalt', 676, 452, 0.4),
    stoneAt('foe', 'Quill', 580, 530, 2.0),
    stoneAt('foe', 'Harbour', 500, 470, 1.5),
    stoneAt('you', 'Lantern', 700, 520, 0.9),
  ];
  const draw = stoneAt('you', 'Comet', 430, 500, 0.3);
  draw.moving = true;
  draw.vx = 170;
  draw.vy = -14;
  draw.spin = 1;
  draw.trail = [];
  for (let i = 0; i < 24; i++) draw.trail.push({ x: 430 - i * 14, y: 500 + i * 1.8 });
  state.stones.push(draw);
  state.activeStone = draw;
  state.shotStone = state.stones[0];
  state.brush = { x: 478, y: 506, angle: 0.35, active: true, visible: true, phase: 2.6 };
  state.furrows = [
    ...furrowLane([[190, 300], [320, 322], [450, 344], [570, 366], [690, 386], [770, 394]], 42, 'foe', 3),
    ...furrowLane([[190, 560], [320, 540], [450, 522], [560, 508], [620, 498]], 46, 'you', 2),
    ...furrowLane([[220, 430], [340, 444], [460, 460], [550, 476], [610, 486]], 44, 'you'),
    ...furrowLane([[230, 350], [350, 380], [470, 412], [570, 444], [640, 470]], 42, 'foe'),
  ];
  state.stones[0].sentinel = true;
  state.sentinel = { team: 'you', name: 'Ember', x: 604, y: 468, angle: 1.1, plantedEnd: 7, heldEnds: 0 };
  state.sentinelText = '★ SENTINEL YOURS EMBER';
  state.effects = [{ x: 620, y: 480, t: 0.14, force: 190 }];
  state.resurfaces = 1;
  state.feats = [...BASE_FEATS, 'hammer-two', 'memory-five', 'no-way-back'];
  state.tracer = { peak: 244, travelled: 348, lastX: 430, lastY: 500 };
  state.statusLine = 'End 8, no hammer, 6-6. Your sentinel holds — sweep in and steal it.';
  state.callout = 'STEAL +2! 💥 SENTINEL HOLDS!';
  state.sittingText = 'YOU SITTING 2';
  state.leftYou = 0;
  state.leftFoe = 1;
  state.rivalPlan = 'LYNX PLANS: HIT AND PULL IT EAST';
  state.callId = 'draw';
  state.frozen = true;
}

export const SHOT_SETUPS = {
  cover: setupCover,
  cup: setupCup,
  trial: setupTrialPlay,
  steal: setupSteal,
  menu: setupMenu,
  trials: setupTrials,
};

export { SHEET };
