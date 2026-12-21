// The observatory itself: one room, one frame, drawn procedurally.
// Wall, moonlit window, telescope, desk, safe, door dial, HUD, inventory.
import { ITEMS, SYMBOLS, formatTime, has } from './state.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.font = (weight || '') + ' ' + size + 'px Georgia, serif';
  ctx.fillText(s, x, y);
}
export function drawSymbol(ctx, sym, x, y, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r / 6);
  if (sym === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, r, 0.6, 5.7); ctx.arc(x + r * 0.55, y - r * 0.25, r * 0.78, 5.5, 0.9, true);
    ctx.closePath(); ctx.fill();
  } else if (sym === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (sym === 'sun') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
      ctx.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05);
      ctx.stroke();
    }
  } else { // comet: bright head upper right, three fanned tails
    ctx.lineWidth = Math.max(1.8, r / 9);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + r * 0.28, y - r * 0.28);
      ctx.quadraticCurveTo(x - r * 0.4, y + r * (0.1 + i * 0.34), x - r * 1.05, y + r * (0.55 + i * 0.42));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + r * 0.42, y - r * 0.42, r * 0.34, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(x + r * 0.42, y - r * 0.42, r * 0.15, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawWalls(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 54, 0, 516, [[0, '#1b2c44'], [0.6, '#142238'], [1, '#0e1a2c']]);
  ctx.fillRect(0, 54, 1280, 516);
  ctx.strokeStyle = 'rgba(120,150,190,.13)'; ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 118) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 470); ctx.stroke(); }
  ctx.fillStyle = '#0b1524'; ctx.fillRect(0, 462, 1280, 108);
  ctx.strokeStyle = 'rgba(216,201,163,.18)';
  ctx.beginPath(); ctx.moveTo(0, 462); ctx.lineTo(1280, 462); ctx.stroke();
  for (let x = 30; x < 1280; x += 118) { rr(ctx, x, 482, 92, 70, 6); ctx.stroke(); }
  // floorboards in shallow perspective
  ctx.fillStyle = grad(ctx, 0, 570, 0, 78, [[0, '#3a2a1c'], [1, '#241809']]);
  ctx.fillRect(0, 570, 1280, 78);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath(); ctx.moveTo(i * 80, 570); ctx.lineTo(i * 80 - 46, 648); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 596); ctx.lineTo(1280, 596); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 624); ctx.lineTo(1280, 624); ctx.stroke();
  // rug with a curled corner
  ctx.fillStyle = '#5d2430'; rr(ctx, 430, 580, 380, 58, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; rr(ctx, 442, 588, 356, 42, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,.55)'; ctx.lineWidth = 2;
  for (let x = 470; x < 790; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 609); ctx.lineTo(x + 14, 596); ctx.lineTo(x + 28, 609); ctx.lineTo(x + 14, 622); ctx.closePath(); ctx.stroke();
  }
  ctx.fillStyle = '#7a3242';
  ctx.beginPath(); ctx.moveTo(430, 638); ctx.lineTo(478, 638); ctx.lineTo(430, 606); ctx.closePath(); ctx.fill();
  // drifting dust in the lamplight
  ctx.fillStyle = 'rgba(255,230,170,.35)';
  for (let i = 0; i < 26; i++) {
    const dx = (i * 173 + t * 9) % 1280, dy = 120 + ((i * 97 + Math.sin(t + i) * 14) % 400);
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, 7); ctx.fill();
  }
}

