// Close-up panels: title, safe keypad, door dial, torn log page, dawn.
// Each panel leaves the room and the inventory visible around it.
import { SYMBOLS, formatTime, has } from './state.js';
import { drawSymbol, drawItemIcon, plate, rr } from './room.js';

export const BEGIN_RECT = { x: 520, y: 468, w: 240, h: 56 };
export const AGAIN_RECT = { x: 520, y: 500, w: 240, h: 52 };
export const CLOSE_RECT = { x: 892, y: 104, w: 40, h: 40 };
const PANEL = { x: 330, y: 88, w: 620, h: 486 };

function txt(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.font = (weight || '') + ' ' + size + 'px Georgia, serif';
  ctx.fillText(s, x, y);
}
function shell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,8,15,.62)'; ctx.fillRect(0, 54, 1280, 594);
  const g = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  g.addColorStop(0, '#1c2c44'); g.addColorStop(1, '#101b2c');
  ctx.fillStyle = g; rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.6; rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,.35)'; ctx.lineWidth = 1.4;
  rr(ctx, PANEL.x + 10, PANEL.y + 10, PANEL.w - 20, PANEL.h - 20, 14); ctx.stroke();
  txt(ctx, title, 640, PANEL.y + 44, 30, '#f7e3ac', 'center', 'bold');
  if (subtitle) txt(ctx, subtitle, 640, PANEL.y + 80, 16, '#cfe0f2', 'center', 'italic');
  ctx.fillStyle = '#2c3d55'; rr(ctx, CLOSE_RECT.x, CLOSE_RECT.y, 40, 40, 10); ctx.fill();
  txt(ctx, '✕', CLOSE_RECT.x + 20, CLOSE_RECT.y + 21, 19, '#f0d9a0', 'center', 'bold');
}
function button(ctx, rect, label, fill) {
  ctx.fillStyle = fill || '#7a5a1e'; rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  ctx.strokeStyle = '#f0d9a0'; ctx.lineWidth = 2; rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
  txt(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 21, '#fff6d8', 'center', 'bold');
}

export function keypadButtons() {
  const out = [], labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((label, i) => {
    out.push({ label, x: 500 + (i % 3) * 96, y: 300 + Math.floor(i / 3) * 62, w: 84, h: 52 });
  });
  return out;
}
export function dialRings() {
  return [0, 1, 2].map((i) => ({ i, x: 470 + i * 170, y: 330, r: 72 }));
}
export const KEY_TURN_RECT = { x: 470, y: 448, w: 340, h: 54 };

function drawTitle(ctx, state, t) {
  shell(ctx, "THE CLOCKMAKER'S", 'an observatory escape in one room');
  txt(ctx, 'OBSERVATORY', 640, PANEL.y + 118, 44, '#f7e3ac', 'center', 'bold');
  drawSymbol(ctx, 'moon', 470, 238, 26, '#f7e3ac');
  drawSymbol(ctx, 'comet', 640, 238, 26, '#ffe9a8');
  drawSymbol(ctx, 'star', 810, 238, 26, '#fff3c4');
  const lines = [
    'You wake locked in the old clockmaker\u2019s observatory.',
    'The clock has stopped at 7:42. The telescope lacks its crank.',
    'Three locks guard the door — and every clue is in plain sight.',
  ];
  lines.forEach((s, i) => txt(ctx, s, 640, 292 + i * 30, 18, '#e6dcc0'));
  plate(ctx, 470, 404, 'LOCK 1 DRAWER', false);
  plate(ctx, 640, 404, 'LOCK 2 KEYPAD', false);
  plate(ctx, 810, 404, 'LOCK 3 DIAL', false);
  txt(ctx, 'Click objects to search · click an inventory item, then its lock · H for a hint',
    640, 440, 14.5, 'rgba(207,224,242,.85)', 'center', 'italic');
  button(ctx, BEGIN_RECT, '▶  BEGIN THE ESCAPE');
  txt(ctx, 'one room · three locks · every clue in plain sight', 640, 552, 13.5,
    'rgba(201,164,92,.8)', 'center', 'italic');
}

function drawKeypad(ctx, state) {
  shell(ctx, 'LOCK 2 · IRON SAFE', 'Four digits. The room remembers a year — read its plaques.');
  ctx.fillStyle = '#0a141f'; rr(ctx, 500, 196, 280, 66, 12); ctx.fill();
  ctx.strokeStyle = state.locks.safe ? '#57b57e' : '#54657c'; ctx.lineWidth = 2.6;
  rr(ctx, 500, 196, 280, 66, 12); ctx.stroke();
  const shown = state.locks.safe ? 'OPEN ✓' : (state.keypad || '').padEnd(4, '·').split('').join(' ');
  txt(ctx, shown, 640, 231, 38, state.locks.safe ? '#7fe6a8' : '#ffd98a', 'center', 'bold');
  keypadButtons().forEach((b) => {
    ctx.fillStyle = b.label === '⏎' ? '#2c5d3a' : b.label === 'C' ? '#5d2c2c' : '#26374e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,.7)'; ctx.lineWidth = 1.8; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    txt(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 25, '#f3e7c8', 'center', 'bold');
  });
  txt(ctx, 'Keyboard works too: type 0–9, Enter to try, Esc to step back.',
    640, 560, 14.5, 'rgba(207,224,242,.85)', 'center', 'italic');
}

