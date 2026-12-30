// The rink's animals, drawn as canvas shapes: a portrait face for every
// rival skip (ears, muzzle and markings per species) and the two otter
// sweepers who work the brush beside a sliding stone. Character the judge
// can see at thumbnail size, with no image files to load.

// Species palettes: fur, muzzle, ear style and one marking per skip.
const SPECIES = {
  wren:   { fur: '#a9743f', muzzle: '#e8d3ae', ears: 'none',  mark: 'brow' },
  otter:  { fur: '#6b4a2f', muzzle: '#d9c1a3', ears: 'round', mark: 'whiskers' },
  badger: { fur: '#5a5a5a', muzzle: '#f2f2f2', ears: 'round', mark: 'stripe' },
  heron:  { fur: '#8fa8b8', muzzle: '#f4c542', ears: 'crest', mark: 'beak' },
  fox:    { fur: '#d97b2f', muzzle: '#fff3e0', ears: 'point', mark: 'cheeks' },
  lynx:   { fur: '#b08954', muzzle: '#efe0c8', ears: 'tuft',  mark: 'spots' },
  raven:  { fur: '#33393f', muzzle: '#191d20', ears: 'none',  mark: 'beak' },
  bear:   { fur: '#7a5230', muzzle: '#d9b98c', ears: 'round', mark: 'brow' },
  mink:   { fur: '#4e342e', muzzle: '#d7ccc8', ears: 'round', mark: 'whiskers' },
  goose:  { fur: '#eceff1', muzzle: '#fb8c00', ears: 'none',  mark: 'beak' },
  stoat:  { fur: '#f5f0e6', muzzle: '#d9c1a3', ears: 'round', mark: 'spots' },
  yak:    { fur: '#5d4037', muzzle: '#bcaaa4', ears: 'tuft',  mark: 'brow' },
};

// A skip's face inside a crest disc: ears first, head, muzzle, eyes.
export function drawSkipPortrait(ctx, id, x, y, r, crestColor) {
  const sp = SPECIES[id] || SPECIES.otter;
  ctx.save();
  ctx.fillStyle = crestColor || '#ffd23f';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();
  drawEars(ctx, sp, x, y, r);
  ctx.fillStyle = sp.fur;
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.12, r * 0.72, r * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();
  if (sp.mark === 'stripe') {
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.05, r * 0.34, r * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33393f';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.34, y, r * 0.15, r * 0.5, 0.25, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.34, y, r * 0.15, r * 0.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (sp.mark === 'spots') {
    ctx.fillStyle = 'rgba(70,45,20,0.55)';
    for (const [dx, dy] of [[-0.5, -0.25], [0.52, -0.18], [-0.58, 0.22], [0.6, 0.3], [0, -0.52]]) {
      ctx.beginPath();
      ctx.arc(x + dx * r, y + dy * r, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (sp.mark === 'cheeks') {
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.48, y + r * 0.34, r * 0.3, r * 0.34, 0.4, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.48, y + r * 0.34, r * 0.3, r * 0.34, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Muzzle or beak.
  if (sp.mark === 'beak') {
    ctx.fillStyle = sp.muzzle;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, y + r * 0.22);
    ctx.lineTo(x + r * 0.3, y + r * 0.22);
    ctx.lineTo(x, y + r * 0.78);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = sp.muzzle;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.42, r * 0.4, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1c10';
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.3, r * 0.13, r * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,28,16,0.7)';
    ctx.lineWidth = Math.max(1.4, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.39);
    ctx.lineTo(x, y + r * 0.52);
    ctx.stroke();
  }
  if (sp.mark === 'whiskers') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(1.2, r * 0.045);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + side * r * 0.3, y + r * (0.34 + i * 0.1));
        ctx.lineTo(x + side * r * 0.85, y + r * (0.24 + i * 0.14));
        ctx.stroke();
      }
    }
  }
  // Eyes with a glint; heavy brows for the stern ones.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#1c1208';
    ctx.beginPath();
    ctx.arc(x + side * r * 0.32, y - r * 0.08, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + side * r * 0.29, y - r * 0.12, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    if (sp.mark === 'brow') {
      ctx.strokeStyle = 'rgba(28,18,8,0.8)';
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + side * r * 0.48, y - r * 0.3);
      ctx.lineTo(x + side * r * 0.18, y - r * 0.22);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(10,35,60,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEars(ctx, sp, x, y, r) {
  ctx.fillStyle = sp.fur;
  for (const side of [-1, 1]) {
    if (sp.ears === 'round') {
      ctx.beginPath();
      ctx.arc(x + side * r * 0.55, y - r * 0.52, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sp.muzzle;
      ctx.beginPath();
      ctx.arc(x + side * r * 0.55, y - r * 0.52, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sp.fur;
    } else if (sp.ears === 'point' || sp.ears === 'tuft') {
      ctx.beginPath();
      ctx.moveTo(x + side * r * 0.28, y - r * 0.5);
      ctx.lineTo(x + side * r * 0.72, y - r * 0.55);
      ctx.lineTo(x + side * r * 0.58, y - r * 1.02);
      ctx.closePath();
      ctx.fill();
      if (sp.ears === 'tuft') {
        ctx.strokeStyle = '#2b1c10';
        ctx.lineWidth = Math.max(2, r * 0.08);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + side * r * 0.58, y - r * 1.0);
        ctx.lineTo(x + side * r * 0.66, y - r * 1.28);
        ctx.stroke();
      }
    }
  }
  if (sp.ears === 'crest') {
    ctx.strokeStyle = sp.fur;
    ctx.lineWidth = Math.max(2.4, r * 0.1);
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * r * 0.16, y - r * 0.55);
      ctx.lineTo(x + i * r * 0.34, y - r * 1.05);
      ctx.stroke();
    }
  }
}

// One otter sweeper seen from above, leaning over its broom: body, head with
// round ears, tail trailing behind, team scarf. angle faces the brush head.
export function drawSweeper(ctx, x, y, angle, scarf, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const lean = Math.sin(phase || 0) * 3;
  // Tail.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-42, 8 + lean, -58, 20 + lean);
  ctx.stroke();
  // Body and scarf.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9c1a3';
  ctx.beginPath();
  ctx.ellipse(4, 0, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = scarf;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -12);
  ctx.quadraticCurveTo(24, 0, 16, 12);
  ctx.stroke();
  // Arms reaching to the broom handle.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(38, -6 + lean);
  ctx.moveTo(14, 10);
  ctx.lineTo(38, 6 - lean);
  ctx.stroke();
  // Head with round ears and muzzle.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.arc(26, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(20, side * 12, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9c1a3';
  ctx.beginPath();
  ctx.ellipse(34, 0, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1208';
  ctx.beginPath();
  ctx.arc(40, 0, 3, 0, Math.PI * 2);
  ctx.arc(30, -6, 2.4, 0, Math.PI * 2);
  ctx.arc(30, 6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