function drawWindow(ctx, state, t) {
  const x = 800, y = 76, w = 160, h = 280;
  ctx.fillStyle = '#081426';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 80);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 80); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = grad(ctx, x, y, 0, h, [[0, '#0a1e3d'], [1, '#173a63']]); ctx.fillRect(x, y - 40, w, h + 40);
  for (let i = 0; i < 60; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 43) % (h - 30));
    ctx.fillStyle = 'rgba(255,255,240,' + (0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i))) + ')';
    ctx.fillRect(sx, sy, 2, 2);
  }
  const glow = ctx.createRadialGradient(x + 104, y + 78, 8, x + 104, y + 78, 96);
  glow.addColorStop(0, 'rgba(255,246,200,.85)'); glow.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y - 40, w, h + 40);
  ctx.fillStyle = '#f7ecc4'; ctx.beginPath(); ctx.arc(x + 104, y + 78, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,175,140,.5)';
  [[92, 66, 7], [116, 92, 5], [100, 96, 4]].forEach(([cx, cy, r]) => {
    ctx.beginPath(); ctx.arc(x + cx, y + cy, r, 0, 7); ctx.fill();
  });
  // a slow shooting star crosses the pane every few seconds
  const shoot = (t % 7) / 7;
  if (shoot < 0.22) {
    const sx = x + 18 + shoot * 520, sy = y + 52 + shoot * 190;
    ctx.strokeStyle = 'rgba(255,250,220,.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 34, sy - 13); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 80);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 80); ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 18); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 170); ctx.lineTo(x + w, y + 170); ctx.stroke();
  // curtains
  ctx.fillStyle = '#4c1f2b';
  ctx.beginPath(); ctx.moveTo(x - 16, y + 6); ctx.quadraticCurveTo(x + 26, y + 150, x - 8, y + h + 14);
  ctx.lineTo(x - 30, y + h + 14); ctx.lineTo(x - 30, y + 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w + 16, y + 6); ctx.quadraticCurveTo(x + w - 26, y + 150, x + w + 8, y + h + 14);
  ctx.lineTo(x + w + 30, y + h + 14); ctx.lineTo(x + w + 30, y + 6); ctx.closePath(); ctx.fill();
}

function drawShelfAndSafe(ctx, state) {
  // bookshelf
  ctx.fillStyle = '#2e1f12'; ctx.fillRect(200, 150, 142, 302);
  const hues = ['#7a3b2e', '#2e5d5a', '#8a6d2f', '#3d4a7a', '#6b2d4f', '#46603a', '#94502f'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = 168 + shelf * 72;
    for (let i = 0; i < 9; i++) {
      const bw = 11 + ((i * 7 + shelf * 3) % 6), bh = 44 + ((i * 11 + shelf) % 14);
      ctx.fillStyle = hues[(i + shelf * 2) % hues.length];
      ctx.fillRect(210 + i * 14.4, sy + 54 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,220,170,.65)'; ctx.fillRect(210 + i * 14.4 + 2, sy + 58 - bh, bw - 4, 3);
    }
    ctx.fillStyle = '#4a3419'; ctx.fillRect(200, sy + 54, 142, 8);
  }
  if (!has(state, 'screwdriver')) { // screwdriver resting on the second shelf lip
    ctx.save(); ctx.translate(318, 306); ctx.rotate(0.5);
    ctx.fillStyle = '#c96f4a'; rr(ctx, -6, -4, 26, 9, 4); ctx.fill();
    ctx.fillStyle = '#cfd8e2'; ctx.fillRect(20, -2, 26, 4); ctx.restore();
  }
  // iron safe with keypad — LOCK 2
  ctx.fillStyle = grad(ctx, 66, 252, 0, 132, [[0, '#39424e'], [1, '#1d232c']]);
  rr(ctx, 66, 252, 112, 132, 10); ctx.fill();
  ctx.strokeStyle = '#6b7889'; ctx.lineWidth = 3; rr(ctx, 66, 252, 112, 132, 10); ctx.stroke();
  ctx.strokeStyle = '#12171f'; rr(ctx, 78, 264, 88, 108, 8); ctx.stroke();
  ctx.fillStyle = state.locks.safe ? '#0d2b1c' : '#2b0d12';
  rr(ctx, 92, 276, 60, 22, 4); ctx.fill();
  text(ctx, state.locks.safe ? 'OPEN' : (state.keypad || '----').padEnd(4, '-'), 122, 288, 15,
    state.locks.safe ? '#7fe6a8' : '#ff9d8a', 'center', 'bold');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#4c5866'; ctx.beginPath(); ctx.arc(100 + c * 22, 316 + r * 18, 7, 0, 7); ctx.fill();
    text(ctx, String(r * 3 + c + 1), 100 + c * 22, 317 + r * 18, 10, '#e8eef5', 'center', 'bold');
  }
  plate(ctx, 122, 240, 'LOCK 2 · SAFE KEYPAD', state.locks.safe);
}

