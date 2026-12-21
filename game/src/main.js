// Input and the puzzle chain: search, pick up, use, unlock, escape.
// Mouse explores the one room; keyboard helps (H hint, Esc, digits, R).
import { HOTSPOTS, ITEMS, SAFE_CODE, SYMBOLS, createState, give, has, hintFor, objectiveFor } from './state.js';
import { drawRoom } from './room.js';
import { AGAIN_RECT, BEGIN_RECT, CLOSE_RECT, KEY_TURN_RECT, dialRings, drawPanel, keypadButtons } from './panels.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
let state = createState();
let mouse = { x: 640, y: 360 }, hover = null;

// Smaller, more specific regions win over the big ones behind them.
const PRIORITY = ['door', 'safe', 'desk', 'telescope', 'chart', 'clock', 'plant', 'vent', 'globe', 'shelf', 'window', 'rug'];
function hotspotAt(x, y) {
  for (const id of PRIORITY) {
    const h = HOTSPOTS.find((s) => s.id === id);
    if (h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function say(message, sound) {
  state.message = message;
  state.objective = objectiveFor(state);
  if (sound) sfx(sound);
}
function inventorySlotAt(x, y) {
  if (y < 656 || y > 712) return -1;
  const i = Math.floor((x - 150) / 118);
  if (i < 0 || i >= Math.max(6, state.inventory.length)) return -1;
  return x - (150 + i * 118) <= 108 ? i : -1;
}

function trySafeCode() {
  if (state.locks.safe) return;
  if (state.keypad === SAFE_CODE) {
    state.locks.safe = true;
    give(state, 'silverKey');
    say('CLUNK. The safe opens: a Silver Star Key on green velvet. LOCK 2 open!', 'unlock');
  } else {
    state.shake = 1; state.keypad = '';
    say('Buzz. Wrong year. The plaque on the telescope remembers it.', 'deny');
  }
}
function tryDoorKey() {
  const right = state.dial.map((v) => SYMBOLS[v]).join(',') === 'moon,comet,star';
  if (!has(state, 'silverKey')) { say('The star keyhole is empty. Its key is still locked away.', 'locked'); return; }
  if (!right) {
    state.shake = 1;
    say('The key turns a quarter… and stops. The dial order is wrong: ' +
      state.dial.map((v) => SYMBOLS[v].toUpperCase()).join(' · ') + '.', 'deny');
    return;
  }
  state.locks.door = true; state.won = true; state.panel = 'win';
  say('MOON · COMET · STAR — the silver key turns, chains fall, dawn pours in!', 'win');
}

function searchRoom(id) {
  if (id === 'plant') {
    if (!has(state, 'brassKey') && !state.locks.drawer) {
      give(state, 'brassKey');
      say('In the fern soil: a small Brass Key, hidden in plain sight. Taken!', 'pickup');
    } else say('The fern rustles. Nothing else hides in the soil.', 'click');
  } else if (id === 'shelf') {
    if (!has(state, 'screwdriver')) {
      give(state, 'screwdriver');
      say('Between “Orbital Mechanics” and “Locksmithing”: a Screwdriver. Taken!', 'pickup');
    } else say('Star atlases, gear manuals, one book titled “Doors, Mostly”.', 'page');
  } else if (id === 'vent') {
    if (state.ventOpen) {
      if (!has(state, 'lens')) { give(state, 'lens'); say('Behind the vent: a Moon Lens, cool as river glass. Taken!', 'pickup'); }
      else say('The vent is empty now, breathing cold air.', 'click');
    } else if (has(state, 'screwdriver')) {
      state.ventOpen = true;
      say('Four screws sigh out. The vent cover swings open — something glints inside.', 'unlock');
    } else say('A screwed vent. The screws want a flat tool.', 'locked');
  } else if (id === 'clock') {
    say('The clock stopped at 7:42, pendulum still. A clue, or just a sad clock?', 'click');
  } else if (id === 'chart') {
    say(state.beamOn
      ? 'In the moonbeam, three signs glow in order: 1 MOON · 2 COMET · 3 STAR.'
      : 'A star chart of quiet stars. It looks like it is waiting for light.', 'click');
  } else if (id === 'window') {
    say('Full moon, iron bars, a long drop. The door is the only way out.', 'click');
  } else if (id === 'telescope') {
    if (!state.crankFitted && has(state, 'crank')) {
      state.crankFitted = true; state.selected = 'crank';
      say('The crank seats into the telescope mount with a satisfying click. Turn it again!', 'unlock');
    } else if (state.crankFitted && !state.beamOn) {
      state.beamOn = true;
      say('You crank. The telescope swings; moonlight strikes the star chart — signs wake!', 'beam');
    } else if (state.beamOn) {
      say('The plaque reads EST. 1897. The beam holds the chart lit: MOON, COMET, STAR.', 'click');
    } else say('A fine brass telescope, plaque EST. 1897 — but its crank is missing.', 'locked');
  } else if (id === 'desk') {
    if (state.locks.drawer) {
      state.panel = 'page'; sfx('page');
      say('The open drawer smells of cedar and machine oil.', null);
    } else if (has(state, 'brassKey')) {
      state.locks.drawer = true;
      give(state, 'crank'); give(state, 'logPage'); state.selected = 'logPage';
      state.panel = 'page';
      say('The Brass Key turns! LOCK 1 open: a Telescope Crank and a Torn Log Page.', 'unlock');
    } else say('LOCK 1: the desk drawer is locked. The keyhole is small and brass.', 'locked');
  } else if (id === 'safe') {
    if (state.locks.safe) say('The safe stands open, velvet empty. LOCK 2 done.', 'click');
    else { state.panel = 'keypad'; say('LOCK 2: a four-digit keypad. Which year does this room remember?', 'beep'); }
  } else if (id === 'globe') {
    state.stars++;
    say('You spin the celestial globe. Constellations blur past your fingertip.', 'dial');
  } else if (id === 'door') {
    state.panel = 'dial'; sfx('creak');
    say('LOCK 3: three symbol rings and a star-shaped keyhole.', null);
  } else if (id === 'rug') {
    say('Under the curled rug corner, someone carved an arrow pointing at the fern.', 'click');
  }
  state.objective = objectiveFor(state);
}

function clickAt(x, y) {
  state.clicks++;
  if (state.panel === 'title') {
    if (inRect(x, y, BEGIN_RECT)) {
      state.panel = null; state.started = true; state.startedAt = performance.now();
      say('Locked in. Search the room — something small glints where it should not.', 'unlock');
    }
    return;
  }
  if (state.panel === 'win') {
    if (inRect(x, y, AGAIN_RECT)) { state = createState(); }
    return;
  }
  if (state.panel) {
    if (inRect(x, y, CLOSE_RECT)) { state.panel = null; sfx('click'); return; }
    if (state.panel === 'keypad') {
      const b = keypadButtons().find((k) => inRect(x, y, k));
      if (b) {
        if (b.label === 'C') { state.keypad = ''; sfx('click'); }
        else if (b.label === '⏎') trySafeCode();
        else if (state.keypad.length < 4) { state.keypad += b.label; sfx('beep'); }
      }
      return;
    }
    if (state.panel === 'dial') {
      const ring = dialRings().find((r) => Math.hypot(x - r.x, y - r.y) <= r.r);
      if (ring) {
        state.dial[ring.i] = (state.dial[ring.i] + 1) % SYMBOLS.length;
        state.dialTurns++; sfx('dial');
        say('Ring ' + (ring.i + 1) + ' clicks to ' + SYMBOLS[state.dial[ring.i]].toUpperCase() + '.', null);
        return;
      }
      if (inRect(x, y, KEY_TURN_RECT)) tryDoorKey();
      return;
    }
    return; // page panel: only the close button answers
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0 && state.inventory[slot]) {
    const item = state.inventory[slot];
    if (item === 'logPage' && state.selected === 'logPage') { state.panel = 'page'; sfx('page'); return; }
    state.selected = item; sfx('click');
    say(ITEMS[item].name + ' in hand. Now click where it belongs.', null);
    return;
  }
  const h = hotspotAt(x, y);
  if (h) searchRoom(h.id);
  else sfx('click');
}

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 720 / r.height };
}
canvas.addEventListener('pointermove', (ev) => {
  mouse = toCanvas(ev);
  hover = state.panel ? null : hotspotAt(mouse.x, mouse.y);
  canvas.style.cursor = hover || state.panel ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (ev) => { const p = toCanvas(ev); clickAt(p.x, p.y); });
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && state.panel && state.panel !== 'title') { state.panel = null; sfx('click'); }
  else if (ev.key === 'h' || ev.key === 'H') {
    if (state.started && !state.won) { state.hintsUsed++; say(hintFor(state), 'beep'); }
  } else if (ev.key === 'r' || ev.key === 'R') {
    if (state.started) { state = createState(); }
  } else if (state.panel === 'keypad' && /^[0-9]$/.test(ev.key)) {
    if (state.keypad.length < 4) { state.keypad += ev.key; sfx('beep'); }
  } else if (state.panel === 'keypad' && ev.key === 'Enter') trySafeCode();
  else if (state.panel === 'keypad' && ev.key === 'Backspace') state.keypad = state.keypad.slice(0, -1);
  else if (state.panel === 'title' && (ev.key === 'Enter' || ev.key === ' ')) clickAt(640, 496);
  else if (ev.key === 'Tab' && state.inventory.length) {
    ev.preventDefault(); // Tab cycles the inventory selection, keyboard-only play
    const i = state.inventory.indexOf(state.selected);
    state.selected = state.inventory[(i + 1) % state.inventory.length];
    say(ITEMS[state.selected].name + ' in hand. Now click where it belongs.', 'tick');
  }
});

