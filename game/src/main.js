// Frostotter Curling — game orchestration. Screens: menu, trials board,
// play (match / duel / trial / lab) and match end. Turn flow: aim with the
// ghost prediction, deliver, sweep while it slides (laying glide furrows),
// then the rival skip answers. Score an end and the house walks toward
// your shot stone for good; blank it and the house holds still.
import { SKIPS, SHEETS, BROOMS, SHOT_CALLS, STONE_NAMES, traitOf, bestStoneForCall } from './data-skips.js';
import { plantSentinel, sentinelStone, liveSentinel, sentinelHolding, sentinelLabel } from './sentinel.js';
import { TRIALS, CUP_ROUNDS } from './data-trials.js';
import { FEATS, featName } from './data-feats.js';
import { SHEET, makeStone, stepStones, predictStop, stoneSpeed, inHouse } from './physics.js';
import { scoreEnd, sitting, nextHammer, guardSnapshot, gradeTrial, recordEndStats, hammerEfficiency, ladderProgress, STONES_PER_END } from './match.js';
import { chooseShot } from './ai.js';
import { ageFurrows, resurfaceSheet, memoryDepth } from './sheet-memory.js';
import { freshHouse, syncHouse, pullHouse, previewPull, walkedMetres, fromBirthplaceMetres } from './house-walk.js';
import { forecastEnd } from './forecast.js';
import { GAMBITS, gambitById, rivalGambit, gambitWon, gambitLine } from './gambit.js';
import { gradeShot, gradeLine } from './shot-grade.js';
import { startRecording, recordPoint, drawReplay } from './replay.js';
import { drawSheet } from './render-sheet.js';
import { steerFromBrush } from './brush-steer.js';
import { drawHud } from './render-hud.js';
import { drawMenu, drawTrials, drawMatchEnd } from './render-screens.js';
import { SHOT_SETUPS } from './shots.js';
import { initAudio, setRumble, clack, swish, deliverThud, scoreChime, uiClick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280;
const H = 720;
canvas.width = W;
canvas.height = H;

let seed = 987654321;
function rng() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

const state = {
  screen: 'menu', mode: 'match', phase: 'aim', frozen: false,
  menuIndex: 0, skipIndex: 1, sheetIndex: 0, broomIndex: 2, trialIndex: 0,
  trialStars: {}, totalStars: 0,
  stones: [], furrows: [], activeStone: null, shotStone: null,
  house: freshHouse(),
  end: 1, endsTotal: 8, ends: [], hammer: 'you', scoreYou: 0, scoreFoe: 0,
  leftYou: 8, leftFoe: 8, turn: 'you', thrownThisEnd: 0,
  callId: 'draw', aimAngle: 0, weight: 0.52, spin: 1,
  mouse: { x: 790, y: 393, down: false },
  brush: { x: 600, y: 393, angle: 0, active: false, visible: false },
  callout: '', calloutT: 0, statusLine: '', sittingText: '',
  foeName: 'Odo Otter', foeShort: 'OTTER', sheetName: 'Millpond',
  modeLabel: 'CHAMPIONSHIP', trial: null, trialThrowsLeft: 0,
  aiTimer: 0, endTimer: 0, effects: [], shake: 0, hitChain: 0, sweepHeld: false, lastFurrowAt: 0,
  endTitle: '', endLine: '', duelNames: ['Player 1', 'Player 2'],
  stats: { steals: 0, blanks: 0, hammerEnds: 0, hammerScores: 0 },
  beatenSkips: [], foeId: 'otter', lastGrade: '', rivalPlan: '', resurfaces: 2,
  feats: [], sentinel: null, rackYou: [], rackFoe: [], nextStoneLabel: '', sentinelText: '',
  cup: false, cupStage: 0, cupNext: false, foeAliveAtDeliver: 0, tracer: null,
  gambitYou: 'two-or-bust', gambitFoe: 'wide-pull', gambitStreak: 0, gambitsWon: 0,
  gradeCm: 0, gradeStreak: 0, callTarget: null, sentinelTeamAtEndStart: null,
  replay: null, replayOn: false, steerKeys: {},
};

// Award a named feat once, from the real event that earns it.
function awardFeat(id) {
  if (state.feats.includes(id)) return;
  state.feats.push(id);
  say(`Feat earned: ${featName(id)} (${state.feats.length}/${FEATS.length}).`);
}

function skip() { return SKIPS[state.skipIndex]; }
function vsAi() { return state.mode === 'match' || state.mode === 'doubles'; }
function ice() { return SHEETS[state.sheetIndex]; }
function broom() { return BROOMS[state.broomIndex]; }
function call() { return SHOT_CALLS.find((c) => c.id === state.callId); }

function say(text) {
  state.statusLine = text;
  if (statusEl) statusEl.textContent = text;
}
function shout(text) {
  state.callout = text;
  state.calloutT = 2.2;
}

// ---- match setup -----------------------------------------------------------
function startMatch(mode, keepCup) {
  if (!keepCup) state.cup = false;
  state.cupNext = false;
  if (state.cup) {
    const round = CUP_ROUNDS[state.cupStage];
    state.skipIndex = SKIPS.findIndex((k) => k.id === round.skipId);
  }
  state.mode = mode;
  state.endsTotal = mode === 'duel' ? 6 : 8;
  state.end = 1;
  state.ends = [];
  state.scoreYou = 0;
  state.scoreFoe = 0;
  state.stats = { steals: 0, blanks: 0, hammerEnds: 0, hammerScores: 0 };
  state.furrows = [];
  state.house = freshHouse();
  syncHouse(state.house);
  state.resurfaces = 2;
  state.sentinel = null;
  state.hammer = 'foe'; // you throw first: action in the first seconds
  state.foeName = mode === 'duel' ? 'Player 2' : skip().name;
  state.foeId = mode === 'duel' ? '' : skip().id;
  state.lastGrade = ''; state.gradeStreak = 0; state.gambitStreak = 0; state.gambitsWon = 0; state.gambitYou = 'two-or-bust';
  state.foeShort = mode === 'duel' ? 'P2' : skip().crest;
  state.sheetName = ice().name;
  state.modeLabel = mode === 'duel' ? 'HOT-SEAT DUEL'
    : mode === 'doubles' ? `MIXED DOUBLES vs ${skip().crest}`
    : state.cup ? `FROST CUP ${CUP_ROUNDS[state.cupStage].name.toUpperCase()}`
    : `vs ${skip().name.toUpperCase()}`;
  startEnd();
  state.screen = 'play';
}

function freshRack(team, count) {
  const base = team === 'foe' ? STONE_NAMES.slice(8) : STONE_NAMES.slice(0, 8);
  return base.slice(0, count);
}

function startEnd() {
  state.stones = [];
  // The sentinel opens the end where it scored: a live stone, a head
  // start, and the first target of the end.
  const sentinel = sentinelStone(state.sentinel);
  if (sentinel) state.stones.push(sentinel);
  const perSide = state.mode === 'doubles' ? 5 : STONES_PER_END;
  state.rackYou = freshRack('you', perSide);
  state.rackFoe = freshRack('foe', perSide);
  // Mixed doubles: each end opens with a pre-placed centre guard for the
  // hammer team and a counter in the house for the other, 5 stones a side.
  if (state.mode === 'doubles') {
    const guard = makeStone(state.hammer, 'Guard', SHEET.houseX - 195, SHEET.houseY);
    guard.delivered = true;
    const counter = makeStone(state.hammer === 'you' ? 'foe' : 'you', 'Counter', SHEET.houseX + 40, SHEET.houseY - 30);
    counter.delivered = true;
    state.stones.push(guard, counter);
  }
  // Sheet memory: last end's lanes fade but stay. Only a resurface wipes.
  state.furrows = state.end > 1 ? ageFurrows(state.furrows) : [];
  state.leftYou = state.mode === 'doubles' ? 5 : STONES_PER_END;
  state.leftFoe = state.mode === 'doubles' ? 5 : STONES_PER_END;
  state.thrownThisEnd = 0;
  // Team without hammer throws first.
  state.turn = state.hammer === 'you' ? 'foe' : 'you';
  state.sentinelTeamAtEndStart = state.sentinel ? state.sentinel.team : null;
  state.gambitFoe = rivalGambit({ hammer: state.hammer, end: state.end, scoreYou: state.scoreYou, scoreFoe: state.scoreFoe, sentinelTeam: state.sentinelTeamAtEndStart });
  state.phase = 'aim';
  resetAim();
  say(`End ${state.end}. ${state.sentinel ? `${sentinelLabel(state.sentinel, state.foeShort)} — slay it or guard it. ` : ''}${state.hammer === 'you' ? 'You hold' : `${state.foeName} holds`} the hammer. House has walked ${walkedMetres(state.house).toFixed(1)} m and sits ${fromBirthplaceMetres(state.house).toFixed(1)} m from its birthplace. ${state.turn === 'you' ? 'Your stone.' : `${state.foeName} to throw.`}`);
  refreshSitting();
  if (state.turn === 'foe' && vsAi()) state.aiTimer = 0.55;
}

function startTrial(index) {
  const trial = TRIALS[index];
  state.mode = 'trial';
  state.trial = trial;
  state.trialIndex = index;
  state.end = 1;
  state.endsTotal = 1;
  state.ends = [];
  state.scoreYou = 0;
  state.scoreFoe = 0;
  state.hammer = 'you';
  state.foeName = 'Trial';
  state.foeShort = 'TRIAL';
  state.sheetName = ice().name;
  state.modeLabel = `TRIAL: ${trial.name.toUpperCase()}`;
  state.stones = trial.stones.map(([team, x, y], i) => {
    const s = makeStone(team, STONE_NAMES[i + 8], x, y);
    s.delivered = true;
    s.angle = 0.5 + i;
    if (trial.sentinel === i) s.sentinel = true;
    return s;
  });
  state.sentinel = null;
  state.rackYou = freshRack('you', trial.throws);
  state.rackFoe = [];
  state.furrows = [];
  state.house = freshHouse();
  // The Pull the House trial starts with the rings already walked away
  // from their birthplace, trail and all, like a late match end.
  if (trial.house) {
    let prev = state.house.trail[0];
    for (const [x, y, end, team] of [...(trial.trail || []), [...trial.house, 5, 'you']]) {
      state.house.walkedPx += Math.hypot(x - prev.x, y - prev.y);
      state.house.trail.push({ x, y, end, team });
      prev = { x, y };
    }
    state.house.x = trial.house[0];
    state.house.y = trial.house[1];
  }
  syncHouse(state.house);
  state.trialThrowsLeft = trial.throws;
  state.leftYou = trial.throws;
  state.leftFoe = 0;
  state.turn = 'you';
  state.phase = 'aim';
  resetAim();
  say(`${trial.name}: ${trial.goal}. ${trial.throws} stone${trial.throws > 1 ? 's' : ''} to throw.`);
  refreshSitting();
  state.screen = 'play';
}

function startLab() {
  state.mode = 'lab';
  state.end = 1;
  state.endsTotal = 99;
  state.ends = [];
  state.scoreYou = 0;
  state.scoreFoe = 0;
  state.hammer = 'you';
  state.foeName = 'Lab';
  state.foeShort = 'LAB';
  state.sheetName = ice().name;
  state.modeLabel = 'SHOT LAB';
  state.stones = [];
  state.furrows = [];
  state.house = freshHouse();
  state.sentinel = null;
  state.rackYou = freshRack('you', 8);
  state.rackFoe = freshRack('foe', 8);
  syncHouse(state.house);
  state.leftYou = 8;
  state.leftFoe = 8;
  state.turn = 'you';
  state.phase = 'aim';
  resetAim();
  say('Shot Lab: throw freely. Press C to clear the sheet, F to wipe furrows. Watch weight vs the ghost.');
  refreshSitting();
  state.screen = 'play';
}

function resetAim() {
  state.callId = 'draw';
  state.weight = call().weight;
  state.spin = 1;
  state.aimAngle = Math.atan2(SHEET.houseY - SHEET.centreY, SHEET.houseX - SHEET.hackX);
}

// ---- aiming and delivery ---------------------------------------------------
function targetForCall() {
  const foeStones = state.stones.filter((s) => s.team !== state.turn && !s.removed);
  const ownStones = state.stones.filter((s) => s.team === state.turn && !s.removed);
  const foeShot = foeStones.filter(inHouse).sort((a, b) => Math.hypot(a.x - SHEET.houseX, a.y - SHEET.houseY) - Math.hypot(b.x - SHEET.houseX, b.y - SHEET.houseY))[0];
  const ownGuard = ownStones.filter((s) => s.x > SHEET.hogX && s.x < SHEET.teeX).sort((a, b) => b.x - a.x)[0];
  switch (state.callId) {
    case 'guard': return { x: SHEET.houseX - 195, y: SHEET.houseY };
    case 'corner': return { x: SHEET.houseX - 165, y: SHEET.houseY - 108 };
    case 'takeout': case 'peel': case 'tick':
      return foeShot ? { x: foeShot.x, y: foeShot.y } : { x: SHEET.houseX, y: SHEET.houseY };
    case 'freeze':
      return foeShot ? { x: foeShot.x - 36, y: foeShot.y } : { x: SHEET.houseX - 30, y: SHEET.houseY };
    case 'raise':
      return ownGuard ? { x: ownGuard.x, y: ownGuard.y } : { x: SHEET.houseX - 195, y: SHEET.houseY };
    case 'wick':
      // Glance off the edge of your own guard and deflect into the rings.
      return ownGuard ? { x: ownGuard.x + 14, y: ownGuard.y - 30 } : { x: SHEET.houseX - 60, y: SHEET.houseY - 40 };
    default: return { x: SHEET.houseX, y: SHEET.houseY };
  }
}

function currentAim() {
  const target = targetForCall();
  const nextName = (state.turn === 'you' ? state.rackYou : state.rackFoe)[0];
  const ghost = predictStop(SHEET.hackX, SHEET.centreY, state.aimAngle, state.weight, state.spin, state.furrows, ice(), traitOf(nextName));
  const restCm = Math.round(Math.hypot(ghost.x - state.house.x, ghost.y - state.house.y) * 1.25);
  const restZone = ghost.x < SHEET.hogX ? 'SHORT OF HOG'
    : restCm <= 30 ? 'BUTTON' : restCm <= 90 ? '4-FOOT' : restCm <= 183 ? 'HOUSE'
    : ghost.x < state.house.x - 146 ? 'GUARD ZONE' : 'THROUGH';
  return {
    callName: call().name, weight: state.weight, spin: state.spin, restZone,
    ghostX: ghost.x, ghostY: ghost.y, ghostPath: ghost.path,
    targetX: target.x, targetY: target.y,
  };
}

function deliver(team, angle, weight, spin) {
  const rack = team === 'you' ? state.rackYou : state.rackFoe;
  const name = rack.length ? rack.shift() : STONE_NAMES[state.thrownThisEnd % 16];
  const stone = makeStone(team, name, SHEET.hackX, SHEET.centreY);
  stone.trait = traitOf(name);
  const speed = 170 + weight * 330;
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = spin;
  stone.moving = true;
  stone.delivered = true;
  stone.swept = 0;
  state.hitChain = 0;
  state.tracer = { peak: 0, travelled: 0, lastX: stone.x, lastY: stone.y };
  state.replay = startRecording();
  state.replayOn = false;
  state.guardWatch = guardSnapshot(state.stones, state.thrownThisEnd, team);
  state.callTarget = team === 'you' ? targetForCall() : null;
  state.foeAliveAtDeliver = state.stones.filter((s) => s.team === 'foe' && !s.removed).length;
  const foeSentinel = liveSentinel(state.stones);
  state.sentinelAtDeliver = !!(foeSentinel && foeSentinel.team === 'foe' && team === 'you');

  state.stones.push(stone);
  state.activeStone = stone;
  state.phase = 'sliding';
  state.thrownThisEnd++;
  if (team === 'you') state.leftYou = Math.max(0, state.leftYou - 1);
  else state.leftFoe = Math.max(0, state.leftFoe - 1);
  deliverThud();
  say(`${team === 'you' ? 'Your' : state.foeName} stone ${stone.name} (${stone.trait.label}) is away — sweep to bend and carry it!`);
}

function humanDeliver() {
  if (state.phase !== 'aim') return;
  deliver(state.turn, state.aimAngle, state.weight, state.spin);
}

function aiDeliver() {
  const plan = chooseShot(skip(), {
    stones: state.stones,
    stonesLeft: state.leftFoe,
    hammer: state.hammer,
    furrows: state.furrows,
    house: state.house,
    rng,
  });
  // The rival drafts granite for the call: hitter to hit, dead weight
  // to sit, late curl to bend around cover.
  const pick = bestStoneForCall(state.rackFoe, plan.call.toLowerCase().replace('-', ''));
  if (pick > 0) { const [chosen] = state.rackFoe.splice(pick, 1); state.rackFoe.unshift(chosen); }
  // Solve angle so the ghost (with curl) lands near the planned target:
  // try a fan of angles and keep the predicted stop closest to target.
  let best = null;
  for (let da = -0.09; da <= 0.09; da += 0.006) {
    const angle = Math.atan2(plan.targetY - SHEET.centreY, plan.targetX - SHEET.hackX) + da;
    const ghost = predictStop(SHEET.hackX, SHEET.centreY, angle, plan.weight, plan.spin, state.furrows, ice(), traitOf(state.rackFoe[0]));
    const err = Math.hypot(ghost.x - plan.targetX, ghost.y - plan.targetY);
    if (!best || err < best.err) best = { angle, err };
  }
  say(`${plan.reason}.`);
  state.rivalPlan = `${skip().crest} PLANS: ${plan.call.toUpperCase()}`;
  shout(plan.call.toUpperCase() + '!');
  deliver('foe', best.angle, plan.weight, plan.spin);
}

// ---- turn flow after stones rest ------------------------------------------
function refreshSitting() {
  const sit = sitting(state.stones);
  const end = scoreEnd(state.stones);
  state.shotStone = end.shot || null;
  state.sittingText = sit
    ? (sit.team === 'you' ? `YOU SITTING ${sit.count}` : `${state.foeShort} SITTING ${sit.count}`)
    : 'HOUSE OPEN — DRAW IN';
  const live = liveSentinel(state.stones);
  state.sentinelText = live
    ? `★ SENTINEL ${live.team === 'you' ? 'YOURS' : state.foeShort} ${live.name.toUpperCase()}`
    : 'NO SENTINEL — SHEET CLEAR';
  const nextName = state.rackYou[0];
  state.nextStoneLabel = nextName ? `NEXT: ${nextName.toUpperCase()} · ${traitOf(nextName).label.toUpperCase()}` : '';
}

function onStonesRest() {
  const stone = state.activeStone;
  // Free-guard zone: restore a guard removed too early, remove the shooter.
  if (state.guardWatch && stone) {
    for (const watch of state.guardWatch) {
      if (watch.stone.removed) {
        watch.stone.removed = false;
        watch.stone.x = watch.x;
        watch.stone.y = watch.y;
        watch.stone.vx = 0; watch.stone.vy = 0;
        stone.removed = true;
        shout('FREE GUARD — RESTORED!');
        say('Free-guard zone: that guard may not be removed yet. Guard restored, shooter removed.');
      }
    }
  }
  state.guardWatch = null;
  if (stone && stone.team === 'you' && !stone.removed && state.mode !== 'lab') {
    const d = Math.hypot(stone.x - SHEET.houseX, stone.y - SHEET.houseY);
    const tgt = state.callTarget || { x: SHEET.houseX, y: SHEET.houseY };
    const graded = gradeShot(Math.hypot(stone.x - tgt.x, stone.y - tgt.y));
    state.lastGrade = graded.grade;
    state.gradeCm = graded.cm;
    state.gradeStreak = (graded.grade === 'S' || graded.grade === 'A') ? state.gradeStreak + 1 : 0;
    if (graded.grade === 'S') { awardFeat('grade-s'); shout(`GRADE S! 🎯 ${graded.cm} cm FROM THE CALL!`); }
    if (state.gradeStreak >= 3) awardFeat('grade-streak');
    if (state.lastGrade === 'A' || state.lastGrade === 'S') awardFeat('grade-a');
    if (d < 18) awardFeat('button-kiss');
    const foeGone = state.foeAliveAtDeliver - state.stones.filter((s) => s.team === 'foe' && !s.removed).length;
    const sitNow = sitting(state.stones);
    refreshSitting();
    if (foeGone >= 1) awardFeat('clean-hit');
    if (state.sentinelAtDeliver && !liveSentinel(state.stones)) awardFeat('sentinel-slayed');
    if (sitNow && sitNow.team === 'you' && state.shotStone === stone) awardFeat('rack-craft');
    if (foeGone >= 2) awardFeat('double');
    if (stone.x > SHEET.hogX && stone.x < SHEET.teeX - 60 && sitNow && sitNow.team === 'you') awardFeat('guard-set');
    const nearFoe = state.stones.some((s) => s.team === 'foe' && !s.removed && Math.hypot(s.x - stone.x, s.y - stone.y) < 42);
    if (nearFoe && sitNow && sitNow.team === 'you' && inHouse(stone)) awardFeat('freeze');
    const laneNear = (team, aged) => state.furrows.some((f) => f.team === team && (!aged || (f.age || 0) >= 1)
      && Math.hypot(f.x - stone.x, f.y - stone.y) < 70);
    if (sitNow && sitNow.team === 'you' && laneNear('you', true)) awardFeat('lane-rider');
    if (laneNear('you', false) && laneNear('foe', false)) awardFeat('braid');
    if ((stone.steerWork || 0) > 6) awardFeat('brush-bend');
    if ((stone.steerWork || 0) > 6 && sitNow && sitNow.team === 'you') awardFeat('steer-snipe');
  }
  state.activeStone = null;
  state.brush.visible = false;
  refreshSitting();
  if (state.mode === 'trial') return trialRest();
  if (state.mode === 'lab') {
    state.phase = 'aim';
    if (state.leftYou <= 0) { state.leftYou = 8; state.stones = state.stones.filter((s) => s.removed); }
    say('Lab stone rested. Throw again, or C clears the sheet.');
    return;
  }
  const done = state.leftYou <= 0 && state.leftFoe <= 0;
  if (done) return finishEnd();
  state.turn = state.turn === 'you' ? 'foe' : 'you';
  if (state.turn === 'you' && state.leftYou <= 0) state.turn = 'foe';
  if (state.turn === 'foe' && state.leftFoe <= 0) state.turn = 'you';
  state.phase = 'aim';
  resetAim();
  if (state.turn === 'foe' && vsAi()) {
    state.aiTimer = 0.55;
    say(`${state.foeName} studies the house…`);
  } else {
    say(state.mode === 'duel'
      ? `${state.turn === 'you' ? 'Player 1' : 'Player 2'} to throw. Call the shot (1-9), aim, deliver.`
      : 'Your stone. Call the shot (1-9), set weight and turn, deliver.');
  }
}

function finishEnd() {
  const result = scoreEnd(state.stones);
  state.ends.push({ team: result.team, points: result.points });
  if (result.team === 'you') state.scoreYou += result.points;
  if (result.team === 'foe') state.scoreFoe += result.points;
  const blank = !result.team;
  // Housewalk: the scoring shot stone drags the rings toward itself, for
  // good. A blank end is the only brake — hammer kept, house frozen.
  const pull = !blank && result.shot
    ? pullHouse(state.house, result.shot, result.team, state.end)
    : null;
  const sentinelHeld = sentinelHolding(state.stones) && result.team === (liveSentinel(state.stones) || {}).team;
  state.sentinel = plantSentinel(result, state.end);
  shout(blank ? 'BLANK — HOUSE HOLDS, NO SENTINEL'
    : `HOUSE WALKS ${pull.metres.toFixed(1)} m ${pull.compass} — SENTINEL STAYS!`);
  if (result.team === 'you') scoreChime(result.points);
  say(blank
    ? `Blank end. ${state.hammer === 'you' ? 'You keep' : `${state.foeName} keeps`} the hammer, and the house holds still at ${walkedMetres(state.house).toFixed(1)} m walked.`
    : `${result.team === 'you' ? 'You score' : `${state.foeName} scores`} ${result.points}, the house walks ${pull.metres.toFixed(1)} m ${pull.compass}, and ${result.shot.name} STAYS as sentinel opening next end. Score ${state.scoreYou}–${state.scoreFoe}.`);
  if (result.team === 'you') { awardFeat('first-pull'); awardFeat('sentinel-planted'); }
  if (sentinelHeld && result.team === 'you') awardFeat('sentinel-holds');
  if (fromBirthplaceMetres(state.house) >= 3) awardFeat('long-walk');
  if (walkedMetres(state.house) >= 5) awardFeat('no-way-back');
  if (result.team === 'you' && state.hammer === 'foe') awardFeat('steal');
  if (blank && state.hammer === 'you') awardFeat('blank-keep');
  if (result.team === 'you' && state.hammer === 'you' && result.points >= 2) awardFeat('hammer-two');
  if (result.team === 'you' && state.hammer === 'you' && result.points >= 3) awardFeat('hammer-three');
  if (memoryDepth(state.furrows) >= 5) awardFeat('memory-five');
  // Skip's Gambit resolution: both declarations judged on the same facts.
  if (vsAi() || state.mode === 'duel') {
    const shotCm = result.shot ? Math.round(Math.hypot(result.shot.x - state.house.x, result.shot.y - state.house.y) * 1.25) : 999;
    const base = { result, hammer: state.hammer, pullMetres: pull ? pull.metres : 0, shotCm };
    const youWonG = gambitWon(state.gambitYou, { ...base, team: 'you', rivalSentinelGone: state.sentinelTeamAtEndStart === 'foe' && !liveSentinel(state.stones) });
    const foeWonG = gambitWon(state.gambitFoe, { ...base, team: 'foe', rivalSentinelGone: state.sentinelTeamAtEndStart === 'you' && !liveSentinel(state.stones) });
    if (youWonG) {
      state.gambitStreak++; state.gambitsWon++;
      state.resurfaces = Math.min(3, state.resurfaces + 1);
      awardFeat('gambit-won');
      if (state.gambitStreak >= 3) awardFeat('gambit-streak');
      if (state.gambitYou === 'wide-pull') awardFeat('wide-pull');
      if (state.gambitYou === 'button-sniper') awardFeat('sniper');
      if (!foeWonG) awardFeat('gambit-spoiled');
      shout(`🎲 GAMBIT WON: ${gambitById(state.gambitYou).name.toUpperCase()}! +1 RESURFACE 🔥x${state.gambitStreak}`);
    } else {
      state.gambitStreak = 0;
      if (foeWonG) {
        state.resurfaces = Math.max(0, state.resurfaces - 1);
        shout(`🎲 ${state.foeShort} GAMBIT LANDS: ${gambitById(state.gambitFoe).name.toUpperCase()} — RESURFACE BURNED`);
      }
    }
  }
  recordEndStats(state.stats, state.hammer, result);
  state.hammer = nextHammer(state.hammer, result.team);
  state.phase = 'endPause';
  state.endTimer = 4.5;
  if (state.end < state.endsTotal && vsAi()) {
    say(`Sheet memory is ${memoryDepth(state.furrows)} end(s) deep, house ${walkedMetres(state.house).toFixed(1)} m walked. Press R to RESURFACE (${state.resurfaces} left) and wipe every lane — the house stays where it walked — or Enter to play on.`);
  }
}

function finishMatch() {
  const youWon = state.scoreYou > state.scoreFoe;
  const tied = state.scoreYou === state.scoreFoe;
  state.endTitle = tied ? 'DEAD LEVEL' : youWon ? 'YOU TAKE THE MATCH!' : `${state.foeName.toUpperCase()} WINS`;
  if (youWon && vsAi() && !state.beatenSkips.includes(skip().id)) {
    state.beatenSkips.push(skip().id);
  }
  if (youWon && vsAi()) {
    awardFeat('beat-skip');
    if (state.beatenSkips.length >= 8) awardFeat('beat-sixteen');
  }
  if (state.cup && youWon && state.cupStage < CUP_ROUNDS.length - 1) {
    awardFeat(state.cupStage === 0 ? 'cup-semi' : 'cup-final');
    state.cupNext = true;
    state.endTitle = `${CUP_ROUNDS[state.cupStage].name.toUpperCase()} WON!`;
  } else if (state.cup && youWon) {
    awardFeat('cup-holder');
    state.endTitle = 'FROST CUP HOLDER!';
    state.cup = false;
  } else if (state.cup && !youWon) {
    state.cup = false;
  }
  const ladder = ladderProgress(state.beatenSkips, SKIPS).filter((r) => r.beaten).length;
  state.endLine = tied
    ? 'Honours shared on the sheet. One more end would settle it — press Enter for a rematch.'
    : youWon
      ? `You walked the house ${walkedMetres(state.house).toFixed(1)} m and closed with the hammer. Hammer efficiency ${hammerEfficiency(state.stats)}, ${state.stats.steals} steal(s), ${state.stats.blanks} blank(s). Club ladder: ${ladder}/16 skips beaten. Feats ${state.feats.length}/${FEATS.length}. Gambits won ${state.gambitsWon}.${state.cupNext ? ` Enter for the ${CUP_ROUNDS[state.cupStage + 1].name}.` : ''}`
      : `${state.foeName} (${skip().style}) took the key ends and dragged the house onto pink ice. Score wide to pull it back your way — or blank to freeze it.`;
  state.screen = 'matchEnd';
}

// After a match: a won cup round advances the bracket, anything else
// rematches the same mode.
function advanceAfterMatch() {
  if (state.cup && state.cupNext) {
    state.cupStage++;
    startMatch('match', true);
    return;
  }
  startMatch(state.mode === 'duel' ? 'duel' : 'match');
}

function trialRest() {
  state.trialThrowsLeft--;
  state.leftYou = state.trialThrowsLeft;
  if (state.trialThrowsLeft > 0) {
    state.phase = 'aim';
    resetAim();
    say(`${state.trial.name}: one more stone. ${state.trial.goal}.`);
    return;
  }
  const grade = gradeTrial(state.trial, state.stones, state.furrows.length);
  const prev = state.trialStars[state.trial.id] || 0;
  if (grade.stars > prev) {
    state.trialStars[state.trial.id] = grade.stars;
    state.totalStars = Object.values(state.trialStars).reduce((a, b) => a + b, 0);
  }
  if (grade.stars > 0) awardFeat('trial-clear');
  if (grade.stars === 3) awardFeat('trial-perfect');
  shout(grade.stars ? `${'★'.repeat(grade.stars)} TRIAL ${grade.stars === 3 ? 'PERFECT' : 'CLEARED'}` : 'TRIAL MISSED');
  if (grade.stars) scoreChime(grade.stars);
  say(`${grade.verdict} Press R to retry, T for the trials board, Esc for menu.`);
  state.phase = 'trialDone';
}

// ---- per-frame update -------------------------------------------------------
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.frozen) update(dt);
  draw();
  requestAnimationFrame(frame);
}

