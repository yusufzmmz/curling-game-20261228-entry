// Drawing the sheet from above: pebbled ice, the walked house with its
// ghost birthplace and numbered trail, glide furrows, brush trails, stones
// with handles, the aim ghost, the pull preview and the sweeper's brush.
// Everything is canvas shapes — no images, so the game loads offline.
import { SHEET } from './physics.js';
import { drawSweeper, drawSkipPortrait } from './render-animals.js';
import { braidKnots } from './sheet-memory.js';
import { fromBirthplaceMetres } from './house-walk.js';
import { steerLabel, drawBendArrow } from './brush-steer.js';

export const TEAM_STYLE = {
  you: { main: '#ffd23f', dark: '#b8860b', label: 'YOU' },
  foe: { main: '#ef476f', dark: '#a4133c', label: 'RIVAL' },
};

// Deterministic pebble speckle so every frame (and screenshot) matches.
function pebbleDots(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 520; i++) {
    const x = SHEET.left + rand() * (SHEET.right - SHEET.left);
    const y = SHEET.top + rand() * (SHEET.bottom - SHEET.top);
    ctx.beginPath();
    ctx.arc(x, y, 1.1 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSheet(ctx, state) {
  // Rink surround and boards.
  ctx.fillStyle = '#0d2137';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#123a5c';
  roundRect(ctx, 18, 100, 954, 590, 18);
  ctx.fill();
  // Ice with a cold gradient, brighter toward the house.
  const ice = ctx.createLinearGradient(SHEET.left, 0, SHEET.right, 0);
  ice.addColorStop(0, '#cfe8f5');
  ice.addColorStop(0.55, '#e8f6fc');
  ice.addColorStop(1, '#ffffff');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
  ctx.fill();
  pebbleDots(ctx);
  drawRinkDressing(ctx, state);
  drawBoards(ctx, state);
  drawLines(ctx);
  drawGhostHouse(ctx, state);
  drawHouse(ctx);
  drawFurrows(ctx, state.furrows);
  drawHouseTrail(ctx, state);
  if (state.pullPreview && state.pullPreview.metres > 0.05) drawPullPreview(ctx, state);
  drawTrails(ctx, state.stones);
  if (state.aim && state.phase === 'aim') drawAim(ctx, state);
  if (state.phase === 'sliding' && state.activeStone) drawSlideLine(ctx, state);
  if (state.phase === 'sliding' && state.activeStone && state.brush && state.brush.active) {
    drawBendArrow(ctx, state.activeStone, state.brush.steer || 0);
  }
  for (const stone of state.stones) if (!stone.removed) drawStone(ctx, stone, state);
  drawImpacts(ctx, state.effects || []);
  drawSkipAtHouse(ctx, state);
  if (state.brush && state.brush.visible) drawBrush(ctx, state.brush);
  drawSheetLabels(ctx, state);
  drawStoneRack(ctx, state);
}

function drawLines(ctx) {
  ctx.strokeStyle = 'rgba(30,90,140,0.55)';
  ctx.lineWidth = 3;
  // Hog line, tee line, back line, centre line.
  line(ctx, SHEET.hogX, SHEET.top + 8, SHEET.hogX, SHEET.bottom - 8);
  ctx.strokeStyle = 'rgba(200,40,60,0.5)';
  line(ctx, SHEET.teeX, SHEET.top + 8, SHEET.teeX, SHEET.bottom - 8);
  line(ctx, SHEET.backX, SHEET.top + 8, SHEET.backX, SHEET.bottom - 8);
  ctx.strokeStyle = 'rgba(30,90,140,0.3)';
  ctx.setLineDash([10, 9]);
  line(ctx, SHEET.left + 10, SHEET.centreY, SHEET.right - 10, SHEET.centreY);
  ctx.setLineDash([]);
  // Hack footholds, on the fixed delivery line the house walked away from.
  ctx.fillStyle = '#33526e';
  roundRect(ctx, SHEET.hackX - 26, SHEET.centreY - 34, 16, 68, 6);
  ctx.fill();
}

function drawHouse(ctx) {
  const rings = [
    [SHEET.houseR, '#2a7fbf'],
    [SHEET.houseR * 0.72, '#ffffff'],
    [SHEET.houseR * 0.46, '#e63946'],
    [SHEET.houseR * 0.2, '#ffffff'],
  ];
  for (const [r, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(SHEET.houseX, SHEET.houseY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,60,100,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(SHEET.houseX, SHEET.houseY, SHEET.houseR, 0, Math.PI * 2);
  ctx.stroke();
  // The button.
  ctx.fillStyle = '#123a5c';
  ctx.beginPath();
  ctx.arc(SHEET.houseX, SHEET.houseY, 7, 0, Math.PI * 2);
  ctx.fill();
}

// The house's birthplace, left behind as dashed ghost rings once it has
// walked away: before and after in one frame, readable at thumbnail size.
function drawGhostHouse(ctx, state) {
  const house = state.house;
  if (!house || fromBirthplaceMetres(house) < 0.4) return;
  ctx.strokeStyle = 'rgba(18,58,92,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  for (const r of [SHEET.houseR, SHEET.houseR * 0.46]) {
    ctx.beginPath();
    ctx.arc(SHEET.originX, SHEET.originY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(SHEET.originX, SHEET.originY, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(18,58,92,0.85)';
  ctx.fillText('HOUSE BORN HERE', SHEET.originX - 196, SHEET.originY - SHEET.houseR - 14);
}

// The walk itself: a numbered trail of stops, gold where you pulled the
// house, pink where the rival did, and a pill with the metres walked.
function drawHouseTrail(ctx, state) {
  const house = state.house;
  if (!house || house.trail.length < 2) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < house.trail.length; i++) {
    const a = house.trail[i - 1];
    const b = house.trail[i];
    ctx.strokeStyle = b.team === 'foe' ? 'rgba(164,19,60,0.9)' : 'rgba(150,100,0,0.95)';
    ctx.lineWidth = 8;
    ctx.setLineDash([2, 14]);
    line(ctx, a.x, a.y, b.x, b.y);
    ctx.setLineDash([]);
    if (i === house.trail.length - 1) {
      ctx.fillStyle = b.team === 'foe' ? '#ef476f' : '#ffd23f';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillStyle = '#123a5c';
      ctx.textAlign = 'center';
      ctx.fillText(String(i), b.x, b.y + 5);
      ctx.textAlign = 'left';
    }
  }
}

// Where the house goes next if this stone finishes shot: an arrow off the
// button with the metres and compass of the pull, priced before delivery.
function drawPullPreview(ctx, state) {
  const pull = state.pullPreview;
  const x2 = SHEET.houseX + pull.dx * 1.9;
  const y2 = SHEET.houseY + pull.dy * 1.9;
  const ang = Math.atan2(y2 - SHEET.houseY, x2 - SHEET.houseX);
  ctx.strokeStyle = '#b8860b';
  ctx.fillStyle = '#b8860b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  line(ctx, SHEET.houseX, SHEET.houseY, x2, y2);
  ctx.beginPath();
  ctx.moveTo(x2 + Math.cos(ang) * 22, y2 + Math.sin(ang) * 22);
  ctx.lineTo(x2 + Math.cos(ang + 2.55) * 20, y2 + Math.sin(ang + 2.55) * 20);
  ctx.lineTo(x2 + Math.cos(ang - 2.55) * 20, y2 + Math.sin(ang - 2.55) * 20);
  ctx.closePath();
  ctx.fill();
  const compassWord = { E: 'EAST', SE: 'SOUTH-EAST', S: 'SOUTH', SW: 'SOUTH-WEST', W: 'WEST', NW: 'NORTH-WEST', N: 'NORTH', NE: 'NORTH-EAST' }[pull.compass] || pull.compass;
  const text = `SCORE → PULLS ${pull.metres.toFixed(1)} m ${compassWord}`;
  ctx.font = '900 16px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  const px = Math.max(64, Math.min(936 - w, x2 - w / 2));
  const py = Math.max(140, Math.min(600, y2 + 26));
  ctx.fillStyle = 'rgba(255,210,63,0.95)';
  roundRect(ctx, px, py, w, 38, 11);
  ctx.fill();
  ctx.fillStyle = '#3a2400';
  ctx.fillText(text, px + 14, py + 26);
}

// Glide furrows: polished lanes left by sweeping. Drawn as one connected
// glowing ribbon per team with chevrons showing the run of the lane, so a
// screenshot at thumbnail size shows the sheet remembering every sweep —
// your gold lane and the rival's pink one, both still in play all end.
function drawFurrows(ctx, furrows) {
  // Oldest ghosts first, fresh lanes on top: the sheet's memory in layers.
  const ages = [...new Set(furrows.map((f) => f.age || 0))].sort((a, b) => b - a);
  for (const age of ages) {
  for (const team of ['foe', 'you']) {
    const lane = furrows.filter((f) => (f.team || 'you') === team && (f.age || 0) === age);
    if (lane.length < 2) continue;
    const fade = Math.max(0.22, 1 - age * 0.24);
    const glow = team === 'you' ? 'rgba(64,196,255,' : 'rgba(255,110,160,';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (age > 0) ctx.setLineDash([26, 14]);
    for (const [width, alpha] of [[52, 0.13], [34, 0.22], [18, 0.3]]) {
      ctx.strokeStyle = `${glow}${alpha * fade})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(lane[0].x, lane[0].y);
      for (const f of lane) ctx.lineTo(f.x, f.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Bright polished core (ghost lanes keep only a whisper of it).
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * fade})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lane[0].x, lane[0].y);
    for (const f of lane) ctx.lineTo(f.x, f.y);
    ctx.stroke();
    // Chevrons along the lane: the direction later stones will run.
    ctx.strokeStyle = team === 'you' ? 'rgba(3,90,140,0.85)' : 'rgba(150,20,70,0.85)';
    ctx.lineWidth = 5;
    for (let i = 2; i < lane.length - 1; i += 2) {
      const a = lane[i - 1]; const b = lane[i + 1];
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const cx = lane[i].x; const cy = lane[i].y;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang - 0.7) * 15, cy - Math.sin(ang - 0.7) * 15);
      ctx.lineTo(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10);
      ctx.lineTo(cx - Math.cos(ang + 0.7) * 15, cy - Math.sin(ang + 0.7) * 15);
      ctx.stroke();
    }
  }
  }
  // Braid knots where gold crosses pink: fastest ice, marked with a star.
  for (const knot of braidKnots(furrows)) {
    ctx.fillStyle = '#fff3b0';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 8 : 17;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = knot.x + Math.cos(a) * r;
      const py = knot.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

}


// Rink character: pine silhouettes and lanterns beyond the boards, a
// scarf-wearing crowd along the top rail. The club feels lived-in.
function drawRinkDressing(ctx, state) {
  // Pines behind the far board.
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 70;
    const h = 34 + ((i * 37) % 26);
    ctx.fillStyle = i % 2 ? '#0e3a2e' : '#124734';
    ctx.beginPath();
    ctx.moveTo(x, 104);
    ctx.lineTo(x + 16, 104 - h);
    ctx.lineTo(x + 32, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(x + 11, 104 - h + 12);
    ctx.lineTo(x + 16, 104 - h);
    ctx.lineTo(x + 21, 104 - h + 12);
    ctx.closePath();
    ctx.fill();
  }
}

// The rival skip stands in the house holding the broom as the target —
// real curling theatre, and a face at the far end of every shot.
function drawSkipAtHouse(ctx, state) {
  if (!state.foeId) return;
  const x = Math.min(896, SHEET.houseX + 122);
  const y = Math.max(176, SHEET.houseY - 166);
  drawSkipPortrait(ctx, state.foeId, x - 6, y - 18, 24, '#b388ff');
  // Broom planted as the aiming target.
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  line(ctx, x - 34, y + 6, x - 58, y + 44);
  ctx.fillStyle = '#ef476f';
  roundRect(ctx, x - 76, y + 42, 38, 12, 5);
  ctx.fill();
}

// Boards around the sheet carry the club banners — rink character, and the
// sheet name the player chose, readable in every screenshot.
function drawBoards(ctx, state) {
  ctx.font = '900 17px system-ui, sans-serif';
  const banners = [
    ['FROSTOTTER CURLING CLUB', 60],
    [`${(state.sheetName || 'Millpond').toUpperCase()} SHEET`, 740],
  ];
  for (const [text, x] of banners) {
    ctx.fillStyle = 'rgba(255,210,63,0.92)';
    ctx.fillText(text, x, SHEET.top - 8);
  }
  ctx.fillStyle = 'rgba(174,230,255,0.9)';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText('SENTINEL STAYS · BRUSH BENDS THE STONE', 540, SHEET.bottom + 17);
}

// While a stone slides: dotted line of travel to the called target, so the
// screenshot shows the shot being played, not just stones at rest.
function drawSlideLine(ctx, state) {
  const s = state.activeStone;
  const target = state.shotStone && !state.shotStone.removed
    ? state.shotStone : { x: SHEET.houseX, y: SHEET.houseY };
  ctx.strokeStyle = 'rgba(180,95,0,0.8)';
  ctx.lineWidth = 4;
  ctx.setLineDash([3, 12]);
  ctx.lineCap = 'round';
  line(ctx, s.x, s.y, target.x, target.y);
  ctx.setLineDash([]);
  // Weight and turn readout riding with the stone: feel, quantified.
  const speed = Math.hypot(s.vx, s.vy);
  const gx = Math.min(560, Math.max(64, s.x - 196));
  const gy = Math.max(196, s.y - 104);
  ctx.font = '900 15px system-ui, sans-serif';
  const wText = `WEIGHT ${Math.round(speed / 5)} · ${s.spin > 0 ? 'IN-TURN' : 'OUT-TURN'}`;
  const chipW = Math.max(184, ctx.measureText(wText).width + 24);
  ctx.fillStyle = 'rgba(8,28,48,0.88)';
  roundRect(ctx, gx, gy, chipW, 50, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(wText, gx + 12, gy + 21);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, gx + 12, gy + 30, chipW - 24, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  roundRect(ctx, gx + 12, gy + 30, Math.min(chipW - 24, speed / 3), 10, 5);
  ctx.fill();
}

function drawTrails(ctx, stones) {
  for (const s of stones) {
    if (s.trail.length < 2 || s.removed) continue;
    ctx.strokeStyle = s.team === 'you' ? 'rgba(150,100,0,0.65)' : 'rgba(164,19,60,0.6)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.trail[0].x, s.trail[0].y);
    for (const p of s.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
}

function drawAim(ctx, state) {
  const aim = state.aim;
  ctx.strokeStyle = 'rgba(13,60,100,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 10]);
  ctx.beginPath();
  const path = aim.ghostPath || [];
  if (path.length) {
    ctx.moveTo(path[0].x, path[0].y);
    for (const p of path) ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  // Ghost resting stone: where this weight and turn should finish.
  ctx.strokeStyle = '#0d3c64';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(aim.ghostX, aim.ghostY, SHEET.stoneR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '900 15px system-ui, sans-serif';
  const label = `${aim.callName} · weight ${Math.round(aim.weight * 100)} · ${aim.spin > 0 ? 'in-turn' : 'out-turn'} · rests ${aim.restZone || 'HOUSE'}`;
  const lw = ctx.measureText(label).width + 24;
  const lx = Math.max(64, Math.min(360, aim.ghostX - lw - 46));
  const ly = Math.max(196, Math.min(300, aim.ghostY - 150));
  ctx.fillStyle = 'rgba(8,28,48,0.9)';
  roundRect(ctx, lx, ly, lw, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, lx + 12, ly + 22);
  // Target marker for the called shot.
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(aim.targetX, aim.targetY, 22, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, aim.targetX - 30, aim.targetY, aim.targetX + 30, aim.targetY);
  line(ctx, aim.targetX, aim.targetY - 30, aim.targetX, aim.targetY + 30);
}

export function drawStone(ctx, s, state) {
  const style = TEAM_STYLE[s.team];
  // Motion ghosts behind a sliding stone: speed you can see in a still.
  if (s.moving) {
    const sp = Math.hypot(s.vx, s.vy) || 1;
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(90,130,160,${0.3 - i * 0.08})`;
      ctx.beginPath();
      ctx.arc(s.x - (s.vx / sp) * i * 22, s.y - (s.vy / sp) * i * 22, SHEET.stoneR - i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Shadow, granite body, running band, coloured handle that shows the turn.
  ctx.fillStyle = 'rgba(10,40,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(s.x + 3, s.y + 5, SHEET.stoneR, SHEET.stoneR * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(s.x - 5, s.y - 6, 3, s.x, s.y, SHEET.stoneR);
  body.addColorStop(0, '#f4f7f9');
  body.addColorStop(0.7, '#b9c6cf');
  body.addColorStop(1, '#7d8f9c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(s.x, s.y, SHEET.stoneR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#546e7f';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Granite speckle so the stone reads as rock, not a button.
  ctx.fillStyle = 'rgba(70,90,105,0.5)';
  for (const [dx, dy] of [[-11, -6], [9, -11], [13, 6], [-8, 11], [2, -14], [-14, 3]]) {
    ctx.beginPath();
    ctx.arc(s.x + dx, s.y + dy, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = style.main;
  ctx.beginPath();
  ctx.arc(s.x, s.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = style.dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = style.dark;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.x - Math.cos(s.angle) * 10, s.y - Math.sin(s.angle) * 10);
  ctx.lineTo(s.x + Math.cos(s.angle) * 10, s.y + Math.sin(s.angle) * 10);
  ctx.stroke();
  if (s.sentinel) {
    // The sentinel: last end's scoring stone, still standing. Double
    // ring and a banner so the head start reads at thumbnail size.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, SHEET.stoneR + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = style.main;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(s.x, s.y, SHEET.stoneR + 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '900 14px system-ui, sans-serif';
    const label = '★ SENTINEL';
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(8,28,48,0.9)';
    roundRect(ctx, s.x - w / 2, s.y - 74, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe082';
    ctx.textAlign = 'center';
    ctx.fillText(label, s.x, s.y - 56);
    ctx.textAlign = 'left';
  }
  if (state && state.shotStone === s && !s.sentinel) {
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(s.x, s.y, SHEET.stoneR + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#7a4d00';
    ctx.fillText('SHOT', s.x - 18, s.y - 28);
  }
}

// Impact bursts: star shards and a shock ring where granite met granite.
function drawImpacts(ctx, effects) {
  for (const fx of effects) {
    const k = fx.t / 0.55;
    const r = 16 + k * (46 + fx.force / 6);
    ctx.save();
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 4 - k * 2.4;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe082';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + fx.force;
      const d = r * (0.7 + (i % 3) * 0.22);
      ctx.beginPath();
      ctx.arc(fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, 3.4 - k * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillStyle = '#ff8f00';
    ctx.textAlign = 'center';
    ctx.fillText('💥', fx.x, fx.y - r - 6);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

// The front end at work: two otter sweepers flanking the brush head, spray
// where it bites the pebble, and the call that says what sweeping does.
function drawBrush(ctx, brush) {
  const phase = brush.phase || 0;
  if (brush.active) {
    drawSweeper(ctx, brush.x - 26, brush.y - 58, 0.5, '#ffd23f', phase);
    drawSweeper(ctx, brush.x - 30, brush.y + 62, -0.45, '#ffd23f', phase + 2.4);
    // Ice spray kicked up ahead of the brush.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    let seed = 424242;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(brush.x + 14 + rand() * 54, brush.y - 26 + rand() * 52, 1.4 + rand() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(brush.x, brush.y);
  ctx.rotate(brush.angle || 0);
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  line(ctx, -6, -52, 0, -8);
  ctx.fillStyle = brush.active ? '#ffb703' : '#90a4ae';
  roundRect(ctx, -34, -10, 68, 19, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.4;
  for (let i = -28; i <= 28; i += 8) line(ctx, i, 9, i + (brush.active ? 8 : 2), 23);
  ctx.restore();
  if (brush.active) {
    ctx.font = '900 22px system-ui, sans-serif';
    const text = steerLabel(brush.steer || 0);
    const w = ctx.measureText(text).width + 26;
    const x = Math.max(64, Math.min(380, brush.x - 250));
    const y = Math.min(584, brush.y + 104);
    ctx.fillStyle = 'rgba(255,183,3,0.94)';
    roundRect(ctx, x, y - 28, w, 40, 12);
    ctx.fill();
    ctx.fillStyle = '#3a2400';
    ctx.fillText(text, x + 13, y);
  }
}

function drawSheetLabels(ctx, state) {
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(13,60,100,0.8)';
  ctx.fillText('HACK', SHEET.hackX - 24, SHEET.centreY + 66);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// The end plan, read off live state: guard standing, who sits shot, and

// The stone rack at the hack: your remaining granite in throwing order,
// next stone ringed with its trait. Z/X reorders before delivery.
function drawStoneRack(ctx, state) {
  const rack = state.rackYou || [];
  if (!rack.length) return;
  ctx.fillStyle = 'rgba(8,28,48,0.9)';
  roundRect(ctx, 52, 600, 392, 56, 12);
  ctx.fill();
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffe082';
  ctx.fillText('YOUR RACK — Z/X PICK GRANITE', 66, 622);
  rack.slice(0, 8).forEach((name, i) => {
    const cx = 80 + i * 38;
    ctx.beginPath();
    ctx.arc(cx, 640, 13, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#ffd23f' : 'rgba(255,210,63,0.45)';
    ctx.fill();
    ctx.strokeStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = i === 0 ? 3 : 1.4;
    ctx.stroke();
    ctx.fillStyle = '#231a00';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.slice(0, 2).toUpperCase(), cx, 644);
    ctx.textAlign = 'left';
  });
  if (state.nextStoneLabel) {
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.nextStoneLabel, 66 + Math.min(rack.length, 8) * 38, 645);
  }
}

// The rival skip's declared intention, so the AI reads as a decision-maker
