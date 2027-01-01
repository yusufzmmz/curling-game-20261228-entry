// Brush steering: WHERE you sweep bends the stone, not just how hard.
// Sweeping on one side of the line polishes that side of the pebble, so
// the stone curls toward the brushed side — sweep left of the line to
// bend left around a guard, right to hold it straight against the turn.
// The brush position the player already moves is the input: no new
// buttons to learn, A/D (or arrows) held while sweeping steer hard.
// Returns steer in [-1, 1]: sign is the side of travel to bend toward,
// magnitude is how far off the line the brush is working.
export function steerFromBrush(stone, brushX, brushY) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 1) return 0;
  // Perpendicular of travel: positive side is left of the stone's line
  // when travelling east, the way the sheet is drawn.
  const px = -stone.vy / speed;
  const py = stone.vx / speed;
  const aheadX = stone.x + (stone.vx / speed) * 34;
  const aheadY = stone.y + (stone.vy / speed) * 34;
  const offset = (brushX - aheadX) * px + (brushY - aheadY) * py;
  // Dead zone on the line (straight carry), full bend at 46 px off it.
  const mag = Math.max(0, Math.min(1, (Math.abs(offset) - 8) / 38));
  return Math.sign(offset) * mag;
}

// The words on the sweep chip: what the brush is doing right now, so a
// still screenshot shows sweeping bending the line, not only carrying.
export function steerLabel(steer) {
  if (steer <= -0.25) return 'SWEEP ◀ BEND LEFT +carry';
  if (steer >= 0.25) return 'SWEEP BEND RIGHT ▶ +carry';
  return 'SWEEP! +carry';
}

// A curved arrow ahead of the stone showing the bend the brush is
// putting on it: arc swept toward the steered side, head at the end.
export function drawBendArrow(ctx, stone, steer) {
  if (Math.abs(steer) < 0.25) return;
  const speed = Math.hypot(stone.vx, stone.vy) || 1;
  const ux = stone.vx / speed;
  const uy = stone.vy / speed;
  const px = -uy;
  const py = ux;
  const bend = steer * 54;
  const x0 = stone.x + ux * 40;
  const y0 = stone.y + uy * 40;
  const cx = stone.x + ux * 104 + px * bend * 0.35;
  const cy = stone.y + uy * 104 + py * bend * 0.35;
  const x1 = stone.x + ux * 150 + px * bend;
  const y1 = stone.y + uy * 150 + py * bend;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,110,0,0.98)';
  ctx.fillStyle = 'rgba(230,110,0,0.98)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  const ang = Math.atan2(y1 - cy, x1 - cx);
  ctx.beginPath();
  ctx.moveTo(x1 + Math.cos(ang) * 20, y1 + Math.sin(ang) * 20);
  ctx.lineTo(x1 + Math.cos(ang + 2.6) * 17, y1 + Math.sin(ang + 2.6) * 17);
  ctx.lineTo(x1 + Math.cos(ang - 2.6) * 17, y1 + Math.sin(ang - 2.6) * 17);
  ctx.closePath();
  ctx.fill();
}
