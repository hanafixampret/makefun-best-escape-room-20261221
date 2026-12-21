// Puzzle state for The Clockmaker's Observatory: three chained locks.
// Lock 1 desk drawer (brass key) -> crank + log page.
// Lock 2 safe keypad (year on the telescope plaque) -> silver star key.
// Lock 3 door dial (symbol order revealed by the moonbeam) + silver key.
export const SAFE_CODE = '1897';
export const DIAL_ORDER = ['moon', 'comet', 'star'];
export const SYMBOLS = ['moon', 'comet', 'star', 'sun'];
export const LOCK_NAMES = ['Desk Drawer', 'Safe Keypad', 'Door Dial'];
export const ROOM_YEAR = 1897; // engraved on the telescope plaque, in plain sight

export const ITEMS = {
  brassKey: { name: 'Brass Key', icon: 'key', tint: '#e8b64c' },
  screwdriver: { name: 'Screwdriver', icon: 'driver', tint: '#c96f4a' },
  crank: { name: 'Telescope Crank', icon: 'crank', tint: '#b8c4d4' },
  logPage: { name: 'Torn Log Page', icon: 'page', tint: '#e6d7ae' },
  silverKey: { name: 'Silver Star Key', icon: 'key', tint: '#dfe9f5' },
  lens: { name: 'Moon Lens', icon: 'lens', tint: '#9fd8e8' },
};

// Clickable regions of the single room, in canvas coordinates (1280x720).
export const HOTSPOTS = [
  { id: 'plant', x: 66, y: 430, w: 96, h: 150, label: 'Fern in a brass pot' },
  { id: 'shelf', x: 196, y: 150, w: 150, h: 300, label: 'Bookshelf' },
  { id: 'vent', x: 214, y: 470, w: 112, h: 66, label: 'Screwed wall vent' },
  { id: 'clock', x: 392, y: 108, w: 118, h: 170, label: 'Stopped wall clock' },
  { id: 'chart', x: 548, y: 118, w: 190, h: 150, label: 'Star chart painting' },
  { id: 'window', x: 782, y: 62, w: 196, h: 300, label: 'Arched window, full moon' },
  { id: 'telescope', x: 742, y: 330, w: 250, h: 220, label: 'Telescope (plaque: EST. 1897)' },
  { id: 'desk', x: 352, y: 420, w: 300, h: 150, label: 'Clockmaker desk — LOCK 1 drawer' },
  { id: 'safe', x: 66, y: 252, w: 112, h: 132, label: 'Iron safe — LOCK 2 keypad' },
  { id: 'globe', x: 676, y: 452, w: 74, h: 110, label: 'Celestial globe' },
  { id: 'door', x: 1046, y: 96, w: 190, h: 474, label: 'Exit door — LOCK 3 dial + keyhole' },
  { id: 'rug', x: 430, y: 578, w: 360, h: 62, label: 'Worn rug, curled corner' },
];

export function createState() {
  return {
    started: false, won: false, panel: 'title',
    inventory: [], selected: null,
    found: {}, locks: { drawer: false, safe: false, door: false },
    crankFitted: false, beamOn: false, ventOpen: false,
    keypad: '', dial: [0, 0, 0], dialTurns: 0,
    message: 'Click BEGIN, then search the room. Three locks stand between you and dawn.',
    objective: 'Search the room. Something small glints where it should not.',
    hintsUsed: 0, clicks: 0, startedAt: 0, elapsed: 0, shake: 0,
    stars: 0, messageAt: 0,
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
  state.selected = item;
}

export function objectiveFor(state) {
  if (state.won) return 'Escaped. The observatory keeps its secrets.';
  if (!has(state, 'brassKey') && !state.locks.drawer)
    return 'LOCK 1: the desk drawer needs a small key. Search anything green.';
  if (!state.locks.drawer) return 'LOCK 1: use the Brass Key on the desk drawer.';
  if (!state.crankFitted) return 'Fit the crank to the telescope and turn it toward the chart.';
  if (!state.beamOn) return 'Turn the fitted crank. Let the moon do the reading.';
  if (!state.locks.safe) return 'LOCK 2: four digits the room remembers.';
  if (!has(state, 'silverKey')) return 'Take what the safe was guarding.';
  return 'LOCK 3: dial to the chart order, turn the silver key.';
}

const HINTS = [
  'Hint: the fern pot is too tidy. Click it twice — something brass hides in the soil.',
  'Hint: the drawer gives up a crank and a log page. The telescope is missing exactly that crank.',
  'Hint: with the beam on the star chart, three symbols glow in order. Note them for the door.',
  'Hint: the safe code is a year, engraved in plain sight on the telescope plaque: EST. 1897.',
  'Hint: door dial, left to right: MOON, COMET, STAR. Then click the keyhole with the silver key.',
];

export function hintFor(state) {
  if (!state.locks.drawer && !has(state, 'brassKey')) return HINTS[0];
  if (!state.crankFitted) return HINTS[1];
  if (!state.beamOn) return HINTS[2];
  if (!state.locks.safe) return HINTS[3];
  return HINTS[4];
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
