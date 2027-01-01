// Stone physics on a top-down sheet. Units are pixels and seconds.
// A stone decelerates from pebble friction, bends sideways from its turn
// (curl grows as it slows, the way real granite behaves), and collides with
// other stones as equal-mass discs. Glide furrows — the polished lanes a
// sweep lays down — locally cut friction and straighten the curl, and they
// persist for the whole end, so an early sweep changes later shots.
// houseX/houseY are the CURRENT button: the house walks (house-walk.js)
// and main.js keeps these in step, so scoring, AI and rendering all read
// the house where it now stands. originX/originY is its birthplace and
// centreY the fixed delivery line from the hack, which never moves.
export const SHEET = {
  left: 36, right: 948, top: 118, bottom: 668,
  houseX: 790, houseY: 393, houseR: 146,
  originX: 790, originY: 393, centreY: 393,
  hackX: 96, hogX: 330, teeX: 790, backX: 936,
  stoneR: 23,
};

const BASE_FRICTION = 82; // px/s^2 on honest ice: draw weight rests in the house
const CURL_ACCEL = 13; // px/s^2 of sideways bend at full turn, slow stone
const STEER_ACCEL = 42; // px/s^2 of brush-steered bend at full grip (brush-steer.js)

export function makeStone(team, name, x, y) {
  return {
    team, name, x, y, vx: 0, vy: 0, spin: 1, moving: false,
    delivered: false, removed: false, trail: [], angle: 0,
  };
}

export function stoneSpeed(s) {
  return Math.hypot(s.vx, s.vy);
}

// How strongly point (x,y) sits inside remembered ice: 0 open pebble,
// 1 a fresh lane, up to 1.25 where gold and pink lanes braid across each
// other — the double-polished knot is the fastest ice on the sheet.
// Faded ghost lanes from earlier ends count for less (their strength).
export function furrowAt(furrows, x, y) {
  let gold = 0;
  let pink = 0;
  for (const f of furrows) {
    const d = Math.hypot(x - f.x, y - f.y);
    if (d >= f.r) continue;
    const here = (1 - d / f.r) * (f.strength ?? 1);
    if (f.team === 'foe') pink = Math.max(pink, here);
    else gold = Math.max(gold, here);
  }
  return Math.min(1.25, Math.max(gold, pink) + 0.45 * Math.min(gold, pink));
}