// Screenshot staging: ?shot=1..4 renders real game states for the dossier.
function stageShot(n) {
  state.started = true; state.panel = null;
  state.inventory = ['brassKey', 'screwdriver', 'crank', 'logPage'];
  state.locks.drawer = true; state.selected = 'crank';
  state.elapsed = 184; state.clicks = 23;
  say('LOCK 1 open — crank and log page in hand. The telescope is waiting.', null);
  if (n >= 2) {
    state.crankFitted = true; state.beamOn = true; state.panel = 'keypad';
    state.keypad = '189'; state.selected = 'logPage'; state.elapsed = 261; state.clicks = 34;
    say('The moonbeam lit the chart. Now LOCK 2: which year does the room remember?', null);
  }
  if (n >= 3) {
    state.locks.safe = true; state.panel = 'dial'; state.keypad = '1897';
    state.inventory.push('silverKey', 'lens'); state.ventOpen = true;
    state.dial = [0, 1, 3]; state.selected = 'silverKey'; state.elapsed = 348; state.clicks = 47;
    say('Silver Star Key in hand. Set the dial to the chart order: MOON · COMET · STAR.', null);
  }
  if (n >= 4) {
    state.dial = [0, 1, 2]; state.locks.door = true; state.won = true; state.panel = 'win';
    state.elapsed = 427; state.clicks = 58; state.hintsUsed = 1;
    say('MOON · COMET · STAR — dawn pours in. You escaped the observatory!', null);
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(Math.min(4, Math.max(1, parseInt(shot, 10) || 1)));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state.started && !state.won && !shot) state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  drawRoom(ctx, state, hover, mouse, now / 1000);
  drawPanel(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing in a headless browser.
window.__observatory = { get state() { return state; }, clickAt };
