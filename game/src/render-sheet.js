// Drawing the sheet from above: pebbled ice, painted house, glide furrows,
// brush trails, stones with handles, the aim ghost and the sweeper's brush.
// Everything is canvas shapes — no images, so the game loads offline.
import { SHEET } from './physics.js';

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
  drawLines(ctx);
  drawHouse(ctx);
  drawFurrows(ctx, state.furrows);
  drawTrails(ctx, state.stones);
  if (state.aim && state.phase === 'aim') drawAim(ctx, state);
  for (const stone of state.stones) if (!stone.removed) drawStone(ctx, stone, state);
  if (state.brush && state.brush.visible) drawBrush(ctx, state.brush);
  drawSheetLabels(ctx, state);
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
  line(ctx, SHEET.left + 10, SHEET.houseY, SHEET.right - 10, SHEET.houseY);
  ctx.setLineDash([]);
  // Hack footholds.
  ctx.fillStyle = '#33526e';
  roundRect(ctx, SHEET.hackX - 26, SHEET.houseY - 34, 16, 68, 6);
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

// Glide furrows: polished lanes left by sweeping. Drawn as soft glowing
// ribbons so a screenshot shows the sheet remembering every sweep.
function drawFurrows(ctx, furrows) {
  for (const f of furrows) {
    const grad = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
    grad.addColorStop(0, 'rgba(64,196,255,0.42)');
    grad.addColorStop(1, 'rgba(64,196,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (furrows.length >= 6) {
    const mid = furrows[Math.floor(furrows.length / 2)];
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = '#0b5f86';
    ctx.fillText('GLIDE FURROW — swept lane stays all end', 150, 560);
  }
}

function drawTrails(ctx, stones) {
  for (const s of stones) {
    if (s.trail.length < 2 || s.removed) continue;
    ctx.strokeStyle = s.team === 'you' ? 'rgba(184,134,11,0.45)' : 'rgba(164,19,60,0.4)';
    ctx.lineWidth = 5;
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
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = '#0d3c64';
  const label = `${aim.callName} · weight ${Math.round(aim.weight * 100)} · ${aim.spin > 0 ? 'in-turn ↷' : 'out-turn ↶'}`;
  ctx.fillText(label, Math.min(700, aim.ghostX - 90), Math.max(140, aim.ghostY - 34));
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
  ctx.fillStyle = style.main;
  ctx.beginPath();
  ctx.arc(s.x, s.y, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = style.dark;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.x - Math.cos(s.angle) * 8, s.y - Math.sin(s.angle) * 8);
  ctx.lineTo(s.x + Math.cos(s.angle) * 8, s.y + Math.sin(s.angle) * 8);
  ctx.stroke();
  if (state && state.shotStone === s) {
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

// The sweeper: two boots, a brush head, and spray where it bites the pebble.
function drawBrush(ctx, brush) {
  ctx.save();
  ctx.translate(brush.x, brush.y);
  ctx.rotate(brush.angle || 0);
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  line(ctx, -6, -52, 0, -8);
  ctx.fillStyle = brush.active ? '#ffb703' : '#90a4ae';
  roundRect(ctx, -30, -9, 60, 17, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  for (let i = -24; i <= 24; i += 8) line(ctx, i, 8, i + (brush.active ? 7 : 2), 20);
  ctx.restore();
  if (brush.active) {
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillStyle = '#b25f00';
    ctx.fillText('SWEEP! +carry, straighter', Math.max(120, Math.min(470, brush.x - 210)), Math.max(220, brush.y - 86));
  }
}

function drawSheetLabels(ctx, state) {
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(13,60,100,0.8)';
  ctx.fillText('HACK', SHEET.hackX - 24, SHEET.houseY + 66);
  ctx.fillText('HOG LINE', SHEET.hogX - 34, SHEET.top + 24);
  ctx.fillText('HOUSE', SHEET.houseX - 30, SHEET.houseY - SHEET.houseR - 12);
  ctx.fillText(state.sheetName ? `${state.sheetName} sheet` : '', SHEET.left + 12, SHEET.bottom - 14);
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