function update(dt) {
  if (state.calloutT > 0) state.calloutT -= dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const fx of state.effects) fx.t += dt;
  state.effects = state.effects.filter((fx) => fx.t < 0.55);
  state.brush.phase = (state.brush.phase || 0) + dt * 14;
  if (state.screen !== 'play') return;
  if (state.phase === 'aim' && state.turn === 'foe' && vsAi()) {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) aiDeliver();
  }
  if (state.phase === 'endPause') {
    state.endTimer -= dt;
    if (state.endTimer <= 0) {
      if (state.end >= state.endsTotal && state.scoreYou === state.scoreFoe && vsAi()) {
        state.endsTotal++;
        state.end++;
        shout('EXTRA END — WINNER TAKES IT!');
        startEnd();
      } else if (state.end >= state.endsTotal) finishMatch();
      else { state.end++; startEnd(); }
    }
    return;
  }
  const anyMoving = state.stones.some((s) => s.moving && !s.removed);
  if (anyMoving) {
    const sweeping = (state.sweepHeld || state.mouse.down) &&
      (!vsAi() || (state.activeStone && state.activeStone.team === 'you'));
    const aiSweeping = vsAi() && state.activeStone && state.activeStone.team === 'foe';
    let sweep = null;
    if (sweeping && state.activeStone) {
      state.brush.visible = true;
      state.brush.active = true;
      state.brush.x = state.mouse.x;
      state.brush.y = state.mouse.y;
      let steer = steerFromBrush(state.activeStone, state.mouse.x, state.mouse.y);
      if (state.steerKeys.left) steer = -1;
      if (state.steerKeys.right) steer = 1;
      state.brush.steer = steer;
      sweep = { active: true, x: state.mouse.x, y: state.mouse.y, power: broom().power, steer };
      layFurrow(state.mouse.x, state.mouse.y);
      if (Math.random() < 0.12) swish();
    } else if (aiSweeping && state.activeStone) {
      const s = state.activeStone;
      const sp = stoneSpeed(s) || 1;
      state.brush.visible = true;
      state.brush.active = true;
      state.brush.x = s.x + (s.vx / sp) * 44;
      state.brush.y = s.y + (s.vy / sp) * 44;
      const aiSteer = Math.max(-0.7, Math.min(0.7, (state.house.y - s.y) / 160));
      state.brush.steer = aiSteer;
      sweep = { active: true, x: state.brush.x, y: state.brush.y, power: skip().sweep, steer: aiSteer };
      layFurrow(state.brush.x, state.brush.y);
    } else {
      state.brush.active = false;
      state.brush.visible = !!state.activeStone;
      if (state.activeStone) {
        state.brush.x = state.mouse.x;
        state.brush.y = state.mouse.y;
      }
    }
    const events = stepStones(state.stones, state.furrows, ice(), sweep, dt);
    for (const ev of events) {
      if (ev.type === 'hit') {
        clack(ev.force);
        // Impact you can feel: burst, shake and a rising hit chain, so
        // a take-out reads as an event, not a quiet nudge.
        if (ev.force > 55) {
          state.hitChain++;
          state.shake = Math.min(9, ev.force / 26);
          state.effects.push({ x: ev.b.x, y: ev.b.y, t: 0, force: ev.force });
          shout(state.hitChain >= 3 ? 'TRIPLE CLASH! 💥'
            : state.hitChain === 2 ? 'DOUBLE HIT! 💥'
            : ev.force > 190 ? 'HUGE TAKE-OUT! 💥'
            : ev.force > 120 ? 'GRANITE CLASH! 💥' : 'CLACK!');
        }
      }
      if (ev.type === 'out') say(`${ev.stone.name} slides out of play.`);
    }
    if (state.tracer && state.activeStone) {
      const sp = stoneSpeed(state.activeStone);
      state.tracer.peak = Math.max(state.tracer.peak, sp);
      state.tracer.travelled += Math.hypot(state.activeStone.x - state.tracer.lastX, state.activeStone.y - state.tracer.lastY);
      state.tracer.lastX = state.activeStone.x;
      state.tracer.lastY = state.activeStone.y;
      recordPoint(state.replay, state.activeStone, sp);
    }
    const fastest = Math.max(0, ...state.stones.map(stoneSpeed));
    setRumble(fastest);
    refreshSitting();
  } else if (state.phase === 'sliding') {
    setRumble(0);
    onStonesRest();
  }
}