// Advance every moving stone by dt. sweep = {active, x, y, power} or null.
// Returns events: {type:'hit', a, b, force} and {type:'out', stone}.
export function stepStones(stones, furrows, ice, sweep, dt) {
  const events = [];
  const sub = 4;
  const h = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (const s of stones) {
      if (!s.moving || s.removed) continue;
      const speed = stoneSpeed(s);
      if (speed < 2.5) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
      const lane = furrowAt(furrows, s.x, s.y);
      // The granite itself: rack traits (data-skips.js) scale friction
      // and curl per stone, so which stone you throw changes the shot.
      const trait = s.trait || { friction: 1, curl: 1 };
      let friction = BASE_FRICTION * ice.speed * trait.friction * (1 - 0.52 * lane * ice.pebble);
      let curlScale = ice.curl * trait.curl * (1 - 0.62 * lane);
      // Sweeping just ahead of the stone polishes the pebble: less friction,
      // straighter line, and it lays the furrow the next stones will read.
      // WHERE the brush works steers it (brush-steer.js): brushing one
      // side of the line bends the stone toward that side, strongest as
      // it slows — the late bend that sneaks around a guard.
      let steerBend = 0;
      if (sweep && sweep.active) {
        const aheadX = s.x + (s.vx / speed) * 34;
        const aheadY = s.y + (s.vy / speed) * 34;
        const brushDist = Math.hypot(sweep.x - aheadX, sweep.y - aheadY);
        if (brushDist < 74) {
          const grip = (1 - brushDist / 74) * sweep.power;
          friction *= 1 - 0.55 * grip;
          curlScale *= 1 - 0.7 * grip;
          s.swept = Math.min(1, (s.swept || 0) + grip * h * 2.2);
          const lateBend = Math.max(0.25, 1 - speed / 380);
          steerBend = (sweep.steer || 0) * grip * STEER_ACCEL * lateBend;
          s.steerNow = sweep.steer || 0;
          s.steerWork = (s.steerWork || 0) + Math.abs(steerBend) * h;
        }
      }
      // Curl: perpendicular to travel, stronger as the stone slows.
      const slowFactor = Math.max(0, 1 - speed / 340);
      const bend = CURL_ACCEL * curlScale * s.spin * (0.25 + 0.95 * slowFactor);
      const px = -s.vy / speed;
      const py = s.vx / speed;
      s.vx += px * (bend + steerBend) * h;
      s.vy += py * (bend + steerBend) * h;
      // Friction opposes travel and never reverses the stone.
      const drop = friction * h;
      const ns = Math.max(0, stoneSpeed(s) - drop);
      const cur = stoneSpeed(s) || 1;
      s.vx = (s.vx / cur) * ns;
      s.vy = (s.vy / cur) * ns;
      s.x += s.vx * h;
      s.y += s.vy * h;
      s.angle += s.spin * h * 1.4;
      if (k === 0) {
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 90) s.trail.shift();
      }
      // Side boards and the back line end a stone's end.
      if (s.y < SHEET.top + SHEET.stoneR || s.y > SHEET.bottom - SHEET.stoneR ||
          s.x > SHEET.backX + SHEET.stoneR || s.x < SHEET.left) {
        if (stoneSpeed(s) > 0 && !s.countedOut) {
          s.countedOut = true;
          events.push({ type: 'out', stone: s });
        }
        s.removed = true;
        s.moving = false;
        s.vx = 0; s.vy = 0;
      }
    }
    // Equal-mass disc collisions with a little energy loss.
    for (let i = 0; i < stones.length; i++) {
      for (let j = i + 1; j < stones.length; j++) {
        const a = stones[i];
        const b = stones[j];
        if (a.removed || b.removed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const min = SHEET.stoneR * 2;
        if (dist === 0 || dist >= min) continue;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = (min - dist) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap;
        b.x += nx * overlap; b.y += ny * overlap;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        const impulse = rel * 0.94;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.moving = stoneSpeed(a) > 2.5;
        b.moving = stoneSpeed(b) > 2.5;
        b.spin = a.spin * 0.55;
        events.push({ type: 'hit', a, b, force: rel });
      }
    }
  }
  return events;
}

// Predicted resting point for the aim ghost: simulate a lone stone with the
// same friction and curl (no collisions), reading the furrows already laid.
export function predictStop(x, y, angle, weight, spin, furrows, ice, trait) {
  const granite = trait || { friction: 1, curl: 1 };
  const speed = 170 + weight * 330;
  let vx = Math.cos(angle) * speed;
  let vy = Math.sin(angle) * speed;
  let px = x;
  let py = y;
  const path = [{ x: px, y: py }];
  for (let t = 0; t < 900; t++) {
    const sp = Math.hypot(vx, vy);
    if (sp < 3) break;
    const lane = furrowAt(furrows, px, py);
    const friction = BASE_FRICTION * ice.speed * granite.friction * (1 - 0.52 * lane * ice.pebble);
    const slowFactor = Math.max(0, 1 - sp / 340);
    const bend = CURL_ACCEL * ice.curl * granite.curl * (1 - 0.62 * lane) * spin * (0.25 + 0.95 * slowFactor);
    vx += (-vy / sp) * bend * 0.016;
    vy += (vx / sp) * bend * 0.016;
    const ns = Math.max(0, Math.hypot(vx, vy) - friction * 0.016);
    const cur = Math.hypot(vx, vy) || 1;
    vx = (vx / cur) * ns;
    vy = (vy / cur) * ns;
    px += vx * 0.016;
    py += vy * 0.016;
    if (t % 14 === 0) path.push({ x: px, y: py });
    if (px > SHEET.backX || py < SHEET.top || py > SHEET.bottom) break;
  }
  return { x: px, y: py, path };
}

// Distance from the button; Infinity for stones out of the house.
export function distToButton(s) {
  return Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY);
}

export function inHouse(s) {
  return !s.removed && distToButton(s) <= SHEET.houseR + SHEET.stoneR;
}