export function plate(ctx, cx, cy, label, open) {
  ctx.font = 'bold 12px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = open ? '#173d28' : '#3d2c10'; rr(ctx, cx - w / 2, cy - 11, w, 22, 6); ctx.fill();
  ctx.strokeStyle = open ? '#57b57e' : '#c9a45c'; ctx.lineWidth = 1.6; rr(ctx, cx - w / 2, cy - 11, w, 22, 6); ctx.stroke();
  text(ctx, (open ? '✓ ' : '🔒 ') + label, cx, cy + 1, 12, open ? '#a9ecc2' : '#f0d9a0', 'center', 'bold');
}

function drawClockChart(ctx, state, t) {
  // stopped clock: hands frozen at 7:42 — a clue in plain sight
  ctx.fillStyle = '#2e1f12'; rr(ctx, 404, 104, 94, 168, 40); ctx.fill();
  ctx.fillStyle = '#efe3c2'; ctx.beginPath(); ctx.arc(451, 152, 40, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(451, 152, 40, 0, 7); ctx.stroke();
  ctx.fillStyle = '#33404f';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.beginPath(); ctx.arc(451 + Math.sin(a) * 32, 152 - Math.cos(a) * 32, i % 3 ? 2 : 3.4, 0, 7); ctx.fill();
  }
  const hand = (ang, len, wdt) => {
    ctx.strokeStyle = '#1d2733'; ctx.lineWidth = wdt; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(451, 152);
    ctx.lineTo(451 + Math.sin(ang) * len, 152 - Math.cos(ang) * len); ctx.stroke();
  };
  hand((7.7 / 12) * Math.PI * 2, 21, 6); hand((42 / 60) * Math.PI * 2, 31, 4);
  text(ctx, '7:42', 451, 206, 15, '#f0d9a0', 'center', 'bold');
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(451, 196); ctx.lineTo(451 + Math.sin(t * 0.7) * 3, 246); ctx.stroke();
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(451 + Math.sin(t * 0.7) * 3, 252, 11, 0, 7); ctx.fill();
  // star chart painting
  ctx.fillStyle = '#4a3419'; rr(ctx, 548, 116, 196, 154, 6); ctx.fill();
  ctx.fillStyle = '#101f38'; rr(ctx, 558, 126, 176, 134, 4); ctx.fill();
  const stars = [[590, 160], [626, 146], [658, 178], [690, 150], [706, 196], [664, 222], [612, 216], [584, 196]];
  ctx.strokeStyle = 'rgba(170,200,240,.65)'; ctx.lineWidth = 1.6; ctx.beginPath();
  stars.forEach(([sx, sy], i) => i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy));
  ctx.closePath(); ctx.stroke();
  stars.forEach(([sx, sy]) => drawSymbol(ctx, 'star', sx, sy, 6, '#ffe9a8'));
  for (let i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(566 + (i * 53) % 160, 134 + (i * 37) % 118, 2, 2); }
  if (state.beamOn) {
    // the moonbeam wakes three symbols, left to right: the dial order
    const syms = ['moon', 'comet', 'star'];
    syms.forEach((s, i) => {
      const gx = 596 + i * 52, gy = 238;
      const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 30);
      g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 30, 0, 7); ctx.fill();
      drawSymbol(ctx, s, gx, gy, 15, '#fff3c4');
      text(ctx, String(i + 1), gx, gy + 26, 12, '#ffe9a8', 'center', 'bold');
    });
  } else {
    text(ctx, 'a chart of quiet stars', 646, 246, 13, 'rgba(216,201,163,.75)', 'center', 'italic');
  }
}