// Sweeping lays the furrow: a chain of polished discs that stays all end.
function layFurrow(x, y) {
  const now = performance.now();
  if (now - state.lastFurrowAt < 55) return;
  state.lastFurrowAt = now;
  const last = state.furrows[state.furrows.length - 1];
  if (last && Math.hypot(x - last.x, y - last.y) < 16) return;
  state.furrows.push({ x, y, r: broom().width, team: state.activeStone ? state.activeStone.team : state.turn, age: 0, strength: 1 });
  if (state.activeStone && state.activeStone.team === 'you') awardFeat('lane-laid');
  if (state.furrows.length > 420) state.furrows.shift();
}

// ---- drawing ----------------------------------------------------------------
function draw() {
  ctx.clearRect(0, 0, W, H);
  if (state.shake > 0.2) {
    ctx.save();
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    drawInner();
    ctx.restore();
    return;
  }
  drawInner();
}

function drawInner() {
  if (state.screen === 'menu') return drawMenu(ctx, state);
  if (state.screen === 'trials') return drawTrials(ctx, state);
  if (state.screen === 'matchEnd') return drawMatchEnd(ctx, state);
  const aim = state.phase === 'aim' && (!vsAi() || state.turn === 'you') ? currentAim() : null;
  // Pull preview: where the house would walk if the aimed stone finishes
  // shot at its ghost stop. Aiming only — mid-slide the stone is still
  // west of the rings and the arrow would lie about the direction.
  const pullTarget = aim ? { x: aim.ghostX, y: aim.ghostY } : null;
  const view = {
    ...state,
    aim,
    pullPreview: pullTarget && state.mode !== 'lab'
      ? previewPull(state.house, pullTarget.x, pullTarget.y)
      : null,
    shotCalls: SHOT_CALLS,
    forecast: forecastEnd(state),
    controlsLine: state.phase === 'sliding'
      ? 'Hold SPACE / mouse to SWEEP — brush one side (or A/D) to BEND the stone'
      : 'Mouse aim · W/S weight · Q/E turn · Z/X granite · G gambit · 1-9 call · Click deliver',
    broomLine: `${broom().name} · ${ice().name} ice`,
    gambitLine: gambitLine(state.gambitYou, state.gambitFoe, state.foeShort, state.gambitStreak),
    gradeLine: gradeLine(state.lastGrade, state.gradeCm, state.gradeStreak),
  };
  drawSheet(ctx, view);
  drawReplay(ctx, view);
  drawHud(ctx, view);
}

