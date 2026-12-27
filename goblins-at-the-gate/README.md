# Goblins at the Gate

A tower defence game for the browser. Ten levels, five kinds of towers, twelve
heroes, thirty kinds of enemies (six of them fly), and a mini boss at the end of
every level.

Goblins, orcs, wolves and giants march on the castle. You build towers beside
the road, send swordsmen to hold it, and lead a hero from Southfold Road to the
Ashen Beacon, where the Hollow King is waiting.

The names, characters, maps, pictures and music are original.

## Play

Open `index.html` in a browser. There is nothing to install or build, and it
works without a server or an internet connection.

| | Mouse and keyboard | Touch |
|---|---|---|
| Build or upgrade | click a building spot or a tower | tap it, then tap the choice twice |
| Start the next wave (early for extra coins) | click the skull at the start of the road, or `N` | tap the skull twice |
| Send the hero | click the hero or press `H`, then click the road (or just right-click the road) | tap the hero, then the road |
| Hero ability | `Q` | tap the button |
| Fire Rain / Militia | `1` / `2`, then click the spot | tap the button, then the spot |
| Look closer | mouse wheel, drag to move | two fingers |
| Speed / pause | `F` / `P` or space | buttons at the top right |

Progress is saved in the browser. To look at everything at once, switch on
"Open every level and hero" in the settings.

## The towers

| Tower | What it does | Top level, one of two |
|---|---|---|
| Archer Tower | fast arrows, reaches flyers | Hawk's Nest, Volley Tower |
| Barracks | three swordsmen who hold the road | Royal Shieldguard, Greatswords |
| Magic Tower | ignores armour, reaches flyers | Star-Caller, Storm Spire |
| Gunpowder Tower | big blasts on the ground | Rocket Battery (also hits flyers), Fire Mortar |
| Alchemist Tower | acid that eats armour and slows, reaches flyers | Plague Vats, Elixir Works |

Each top level has two abilities of its own, bought in three steps.

## Where things are

| Folder | What is in it |
|---|---|
| `js/data/` | the numbers and texts: towers, heroes, enemies, maps, waves. Change the game here |
| `js/sim/` | the rules. Runs without a browser, 60 steps a second |
| `js/art/` | all pictures, drawn in code |
| `js/audio.js` | all music and sounds, made in code |
| `js/ui/`, `js/view.js`, `js/effects.js`, `js/main.js`, `css/` | screens, drawing the battle, the main loop |
| `js/save.js` | the saved progress |
| `fonts/` | Skranji and Alegreya Sans, with their licences (SIL Open Font License) |
| `tests/` | see below. Not needed to play |

Common changes:

- **A level is too hard or too easy:** `hp` (enemy health), `coins` (start money)
  and `size` (crowd size) in `js/data/levels.js`.
- **Waves** are short texts in the same file. `goblin 5 2 @7 r1` means five
  goblins, two seconds apart, starting after seven seconds, on the second road.
- **Prices and strength of towers:** `js/data/towers.js`. **Heroes:** `js/data/heroes.js`.

## Tests

These need Node. All but the first two also need Playwright.

```
node tests/rules.js                  towers, abilities, heroes and enemies do what their texts promise
node tests/balance.js lives          computer players on every level and difficulty (also: heroes)
node tests/hands.js mouse            plays with real clicks and keys (also: touch, upright)
node tests/parade.js levels 1 2 3    plays whole levels in the browser and looks for errors
node tests/parade.js cast 0 4        heroes 1 to 4, every tower and every enemy in one battle
node tests/listen.js tunes           records the music and measures it (also: fx)
```