function drawDesk(ctx, state, t) {
  const flick = 0.9 + Math.sin(t * 11) * 0.05 + Math.sin(t * 23) * 0.04;
  const lampGlow = ctx.createRadialGradient(430, 408, 10, 430, 408, 210 * flick);
  lampGlow.addColorStop(0, 'rgba(255,196,96,.5)'); lampGlow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lampGlow; ctx.fillRect(210, 210, 450, 380);
  ctx.fillStyle = '#3a2716'; ctx.fillRect(356, 452, 292, 18); // desktop
  ctx.fillStyle = '#2b1c0f'; ctx.fillRect(366, 470, 26, 100); ctx.fillRect(612, 470, 26, 100);
  ctx.fillStyle = '#33220f'; rr(ctx, 452, 470, 150, 74, 5); ctx.fill(); // drawer bank
  if (state.locks.drawer) {
    ctx.fillStyle = '#241708'; rr(ctx, 460, 478, 134, 34, 4); ctx.fill();
    ctx.fillStyle = '#e6d7ae'; ctx.fillRect(478, 486, 70, 20);
    text(ctx, 'empty now', 527, 528, 12, 'rgba(216,201,163,.7)', 'center', 'italic');
  } else {
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, 460, 478, 134, 58, 4); ctx.stroke();
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(527, 500, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#241708'; ctx.beginPath(); ctx.arc(527, 497, 3.4, 0, 7); ctx.fill();
    ctx.fillRect(525.4, 497, 3.2, 9);
  }
  plate(ctx, 527, 560, 'LOCK 1 · DESK DRAWER', state.locks.drawer);
  // lamp, papers, gears, inkwell
  ctx.strokeStyle = '#1d2733'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(404, 452); ctx.lineTo(404, 408); ctx.lineTo(430, 392); ctx.stroke();
  ctx.fillStyle = '#2e5d5a';
  ctx.beginPath(); ctx.moveTo(404, 404); ctx.lineTo(458, 404); ctx.lineTo(446, 378); ctx.lineTo(416, 378); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(431, 406, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9dcba';
  ctx.save(); ctx.translate(520, 438); ctx.rotate(-0.06); ctx.fillRect(-52, -14, 104, 26); ctx.restore();
  ctx.save(); ctx.translate(598, 442); ctx.rotate(0.1); ctx.fillRect(-34, -11, 68, 22); ctx.restore();
  ctx.strokeStyle = 'rgba(60,50,30,.7)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(482, 432 + i * 7); ctx.lineTo(552, 430 + i * 7); ctx.stroke(); }
  drawSymbol(ctx, 'star', 492, 438, 8, '#8a6d2f');
  ctx.fillStyle = '#141c28'; rr(ctx, 618, 428, 20, 24, 4); ctx.fill();
  // loose gears on the desk
  [[382, 440, 13], [410, 446, 9]].forEach(([gx, gy, gr]) => {
    ctx.strokeStyle = '#b08a3e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + t * 0.15;
      ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
      ctx.lineTo(gx + Math.cos(a) * (gr + 6), gy + Math.sin(a) * (gr + 6)); ctx.stroke();
    }
  });
}