// ---- input ------------------------------------------------------------------
function toGameCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toGameCoords(ev);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  if (state.screen === 'play' && state.phase === 'aim') {
    state.aimAngle = Math.atan2(p.y - SHEET.centreY, Math.max(60, p.x - SHEET.hackX));
    state.aimAngle = Math.max(-0.32, Math.min(0.32, state.aimAngle));
  }
});
canvas.addEventListener('mousedown', (ev) => {
  initAudio();
  const p = toGameCoords(ev);
  state.mouse.down = true;
  if (state.screen === 'menu') return menuClick(p);
  if (state.screen === 'trials') return trialsClick(p);
  if (state.screen === 'matchEnd') return advanceAfterMatch();
  if (state.phase === 'aim' && (!vsAi() || state.turn === 'you')) humanDeliver();
});
window.addEventListener('mouseup', () => { state.mouse.down = false; });
canvas.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  state.weight = Math.max(0.15, Math.min(1, state.weight - Math.sign(ev.deltaY) * 0.02));
}, { passive: false });

function menuClick(p) {
  uiClick();
  for (let i = 0; i < 6; i++) {
    const x = 44 + i * 204;
    if (p.x >= x && p.x <= x + 192 && p.y >= 140 && p.y <= 244) return startMode(i);
  }
  for (let i = 0; i < SKIPS.length; i++) {
    const x = 44 + (i % 4) * 306;
    const y = 318 + Math.floor(i / 4) * 64;
    if (p.x >= x && p.x <= x + 288 && p.y >= y && p.y <= y + 58) state.skipIndex = i;
  }
}
function trialsClick(p) {
  uiClick();
  for (let i = 0; i < TRIALS.length; i++) {
    const x = 44 + (i % 4) * 305;
    const y = 122 + Math.floor(i / 4) * 74;
    if (p.x >= x && p.x <= x + 290 && p.y >= y && p.y <= y + 66) return startTrial(i);
  }
}
function startMode(i) {
  state.menuIndex = i;
  if (i === 0) startMatch('match');
  else if (i === 1) { state.cup = true; state.cupStage = 0; startMatch('match', true); }
  else if (i === 2) state.screen = 'trials';
  else if (i === 3) startMatch('duel');
  else if (i === 4) startMatch('doubles');
  else startLab();
}

