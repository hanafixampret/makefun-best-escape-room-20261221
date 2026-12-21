# The Clockmaker's Observatory

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hanafixampret/makefun-best-escape-room-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hanafixampret/makefun-best-escape-room-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room escape game in a single frame: a moonlit observatory, three locks
that answer each other, and clues hiding in plain sight.

You wake locked inside the old clockmaker's observatory. The wall clock has
stopped, the telescope is missing its crank, and dawn is coming. Search the
room, fill your inventory, and open every lock before the light finds you:

1. **Lock 1 — the desk drawer.** A small brass key is hiding somewhere green.
2. **Lock 2 — the safe keypad.** Four digits, and the room itself remembers
   the year that matters. Read the brass plaques.
3. **Lock 3 — the door dial.** Three rotating symbol rings and a silver key.
   The star chart only tells the order once the telescope turns toward it.

Every object answers when clicked: drawers slide, the keypad beeps, dials
click with weight, and the moonbeam does the rest. Tiered hints (H) nudge
only when you ask, the timer counts your escape, and the whole room is drawn
and sounded procedurally — no libraries, no network, no assets.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome,
or open the file directly. Mouse explores and uses; keyboard helps:
`H` hint, `Esc` close a close-up, `0-9` type on the keypad, `R` restart.

## Layout

- `game/index.html` + `game/style.css` — the page shell
- `game/src/state.js` — puzzle state, hotspots, objectives, hints
- `game/src/room.js` — the procedural observatory, HUD and inventory
- `game/src/panels.js` — keypad, dial, log-page and title/win close-ups
- `game/src/audio.js` — WebAudio clicks, locks and chimes
- `game/src/main.js` — input, the puzzle chain, screenshot staging
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier
- `screenshots/` — four real renders of the game (`?shot=1` … `?shot=4`)

A full escape takes about five minutes; the Moon Lens behind the vent is
optional, for players who search everything. Your best time is the one
you remember — the room keeps no records and sends nothing anywhere.

MIT licensed; see `LICENSE`.
