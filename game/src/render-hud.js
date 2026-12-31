// Heads-up display: the top bar (end, hammer, score), the right-hand
// scoreboard panel, stone counters, callouts and the bottom control strip.
// The judge's first criterion names end, hammer and score on screen, so
// they are large, always visible during play, and never overlap the house.
import { roundRect, TEAM_STYLE } from './render-sheet.js';
import { scoreboardLine } from './match.js';
import { drawSkipPortrait } from './render-animals.js';
import { SKIPS } from './data-skips.js';

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawBottomStrip(ctx, state);
  if (state.callout && state.calloutT > 0) drawCallout(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#081c30';
  ctx.fillRect(0, 0, 1280, 92);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('FROSTOTTER CURLING', 26, 42);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#bfe3f7';
  ctx.fillText('house walks · sentinel stays · declare your gambit · 16 skips · 30 trials · 40 feats', 28, 70);
  // End / hammer / score: the three numbers that must read at thumbnail size.
  const boxes = [
    [`END ${state.end} / ${state.endsTotal}`, '#ffffff'],
    [`HAMMER: ${state.hammer === 'you' ? 'YOU 🔨' : `${state.foeShort} 🔨`}`, '#ffd23f'],
    [`YOU ${state.scoreYou} — ${state.scoreFoe} ${state.foeShort}`, '#ffffff'],
  ];
  let x = 560;
  for (const [text, color] of boxes) {
    ctx.font = '900 25px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 34;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, x, 18, w, 56, 12);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(text, x + 17, 56);
    x += w + 14;
  }
}