window.addEventListener('keydown', (ev) => {
  initAudio();
  const k = ev.key.toLowerCase();
  if (k === 'a' || k === 'arrowleft') state.steerKeys.left = true;
  if (k === 'd' || k === 'arrowright') state.steerKeys.right = true;
  if (k === ' ') {
    ev.preventDefault();
    if (state.screen === 'play' && state.phase === 'aim' && (!vsAi() || state.turn === 'you')) humanDeliver();
    else state.sweepHeld = true;
    return;
  }
  if (state.screen === 'menu') {
    if (k === 'arrowleft') state.skipIndex = (state.skipIndex + SKIPS.length - 1) % SKIPS.length;
    if (k === 'arrowright') state.skipIndex = (state.skipIndex + 1) % SKIPS.length;
    if (k === 'arrowup') state.menuIndex = (state.menuIndex + 5) % 6;
    if (k === 'arrowdown') state.menuIndex = (state.menuIndex + 1) % 6;
    if (k === 's') state.sheetIndex = (state.sheetIndex + 1) % SHEETS.length;
    if (k === 'b') state.broomIndex = (state.broomIndex + 1) % BROOMS.length;
    if (['1', '2', '3', '4', '5', '6'].includes(k)) startMode(Number(k) - 1);
    if (k === 'enter') startMode(state.menuIndex);
    return;
  }
  if (state.screen === 'trials') {
    if (k === 'escape') state.screen = 'menu';
    if (k === 'arrowright') state.trialIndex = (state.trialIndex + 1) % TRIALS.length;
    if (k === 'arrowleft') state.trialIndex = (state.trialIndex + TRIALS.length - 1) % TRIALS.length;
    if (k === 'arrowdown') state.trialIndex = (state.trialIndex + 4) % TRIALS.length;
    if (k === 'arrowup') state.trialIndex = (state.trialIndex + TRIALS.length - 4) % TRIALS.length;
    if (k === 'enter') startTrial(state.trialIndex);
    return;
  }
  if (state.screen === 'matchEnd') {
    if (k === 'enter') advanceAfterMatch();
    if (k === 'escape') state.screen = 'menu';
    return;
  }
  // Play screen.
  if (k === 'escape') { state.screen = 'menu'; return; }
  if (state.phase === 'endPause' && k === 'r' && state.resurfaces > 0 && vsAi()) {
    state.furrows = resurfaceSheet();
    state.resurfaces--;
    awardFeat('resurface');
    shout('RESURFACED — HOUSE STAYS WALKED!');
    say(`Fresh pebble. Every lane is gone (${state.resurfaces} resurface(s) left), but the house stays ${walkedMetres(state.house).toFixed(1)} m walked. It never walks back.`);
    state.endTimer = Math.min(state.endTimer, 1.6);
    return;
  }
  if (state.phase === 'endPause' && k === 'enter') { state.endTimer = 0.01; return; }
  if (k === 'w' || k === 'arrowup') state.weight = Math.min(1, state.weight + 0.02);
  if (k === 's' || k === 'arrowdown') state.weight = Math.max(0.15, state.weight - 0.02);
  if (k === 'a' || k === 'arrowleft') state.aimAngle = Math.max(-0.32, state.aimAngle - 0.008);
  if (k === 'd' || k === 'arrowright') state.aimAngle = Math.min(0.32, state.aimAngle + 0.008);
  if ((k === 'z' || k === 'x') && state.phase === 'aim' && state.rackYou.length > 1) {
    if (k === 'z') state.rackYou.push(state.rackYou.shift());
    else state.rackYou.unshift(state.rackYou.pop());
    refreshSitting();
    say(`Granite picked: ${state.rackYou[0]} (${traitOf(state.rackYou[0]).label}). Z/X cycles the rack.`);
  }
  if (k === 'g' && state.phase === 'aim') {
    const i = GAMBITS.findIndex((g) => g.id === state.gambitYou);
    state.gambitYou = GAMBITS[(i + 1) % GAMBITS.length].id;
    say(`Gambit declared: ${gambitById(state.gambitYou).name} — ${gambitById(state.gambitYou).promise}. Win it: +1 resurface. ${state.foeShort} declares ${gambitById(state.gambitFoe).name}.`);
  }
  if (k === 'v') { state.replayOn = !state.replayOn; say(state.replayOn ? 'Replay: last stone ghost line + speed graph. V hides it.' : 'Replay hidden.'); }
  if (k === 'q') state.spin = -1;
  if (k === 'e') state.spin = 1;
  const called = SHOT_CALLS.find((c) => c.key === k);
  if (called && state.phase === 'aim') {
    state.callId = called.id;
    state.weight = called.weight;
    const t = targetForCall();
    state.aimAngle = Math.atan2(t.y - SHEET.centreY, t.x - SHEET.hackX);
    say(`${called.name}: ${called.blurb}. Weight set — adjust with W/S, deliver with click.`);
  }
  if (state.mode === 'lab' && k === 'c') { state.stones = []; state.furrows = []; state.leftYou = 8; }
  if (state.mode === 'lab' && k === 'f') state.furrows = [];
  if (state.mode === 'trial' && k === 'r') startTrial(state.trialIndex);
  if (state.mode === 'trial' && k === 't') state.screen = 'trials';
});
window.addEventListener('keyup', (ev) => {
  if (ev.key === ' ') state.sweepHeld = false;
  const k = ev.key.toLowerCase();
  if (k === 'a' || k === 'arrowleft') state.steerKeys.left = false;
  if (k === 'd' || k === 'arrowright') state.steerKeys.right = false;
});

// Screenshot setups for the entry dossier (?shot=cover etc.).
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName && SHOT_SETUPS[shotName]) {
  SHOT_SETUPS[shotName](state);
  state.foeName = state.foeName || 'Lena Lynx';
  if (shotName === 'cover' || shotName === 'steal') {
    state.foeName = 'Lena Lynx';
    state.foeShort = 'LYNX';
    state.modeLabel = 'vs LENA LYNX';
    state.foeId = 'lynx';
    state.sheetName = 'Pinefall';
    state.sheetIndex = 3;
    state.broomIndex = 4;
  }
}

requestAnimationFrame(frame);