function drawTelescope(ctx, state, t) {
  if (state.beamOn) { // moonbeam: window -> telescope lens -> star chart
    ctx.fillStyle = 'rgba(255,242,190,.16)';
    ctx.beginPath(); ctx.moveTo(880, 150); ctx.lineTo(806, 356); ctx.lineTo(760, 386); ctx.lineTo(838, 170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,242,190,.20)';
    ctx.beginPath(); ctx.moveTo(778, 368); ctx.lineTo(560, 150); ctx.lineTo(700, 140); ctx.lineTo(800, 392); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  [[852, 452, 806, 566], [852, 452, 900, 566], [852, 452, 854, 566]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  });
  ctx.save(); ctx.translate(852, 438); ctx.rotate(state.beamOn ? -0.72 : -0.5);
  const tube = grad(ctx, 0, -26, 0, 52, [[0, '#d9a94f'], [0.5, '#a97c2c'], [1, '#6e4f16']]);
  ctx.fillStyle = tube; rr(ctx, -118, -24, 236, 48, 20); ctx.fill();
  ctx.fillStyle = '#5d4312'; rr(ctx, 84, -29, 40, 58, 12); ctx.fill();
  ctx.fillStyle = '#bfe6f2'; ctx.beginPath(); ctx.ellipse(122, 0, 8, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a08'; rr(ctx, -140, -12, 28, 24, 8); ctx.fill();
  [-60, 6, 62].forEach((bx) => { ctx.fillStyle = '#4a3419'; ctx.fillRect(bx, -26, 10, 52); });
  ctx.restore();
  ctx.fillStyle = '#2b1c0f'; ctx.beginPath(); ctx.arc(852, 452, 20, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(852, 452, 20, 0, 7); ctx.stroke();
  if (state.crankFitted) {
    const a = state.beamOn ? t * 0.6 : 0.7;
    ctx.strokeStyle = '#cfd8e2'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(852, 452);
    ctx.lineTo(852 + Math.cos(a) * 34, 452 + Math.sin(a) * 34); ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(852 + Math.cos(a) * 40, 452 + Math.sin(a) * 40, 9, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#12171f'; ctx.beginPath(); ctx.arc(852, 452, 7, 0, 7); ctx.fill();
    text(ctx, 'crank missing', 852, 492, 13, 'rgba(240,217,160,.85)', 'center', 'italic');
  }
  // the plaque, in plain sight: the safe code's year
  ctx.fillStyle = '#3d2c10'; rr(ctx, 786, 516, 132, 30, 6); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, 786, 516, 132, 30, 6); ctx.stroke();
  text(ctx, 'EST. 1897', 852, 532, 19, '#f7e3ac', 'center', 'bold');
}

function drawDoor(ctx, state, t) {
  const x = 1052, y = 100, w = 178, h = 470;
  ctx.fillStyle = state.won ? '#f2d492' : '#101826';
  rr(ctx, x - 10, y - 10, w + 20, h + 10, 10); ctx.fill();
  if (state.won) {
    const dawn = grad(ctx, x, y, 0, h, [[0, '#ffe9b0'], [0.6, '#f7b96a'], [1, '#d97e4a']]);
    ctx.fillStyle = dawn; rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x + w / 2, y + 330, 52, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(90,50,30,.75)';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 60, y + 380); ctx.lineTo(x + 120, y + h); ctx.closePath(); ctx.fill();
    text(ctx, 'DAWN', x + w / 2, y + 120, 30, '#7a4416', 'center', 'bold');
  } else {
    ctx.fillStyle = grad(ctx, x, y, w, 0, [[0, '#33465e'], [0.5, '#27394f'], [1, '#1b2a3d']]);
    rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,26,.8)'; ctx.lineWidth = 3;
    [150, 300].forEach((dy) => { rr(ctx, x + 18, y + dy, w - 36, 120, 8); ctx.stroke(); });
    ctx.strokeStyle = '#0d141f';
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 4, y + 6); ctx.lineTo(x + i * w / 4, y + h - 6); ctx.stroke(); }
    // three dial rings, symbols showing
    state.dial.forEach((v, i) => {
      const cx = x + 38 + i * 51, cy = y + 96;
      ctx.fillStyle = '#141e2c'; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.stroke();
      drawSymbol(ctx, SYMBOLS[v], cx, cy, 13, '#f7e3ac');
      text(ctx, String(i + 1), cx, cy + 38, 12, 'rgba(240,217,160,.8)', 'center', 'bold');
    });
    text(ctx, 'DIAL', x + w / 2, y + 44, 16, '#f0d9a0', 'center', 'bold');
    // keyhole escutcheon
    ctx.fillStyle = '#3d2c10'; ctx.beginPath(); ctx.arc(x + w - 34, y + 268, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x + w - 34, y + 268, 17, 0, 7); ctx.stroke();
    ctx.fillStyle = '#0a0f16'; ctx.beginPath(); ctx.arc(x + w - 34, y + 263, 5, 0, 7); ctx.fill();
    ctx.fillRect(x + w - 36.4, y + 263, 4.8, 13);
    // chains across, slackening once the dial is right
    ctx.strokeStyle = 'rgba(170,185,205,.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 210);
    ctx.quadraticCurveTo(x + w / 2, y + 236 + Math.sin(t * 1.3) * 2, x + w - 4, y + 210); ctx.stroke();
  }
  plate(ctx, x + w / 2, y + h + 22, 'LOCK 3 · DOOR DIAL + KEY', state.locks.door);
}