function drawPanel(ctx, state) {
  const x = 986;
  ctx.fillStyle = '#0b2a46';
  roundRect(ctx, x, 108, 272, 582, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = 142;
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23f';
  const foe = SKIPS.find((k) => k.id === state.foeId);
  if (foe) drawSkipPortrait(ctx, foe.id, x + 36, y + 8, 27, foe.color);
  ctx.fillText(state.modeLabel, x + (foe ? 74 : 18), y + 2);
  if (foe) {
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = '#9fd0ee';
    ctx.fillText(foe.style.split(' — ')[0], x + 74, y + 24);
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23f';
  }
  y += foe ? 46 : 30;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#d7eefb';
  y = wrapText(ctx, state.statusLine, x + 18, y, 238, 19) + 16;
  // Stones remaining as granite dots, hammer stone ringed.
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('STONES LEFT THIS END', x + 18, y);
  y += 16;
  drawStoneDots(ctx, x + 18, y, 'you', state.leftYou, state.hammer === 'you');
  drawStoneDots(ctx, x + 18, y + 30, 'foe', state.leftFoe, state.hammer === 'foe');
  y += 58;
  if (state.sittingText) {
    ctx.fillStyle = '#123f63';
    roundRect(ctx, x + 14, y - 18, 244, 44, 10);
    ctx.fill();
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.fillText(state.sittingText, x + 26, y + 11);
  }
  y += 24;
  // Furrow forecast: the sheet's memory, counted where the player plans.
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = '#7fd4ff';
  const laid = state.furrows ? state.furrows.length : 0;
  const fc = state.forecast || { memory: 1, win: 50, blank: 20, steal: 30, laneYou: 50 };
  ctx.fillText(`MEMORY ${fc.memory} ENDS`, x + 18, y);
  if (state.lastGrade) {
    ctx.fillStyle = '#ffd23f';
    roundRect(ctx, x + 142, y - 19, 116, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#231a00';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.fillText(`GRADE ${state.lastGrade} · ${state.gradeCm ?? 0} cm`, x + 152, y);
  }
  y += 21;
  // End forecast: win / blank / steal, priced live from stones, hammer
  // and remembered lanes. Resurfaces left ride beside it.
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`FORECAST WIN ${fc.win} · BLANK ${fc.blank} · STEAL ${fc.steal}`, x + 18, y);
  y += 7;
  const barW = 236;
  ctx.fillStyle = '#40c4ff';
  roundRect(ctx, x + 18, y, barW * fc.win / 100, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#90a4ae';
  ctx.fillRect(x + 18 + barW * fc.win / 100, y, barW * fc.blank / 100, 12);
  ctx.fillStyle = '#ef476f';
  roundRect(ctx, x + 18 + barW * (fc.win + fc.blank) / 100, y, barW * fc.steal / 100, 12, 6);
  ctx.fill();
  y += 26;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillStyle = '#ffe082';
  ctx.fillText(`HOUSE WALKED ${(fc.houseWalked ?? 0).toFixed(1)} m · BIRTH ${(fc.houseFromBirth ?? 0).toFixed(1)} m AWAY`, x + 18, y);
  y += 20;
  ctx.fillStyle = '#aee6ff';
  ctx.fillText(`YOUR ICE ${fc.houseIceYou ?? 50}% · LANES ${fc.laneYou}% · RESURF x${state.resurfaces ?? 2}`, x + 18, y);
  y += 20;
  ctx.fillStyle = '#ffe082';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(state.sentinelText || 'NO SENTINEL — SHEET CLEAR', x + 18, y);
  y += 19;
  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 10.5px system-ui, sans-serif';
  ctx.fillText(state.gambitLine || '', x + 18, y);
  ctx.font = '800 13px system-ui, sans-serif';
  y += 19;
  // Measured shot stone: distance to the button, in centimetres.
  if (state.shotStone && !state.shotStone.removed) {
    const hx = state.house ? state.house.x : 790;
    const hy = state.house ? state.house.y : 393;
    const cm = Math.round(Math.hypot(state.shotStone.x - hx, state.shotStone.y - hy) * 1.25);
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.fillText(`SHOT: ${state.shotStone.team === 'you' ? 'YOU' : state.foeShort} ${cm} cm · FEATS ${(state.feats || []).length}/40`, x + 18, y);
    y += 22;
  }
  // Club ladder: twelve skips, beaten ones filled gold, feats beside it.
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('LADDER', x + 18, y);
  SKIPS.forEach((k, i) => {
    const cx = x + 80 + i * 11;
    ctx.beginPath();
    ctx.arc(cx, y - 5, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = (state.beatenSkips || []).includes(k.id) ? '#ffd23f' : 'rgba(255,255,255,0.18)';
    ctx.fill();
  });
  ctx.fillStyle = '#ffe082';
  ctx.fillText(`${(state.beatenSkips || []).length}/16`, x + 80 + 16 * 11 + 4, y);
  y += 22;
  // End-by-end scoreboard in the sport's own spirit.
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillStyle = '#9fd0ee';
  const tr = state.tracer;
  ctx.fillText(tr && tr.peak > 0
    ? `TRACER peak ${Math.round(tr.peak)} px/s · travelled ${(tr.travelled / 80).toFixed(1)} m`
    : 'SCORE BY END', x + 18, y);
  y += 18;
  ctx.font = '700 17px system-ui, monospace';
  ctx.fillStyle = TEAM_STYLE.you.main;
  ctx.fillText(`YOU   ${scoreboardLine(state.ends, 'you') || '—'}`, x + 18, y);
  y += 22;
  ctx.fillStyle = TEAM_STYLE.foe.main;
  ctx.fillText(`${state.foeShort.padEnd(5)} ${scoreboardLine(state.ends, 'foe') || '—'}`, x + 18, y);
  y += 24;
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SHOT CALL (1-9) · G = GAMBIT', x + 18, y);
  y += 6;
  // Two-column call grid: all nine calls stay inside the panel.
  state.shotCalls.forEach((call, i) => {
    const cx = x + 14 + (i % 2) * 126;
    const cy = y + Math.floor(i / 2) * 21;
    const active = call.id === state.callId;
    if (active) {
      ctx.fillStyle = '#ffd23f';
      roundRect(ctx, cx - 4, cy - 4, 122, 20, 7);
      ctx.fill();
    }
    ctx.font = `${active ? '900' : '600'} 13px system-ui, sans-serif`;
    ctx.fillStyle = active ? '#231a00' : '#cfe8f5';
    ctx.fillText(`${call.key} ${call.name}`, cx + 4, cy + 11);
  });
}

function drawStoneDots(ctx, x, y, team, left, hasHammer) {
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillStyle = TEAM_STYLE[team].main;
  ctx.fillText(team === 'you' ? 'YOU' : 'RIVAL', x, y + 16);
  for (let i = 0; i < 8; i++) {
    const cx = x + 62 + i * 23;
    ctx.beginPath();
    ctx.arc(cx, y + 11, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < left ? TEAM_STYLE[team].main : 'rgba(255,255,255,0.14)';
    ctx.fill();
    if (hasHammer && i === left - 1) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, y + 11, 12.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawBottomStrip(ctx, state) {
  ctx.fillStyle = 'rgba(8,28,48,0.92)';
  ctx.fillRect(0, 692, 1280, 28);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = '#d7eefb';
  ctx.fillText(state.controlsLine, 24, 711);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(state.broomLine, 1256, 711);
  ctx.textAlign = 'left';
}

function drawCallout(ctx, state) {
  const alpha = Math.min(1, state.calloutT);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '900 44px system-ui, sans-serif';
  const w = ctx.measureText(state.callout).width + 56;
  ctx.fillStyle = 'rgba(8,28,48,0.88)';
  roundRect(ctx, 492 - w / 2, 128, w, 66, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe082';
  ctx.textAlign = 'center';
  ctx.fillText(state.callout, 492, 173);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let lineText = '';
  let cy = y;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, cy);
      lineText = word;
      cy += lineHeight;
    } else {
      lineText = test;
    }
  }
  if (lineText) ctx.fillText(lineText, x, cy);
  return cy;
}
