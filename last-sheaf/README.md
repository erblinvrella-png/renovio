# The Last Sheaf

A tower defence game for the browser. Ten stops on the road home, five kinds of
towers, twelve heroes, and a mini boss at the end of every stop.

The valley always leaves its last sheaf of wheat standing for the field spirit.
This year somebody sold it, and Rattlestraw, the Scarecrow King, has woken the
Husks. You bring the sheaf home and plant it again.

The names, characters, maps, pictures and music are original.

## Play

Open `index.html` in a browser. There is nothing to install or build, and it
works without a server or an internet connection.

| | Mouse and keyboard | Touch |
|---|---|---|
| Build or upgrade | click a mound or a tower | tap it, then tap the choice twice |
| Send the hero | click the hero or press `H`, then click the road (or just right-click the road) | tap the hero, then the road |
| Look closer | mouse wheel, drag to move | two fingers |
| Neighbours / Thundercloud | `1` / `2`, then click the road | tap the button, then the road |
| Hero ability | `Q` | tap the button |
| Next wave early, for extra coins | `N` | tap the horn |
| Speed / pause | `F` / `P` or space | buttons at the top right |

Progress is saved in the browser. To look at everything at once, switch on
"Open every stop and hero" in the settings.

## Where things are

| Folder | What is in it |
|---|---|
| `js/data/` | the numbers and texts: towers, heroes, enemies, maps, waves. Change the game here |
| `js/sim/` | the rules. Runs without a browser, 60 steps a second |
| `js/art/` | all pictures, drawn in code |
| `js/audio.js` | all music and sounds, made in code |
| `js/ui/`, `js/view.js`, `js/main.js`, `css/` | screens, drawing the battle, the main loop |
| `js/save.js` | the saved progress |
| `fonts/` | Grenze and Grenze Gotisch, with their licences (SIL Open Font License) |
| `tests/` | see below. Not needed to play |
| `tools/` | pages that show the pictures on their own. Not needed to play |

Common changes:

- **A level is too hard or too easy:** `hp` (enemy health), `coins` (start money)
  and `size` (crowd size) in `js/data/levels.js`.
- **Waves** are short texts in the same file. `neep 5 2 @7 r1` means five Neep
  Louts, two seconds apart, starting after seven seconds, on the second road.
- **Prices and strength of towers:** `js/data/towers.js`. **Heroes:** `js/data/heroes.js`.

## Tests

These need Node. The browser ones also need Playwright.

```
node tests/balance.js lives          computer players on every level and difficulty
node tests/balance.js heroes         all twelve heroes on the same levels
node tests/hands.js mouse            plays with real clicks and keys (also: touch, upright)
node tests/parade.js 1 2 3           runs whole levels in the browser and looks for errors
node tests/listen.js tunes           records the music and measures it (also: fx1, fx2)
```