function drawPlantVentGlobe(ctx, state, t) {
  // fern in a brass pot; the brass key glints in the soil until taken
  ctx.fillStyle = '#6e4f16';
  ctx.beginPath(); ctx.moveTo(84, 512); ctx.lineTo(146, 512); ctx.lineTo(136, 576); ctx.lineTo(94, 576); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a97c2c'; ctx.fillRect(80, 500, 70, 16);
  ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34, len = 66 + (i % 3) * 16;
    ctx.beginPath(); ctx.moveTo(115, 502);
    ctx.quadraticCurveTo(115 + Math.cos(a) * len * 0.6, 502 + Math.sin(a) * len * 0.8,
      115 + Math.cos(a) * len, 502 + Math.sin(a) * len + 26);
    ctx.stroke();
  }
  if (!has(state, 'brassKey') && !state.locks.drawer) {
    const glint = 0.55 + 0.45 * Math.sin(t * 4);
    ctx.fillStyle = 'rgba(255,220,120,' + glint + ')';
    drawSymbol(ctx, 'star', 132, 496, 9, 'rgba(255,224,130,' + glint + ')');
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(126, 500, 5, 0, 7); ctx.fill();
  }
  // screwed vent; behind it, a moon lens for sharp eyes
  ctx.fillStyle = '#1a2534'; rr(ctx, 220, 476, 104, 60, 6); ctx.fill();
  ctx.strokeStyle = '#54657c'; ctx.lineWidth = 2.4; rr(ctx, 220, 476, 104, 60, 6); ctx.stroke();
  if (state.ventOpen) {
    ctx.fillStyle = '#05090f'; rr(ctx, 228, 484, 88, 44, 4); ctx.fill();
    if (!has(state, 'lens')) {
      ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(272, 506, 14, 0, 7); ctx.stroke();
      drawSymbol(ctx, 'moon', 272, 506, 8, '#cfeef8');
    }
  } else {
    ctx.strokeStyle = 'rgba(140,160,190,.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(232, 490 + i * 12); ctx.lineTo(312, 490 + i * 12); ctx.stroke(); }
    ctx.fillStyle = '#aebdd0';
    [[230, 486], [314, 486], [230, 526], [314, 526]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, 7); ctx.fill();
    });
  }
  // celestial globe
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(712, 540); ctx.lineTo(712, 566); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(686, 566); ctx.lineTo(738, 566); ctx.stroke();
  const gg = ctx.createRadialGradient(696, 488, 6, 712, 504, 42);
  gg.addColorStop(0, '#3d6b8a'); gg.addColorStop(1, '#16283e');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(712, 504, 38, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(712, 504, 38, 15, -0.4, 0, 7); ctx.stroke();
  drawSymbol(ctx, 'star', 696, 490, 7, '#ffe9a8');
  drawSymbol(ctx, 'moon', 728, 516, 8, '#ffe9a8');
}

