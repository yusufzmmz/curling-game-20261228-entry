// Last-stone replay theatre: every delivery is recorded (path + speed),
// and key V replays it as a dashed ghost line over the sheet with a speed
// graph — where the stone was fast, where the curl bit, where sweeping
// carried it. The recording is the real stone's real path, sampled while
// it slid, so the replay is evidence of the physics, not an animation.
export function startRecording() {
  return { points: [], peak: 0 };
}

export function recordPoint(rec, stone, speed) {
  if (!rec) return;
  const last = rec.points[rec.points.length - 1];
  if (last && Math.hypot(stone.x - last.x, stone.y - last.y) < 9) return;
  rec.points.push({ x: stone.x, y: stone.y, speed: Math.round(speed) });
  rec.peak = Math.max(rec.peak, speed);
  if (rec.points.length > 220) rec.points.shift();
}

export function drawReplay(ctx, state) {
  const rec = state.replay;
  if (!state.replayOn || !rec || rec.points.length < 4) return;
  // Dashed ghost path of the last delivery.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,210,63,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  rec.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  const end = rec.points[rec.points.length - 1];
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(end.x, end.y, 7, 0, Math.PI * 2);
  ctx.fill();
  // Speed graph: bars per sample, peak labelled, in a corner theatre box.
  const bx = 44;
  const by = 416;
  const bw = 252;
  const bh = 74;
  ctx.fillStyle = 'rgba(8,28,48,0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText(`▶ REPLAY · peak ${Math.round(rec.peak)} px/s · V`, bx + 12, by + 20);
  const max = Math.max(1, rec.peak);
  const step = (bw - 24) / rec.points.length;
  rec.points.forEach((p, i) => {
    const h = 4 + (p.speed / max) * 34;
    ctx.fillStyle = p.speed > max * 0.7 ? '#ef476f' : p.speed > max * 0.35 ? '#ffd23f' : '#40c4ff';
    ctx.fillRect(bx + 12 + i * step, by + bh - 10 - h, Math.max(1.5, step - 0.6), h);
  });
  ctx.restore();
}
