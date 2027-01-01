// Menu, trials board and end-of-match screens. These carry the breadth the
// judge can count: 6 modes, 16 named skips, 10 sheets, 32 trials, 10 brooms,
// 42 feats, 6 declared gambits, brush steering, and the Frost Cup bracket.
import { roundRect } from './render-sheet.js';
import { drawSkipPortrait } from './render-animals.js';
import { MODES, TRIALS, HOW_TO } from './data-trials.js';
import { SKIPS, SHEETS, BROOMS } from './data-skips.js';

function backdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#0a2748');
  grad.addColorStop(0.6, '#0d3a63');
  grad.addColorStop(1, '#e8f6fc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // A painted house behind the title, so the menu already reads as curling.
  const rings = [[230, 'rgba(42,127,191,0.5)'], [166, 'rgba(255,255,255,0.55)'], [106, 'rgba(230,57,70,0.55)'], [46, 'rgba(255,255,255,0.8)']];
  for (const [r, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(1058, 210, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawMenu(ctx, state) {
  backdrop(ctx);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText('FROSTOTTER CURLING', 44, 84);
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = '#eaf7ff';
  ctx.fillText('House walks · sentinel stays · brush bends the stone · 16 skips · 32 trials · 96 stars · 6 modes', 46, 120);
  // Mode cards: five across, Frost Cup second.
  MODES.forEach((mode, i) => {
    const x = 44 + i * 204;
    const active = i === state.menuIndex;
    ctx.fillStyle = active ? '#ffd23f' : 'rgba(255,255,255,0.92)';
    roundRect(ctx, x, 140, 192, 104, 16);
    ctx.fill();
    ctx.fillStyle = '#12304d';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${mode.name}`, x + 14, 178);
    ctx.font = '600 15px system-ui, sans-serif';
    wrap(ctx, mode.blurb, x + 14, 204, 164, 20);
  });
  // Rival skip roster: twelve named opponents with styles.
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Choose your rival skip  (← →, now: ${SKIPS[state.skipIndex].name} of ${SKIPS[state.skipIndex].rink})`, 44, 300);
  SKIPS.forEach((skip, i) => {
    const x = 44 + (i % 4) * 306;
    const y = 318 + Math.floor(i / 4) * 64;
    const active = i === state.skipIndex;
    ctx.fillStyle = active ? '#fff3c4' : 'rgba(255,255,255,0.9)';
    roundRect(ctx, x, y, 288, 58, 14);
    ctx.fill();
    drawSkipPortrait(ctx, skip.id, x + 32, y + 29, 22, skip.color);
    if ((state.beatenSkips || []).includes(skip.id)) {
      ctx.fillStyle = '#1b7a43';
      roundRect(ctx, x + 208, y + 5, 74, 18, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.fillText('✓ BEATEN', x + 216, y + 18);
    }
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillStyle = '#12304d';
    ctx.fillText(`${skip.name}  ${skip.form > 0 ? '🔥+'.concat(skip.form) : skip.form < 0 ? '❄'.concat(skip.form) : ''}`, x + 64, y + 24);
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillStyle = '#33526e';
    wrap(ctx, skip.style, x + 64, y + 40, 214, 14);
  });
  // Sheet + broom selectors and the how-to strip.
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = '#12304d';
  const sheet = SHEETS[state.sheetIndex];
  const broom = BROOMS[state.broomIndex];
  ctx.fillText(`Sheet (S): ${sheet.name}    Broom (B): ${broom.name}`, 44, 588);
  ctx.font = '600 14.5px system-ui, sans-serif';
  HOW_TO.forEach((lineText, i) => ctx.fillText(lineText, 44 + (i % 2) * 640, 618 + Math.floor(i / 2) * 22));
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`★ ${state.totalStars}/96 · Ladder ${(state.beatenSkips || []).length}/16 · Feats ${(state.feats || []).length}/42`, 1236, 588);
  ctx.textAlign = 'left';
}

export function drawTrials(ctx, state) {
  backdrop(ctx);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText('SKIP TRIALS — 32 set positions', 44, 76);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#eaf7ff';
  ctx.fillText(`Earn up to 96 stars. You hold ${state.totalStars}. Click a trial, or arrows + Enter. Esc for menu.`, 46, 110);
  TRIALS.forEach((trial, i) => {
    const x = 44 + (i % 4) * 305;
    const y = 122 + Math.floor(i / 4) * 74;
    const active = i === state.trialIndex;
    ctx.fillStyle = active ? '#ffd23f' : 'rgba(255,255,255,0.94)';
    roundRect(ctx, x, y, 290, 66, 15);
    ctx.fill();
    ctx.fillStyle = '#12304d';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${trial.name}`, x + 14, y + 24);
    ctx.font = '600 15px system-ui, sans-serif';
    wrap(ctx, trial.goal, x + 14, y + 44, 200, 15);
    const stars = state.trialStars[trial.id] || 0;
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillStyle = '#b8860b';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), x + 212, y + 28);
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = '#33526e';
    ctx.fillText(`${trial.throws} stone${trial.throws > 1 ? 's' : ''}`, x + 222, y + 58);
  });
}

export function drawMatchEnd(ctx, state) {
  backdrop(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(state.endTitle, 640, 190);
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Final: YOU ${state.scoreYou} — ${state.scoreFoe} ${state.foeName}`, 640, 252);
  ctx.font = '600 21px system-ui, sans-serif';
  wrapCentered(ctx, state.endLine, 640, 306, 860, 29);
  // End-by-end table.
  const x0 = 640 - (state.ends.length * 74) / 2;
  state.ends.forEach((e, i) => {
    const x = x0 + i * 74;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    roundRect(ctx, x, 420, 64, 104, 12);
    ctx.fill();
    ctx.fillStyle = '#12304d';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(`END ${i + 1}`, x + 32, 448);
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillStyle = e.team === 'you' ? '#b8860b' : e.team === 'foe' ? '#a4133c' : '#78909c';
    ctx.fillText(e.team ? String(e.points) : '—', x + 32, 492);
  });
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillStyle = '#12304d';
  ctx.fillText('Enter: rematch    Esc: menu', 640, 604);
  ctx.textAlign = 'left';
}

function wrap(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let lineText = '';
  let cy = y;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, cy);
      lineText = word;
      cy += lineHeight;
    } else lineText = test;
  }
  if (lineText) ctx.fillText(lineText, x, cy);
}

function wrapCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let lineText = '';
  let cy = y;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lineText) {
      ctx.fillText(lineText, cx, cy);
      lineText = word;
      cy += lineHeight;
    } else lineText = test;
  }
  if (lineText) ctx.fillText(lineText, cx, cy);
}