export function drawItemIcon(ctx, item, x, y, s) {
  const def = ITEMS[item]; if (!def) return;
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = def.tint; ctx.fillStyle = def.tint; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  if (def.icon === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.3, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.14, 0); ctx.lineTo(s * 0.62, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.42, 0); ctx.lineTo(s * 0.42, s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.62, 0); ctx.lineTo(s * 0.62, s * 0.38); ctx.stroke();
    if (item === 'silverKey') drawSymbol(ctx, 'star', -s * 0.42, 0, s * 0.2, def.tint);
  } else if (def.icon === 'driver') {
    ctx.save(); ctx.rotate(-0.7);
    rr(ctx, -s * 0.62, -s * 0.16, s * 0.62, s * 0.32, 5); ctx.fill();
    ctx.fillStyle = '#cfd8e2'; ctx.fillRect(0, -s * 0.07, s * 0.66, s * 0.14);
    ctx.restore();
  } else if (def.icon === 'crank') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.5, -s * 0.42); ctx.stroke();
    ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(s * 0.56, -s * 0.48, s * 0.2, 0, 7); ctx.fill();
  } else if (def.icon === 'page') {
    ctx.fillStyle = '#e6d7ae'; rr(ctx, -s * 0.42, -s * 0.56, s * 0.84, s * 1.12, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(70,55,25,.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.32 + i * s * 0.22); ctx.lineTo(s * 0.28, -s * 0.32 + i * s * 0.22); ctx.stroke(); }
    drawSymbol(ctx, 'moon', 0, s * 0.36, s * 0.16, '#8a6d2f');
  } else if (def.icon === 'lens') {
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, 7); ctx.stroke();
    drawSymbol(ctx, 'moon', 0, 0, s * 0.3, def.tint);
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = '#0a1220'; ctx.fillRect(0, 0, 1280, 54);
  ctx.strokeStyle = 'rgba(201,164,92,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(1280, 54); ctx.stroke();
  drawSymbol(ctx, 'moon', 30, 27, 15, '#f7e3ac');
  text(ctx, "THE CLOCKMAKER'S OBSERVATORY", 56, 27, 20, '#f0d9a0', 'left', 'bold');
  text(ctx, state.objective, 724, 27, 14.5, '#cfe0f2', 'center', 'italic');
  const locks = [state.locks.drawer, state.locks.safe, state.locks.door];
  locks.forEach((open, i) => {
    text(ctx, (open ? '✓' : '🔒') + ' ' + (i + 1), 1046 + i * 44, 27, 16, open ? '#7fe6a8' : '#e8b64c', 'center', 'bold');
  });
  text(ctx, '⏱ ' + formatTime(state.elapsed), 1218, 27, 17, '#e8eef5', 'center', 'bold');
  // message ribbon
  ctx.fillStyle = 'rgba(8,14,24,.88)'; rr(ctx, 190, 606, 900, 34, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,.55)'; ctx.lineWidth = 1.6; rr(ctx, 190, 606, 900, 34, 10); ctx.stroke();
  text(ctx, state.message, 640, 624, 16.5, '#f3e7c8', 'center');
  // inventory bar: what you have found, always in frame
  ctx.fillStyle = '#0a1220'; ctx.fillRect(0, 648, 1280, 72);
  ctx.strokeStyle = 'rgba(201,164,92,.5)';
  ctx.beginPath(); ctx.moveTo(0, 648); ctx.lineTo(1280, 648); ctx.stroke();
  text(ctx, 'INVENTORY', 24, 684, 15, '#c9a45c', 'left', 'bold');
  text(ctx, 'click an item, then its lock · H hint · Esc close', 1256, 684, 13,
    'rgba(207,224,242,.75)', 'right', 'italic');
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const sx = 150 + i * 118, item = state.inventory[i];
    const sel = item && state.selected === item;
    ctx.fillStyle = sel ? '#2c3d2a' : '#131e2e'; rr(ctx, sx, 656, 108, 56, 9); ctx.fill();
    ctx.strokeStyle = sel ? '#9fe6a8' : 'rgba(140,160,190,.45)'; ctx.lineWidth = sel ? 2.6 : 1.6;
    rr(ctx, sx, 656, 108, 56, 9); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + 54, 676, 22);
      text(ctx, ITEMS[item].name, sx + 54, 701, 11.5, '#f3e7c8', 'center', 'bold');
    } else {
      text(ctx, '· empty ·', sx + 54, 684, 12, 'rgba(160,175,200,.4)', 'center', 'italic');
    }
  }
}

export function drawRoom(ctx, state, hover, mouse, t) {
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(t * 70) * state.shake * 6, 0);
  drawWalls(ctx, t);
  drawWindow(ctx, state, t);
  drawShelfAndSafe(ctx, state);
  drawClockChart(ctx, state, t);
  drawDesk(ctx, state, t);
  drawTelescope(ctx, state, t);
  drawPlantVentGlobe(ctx, state, t);
  drawDoor(ctx, state, t);
  if (hover && !state.panel) {
    ctx.strokeStyle = 'rgba(255,224,140,.9)'; ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]); rr(ctx, hover.x, hover.y, hover.w, hover.h, 12); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(hover.label).width + 24;
    const tx = Math.min(1270 - w, Math.max(10, mouse.x - w / 2));
    const ty = Math.max(62, mouse.y - 52);
    ctx.fillStyle = 'rgba(8,14,24,.94)'; rr(ctx, tx, ty, w, 32, 9); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.6; rr(ctx, tx, ty, w, 32, 9); ctx.stroke();
    text(ctx, hover.label, tx + w / 2, ty + 17, 15, '#f7e3ac', 'center', 'bold');
  }
  // vignette for unease
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,5,10,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 54, 1280, 594);
  ctx.restore();
  drawHud(ctx, state);
}