function drawDial(ctx, state, t) {
  shell(ctx, 'LOCK 3 · DOOR DIAL', 'Three rings. The star chart knows the order — once the moon reads it.');
  dialRings().forEach(({ i, x, y, r }) => {
    ctx.fillStyle = '#0f1a2a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(201,164,92,.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r - 14, 0, 7); ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      ctx.fillStyle = '#c9a45c';
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), 2.4, 0, 7); ctx.fill();
    }
    drawSymbol(ctx, SYMBOLS[state.dial[i]], x, y - 8, 34, '#f7e3ac');
    txt(ctx, SYMBOLS[state.dial[i]].toUpperCase(), x, y + 42, 16, '#ffe9a8', 'center', 'bold');
    txt(ctx, 'ring ' + (i + 1) + ' · click to turn ↻', x, y + r + 24, 14, 'rgba(207,224,242,.85)', 'center', 'italic');
  });
  if (has(state, 'silverKey')) {
    drawItemIcon(ctx, 'silverKey', 420, KEY_TURN_RECT.y + 27, 30);
    button(ctx, KEY_TURN_RECT, '🗝 TURN THE SILVER STAR KEY', '#2c5d3a');
  } else {
    txt(ctx, 'A star-shaped keyhole waits beside the dial. You need its key.',
      640, KEY_TURN_RECT.y + 27, 17, '#e8b64c', 'center', 'italic');
  }
}

function drawPage(ctx, state) {
  shell(ctx, 'TORN LOG PAGE', 'tucked in the desk drawer, in a careful hand');
  ctx.save(); ctx.translate(640, 356); ctx.rotate(-0.015);
  ctx.fillStyle = '#e9dcba'; rr(ctx, -230, -150, 460, 300, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,50,.6)'; ctx.lineWidth = 2; rr(ctx, -230, -150, 460, 300, 6); ctx.stroke();
  const lines = [
    '“If you are reading this, the door',
    'has done its trick again. Forgive it.',
    '',
    'The drawer keeps the crank. Fit it,',
    'turn it, and let the moon read the',
    'chart — three signs will wake in',
    'order, left to right, for the dial.',
    '',
    'The safe wants the year this place',
    'was born. I engraved it where any',
    'fool can see it. — E. Vane, 1897”',
  ];
  lines.forEach((s, i) => txt(ctx, s, 0, -118 + i * 24, 18.5, '#4a3a1c', 'center', i === 10 ? 'italic' : ''));
  drawSymbol(ctx, 'moon', -186, 112, 15, '#8a6d2f');
  drawSymbol(ctx, 'star', 186, 112, 15, '#8a6d2f');
  ctx.restore();
  txt(ctx, 'Click ✕ or press Esc to fold it away. It stays in your inventory.',
    640, 548, 14.5, 'rgba(207,224,242,.85)', 'center', 'italic');
}

function drawWin(ctx, state) {
  shell(ctx, '☀ DAWN — YOU ESCAPED', 'the observatory door swings wide behind you');
  drawSymbol(ctx, 'sun', 640, 252, 44, '#ffd98a');
  const rows = [
    ['Escape time', formatTime(state.elapsed)],
    ['Clicks', String(state.clicks)],
    ['Hints used', String(state.hintsUsed)],
    ['Locks opened', '3 / 3'],
    ['Items found', state.inventory.length + ' / 6' + (has(state, 'lens') ? ' · moon lens found ✓' : '')],
  ];
  rows.forEach(([k, v], i) => {
    txt(ctx, k, 520, 330 + i * 34, 19, '#cfe0f2', 'right');
    txt(ctx, v, 548, 330 + i * 34, 19, '#f7e3ac', 'left', 'bold');
  });
  button(ctx, AGAIN_RECT, '↻  PLAY AGAIN', '#2c5d3a');
}

export function drawPanel(ctx, state, t) {
  if (!state.panel) return;
  if (state.panel === 'title') drawTitle(ctx, state, t);
  else if (state.panel === 'keypad') drawKeypad(ctx, state);
  else if (state.panel === 'dial') drawDial(ctx, state, t);
  else if (state.panel === 'page') drawPage(ctx, state);
  else if (state.panel === 'win') drawWin(ctx, state);
}
