# Goblins at the Gate

A tower defence game for the browser. Fifteen levels, an endless dungeon, twelve
kinds of towers of which five come along to each battle, eight powers, fifteen heroes
who grow stronger from battle to battle, 38 kinds of enemies (nine of them fly), and a
boss at the end of every level.

Goblins, orcs, wolves and giants march on the castle. You build towers beside
the road, send swordsmen to hold it, and lead a hero from Southfold Road to the
Ashen Beacon. That is only half of the story: the goblins were running away from
something, and the road goes on below the ground.

The look is a fantasy comic with a dark edge: bold ink, clear colours, towers seen
from above with their crew on top, and skulls, fires and eyes in the dark where the
enemy comes from.

The names, characters, maps, pictures, story and music are original.

## Play

Open `index.html` in a browser. There is nothing to install or build, and it
works without a server or an internet connection.

| | Mouse and keyboard | Touch |
|---|---|---|
| Build or upgrade | click a building spot or a tower | tap it, then tap the choice twice |
| Start the next wave (early for extra coins) | click the skull at the start of the road, or `N` | tap the skull twice |
| Send the hero | click the hero or press `H`, then click the road (or just right-click the road) | tap the hero, then the road |
| Hero ability | `Q` | tap the button |
| The three powers you took along | `1`, `2`, `3`, then click the spot (some need none) | tap the button, then the spot |
| Look closer | mouse wheel, drag to move | two fingers |
| Speed / pause | `F` / `P` or space | buttons at the top right |

Progress is saved in the browser; saves of older versions are taken over. To look
at everything at once, switch on "Open every level and hero" in the settings.

## The towers

There are twelve kinds, all open from the start. Before every battle you choose five
of them; the game suggests five that suit the enemies of that level.

| Tower | What it does | Top level, one of two |
|---|---|---|
| Archer Tower | fast arrows, reaches flyers | Hawk's Nest, Volley Tower |
| Barracks | three swordsmen who hold the road | Royal Shieldguard, Greatswords |
| Magic Tower | ignores armour, reaches flyers | Star-Caller, Storm Spire |
| Gunpowder Tower | big blasts on the ground | Rocket Battery (also hits flyers), Fire Mortar |
| Frost Spire | slows and freezes, reaches flyers | Winter's Heart, Ice Lance |
| Ballista | giant bolts through a whole row, very far, reaches flyers | Dragonslayer, Scorpion Battery |
| Quake Hammer | shakes the ground all around it and stuns | Earthshaker, Doom Bell |
| Dragon Furnace | a breath of fire over everyone in front of it, reaches flyers | Hellmouth, Phoenix Nest |
| Thornwood | roots that hold and poison | Strangler, Deathcap Ring |
| Bone Crypt | whoever falls near it gets up again and fights for you | Bone Lord, Soul Well |
| Griffin Roost | griffins that hunt far and wide, best against flyers | Storm Riders, Griffin King |
| War Drums | towers nearby work faster, soldiers hit harder | War Horn, Banner of Dawn |

Each top level has two abilities of its own, bought in three steps. Stars won in the
levels buy lasting upgrades: five steps for every kind of tower, two of them with a choice.

## The powers

Eight powers, three of which come along to a battle: Militia, Fire Rain, Killing Frost,
Thunderstorm, Light of Dawn, Stone Wall, Horn of the King and North Wind. They are learned
and improved with runes, which won battles and dungeon floors bring. Every power has five
levels, and levels three and five are a choice between two ways.

## The heroes

Three are there from the start, ten join after a won level, one comes for twelve
stars, and one waits in the dungeon. They keep what they learn: a hero can reach
level 15, gets better gear at levels 4 and 8, and every level brings a point to train
one of four skills in the hall of heroes. At levels 3, 6, 9 and 12 a hero picks one of two
talents. Points and talents can be taken back at any time. Heroes who stay at home learn
too, only more slowly.

## The Endless Stair

The dungeon without an end, open as soon as level 1 is won. Every floor is another
cave with other enemies, some floors change the rules, and every fifth has a boss.
After each floor you take one of three treasures along. Lives do not come back by
themselves. The run is kept when you close the game.

## Where things are

| Folder | What is in it |
|---|---|
| `js/data/` | the numbers and texts: towers, star upgrades, powers, heroes, talents, enemies, maps, waves, dungeon, story. Change the game here |
| `js/sim/` | the rules. Runs without a browser, 60 steps a second |
| `js/art/` | all pictures. Figures, ground, effects, comics and icons are drawn in code; towers, trees, houses and the castle are painted pictures in `pics-towers.js`, `pics-arsenal.js` (loaded before the first battle) and `pics-land.js`; `coats/` holds painted surfaces for the figures |
| `js/audio.js` | all music and sounds, made in code |
| `js/actor.js`, `js/dolls.js`, `js/art/puppet.js` | how figures move: every joint anew on every picture of the screen, soft changes from one movement into the next, cloth that swings on |
| `js/view.js`, `js/motion.js`, `js/effects.js`, `js/sights.js`, `js/deaths.js`, `js/weather.js` | drawing the battle: hits and magic, powers, how everybody falls, fog, rain and things in the dark |
| `js/ui/`, `js/main.js`, `css/` | the screens and the main loop |
| `js/save.js` | the saved progress |
| `fonts/` | Piedra and Alegreya Sans, with their licences (SIL Open Font License) |
| `tests/` | see below. Not needed to play |

Common changes:

- **A level is too hard or too easy:** `hp` (enemy health), `coins` (start money)
  and `size` (crowd size) in `js/data/levels.js`.
- **Waves** are short texts in the same file. `goblin 5 2 @7 r1` means five
  goblins, two seconds apart, starting after seven seconds, on the second road.
- **The five towers the game suggests** for a level: `five` in the same file.
- **Prices and strength of towers:** `js/data/towers.js`. **Heroes:** `js/data/heroes.js` and
  `js/data/talents.js`. **Powers:** `js/data/powers.js`. **Star upgrades:** `js/data/stars.js`.
- **The dungeon:** rooms, treasures and omens in `js/data/dungeon.js`.
- **What people say:** `js/data/story.js`.
- After redrawing a figure, run `node tests/edges.js write`. It measures the
  figures again, so that no sword or hat is cut off.

## Where the painted pictures come from

The towers and the scenery were painted with the open picture model FLUX.2 [klein] 4B
by Black Forest Labs (Apache License 2.0), from descriptions written for this game.
Afterwards they were cut out, cleaned and taken apart, so that flags, lanterns, fires,
smoke and gun barrels can move. They sit inside two script files, so that the game
still runs from a folder without a server.

Soldiers, heroes, enemies and bosses are drawn in code, joint by joint, which is why
they can move so much. Many of them wear a painted surface on top: the same picture
model painted over sheets with their loose parts (a head, an arm, a shield), and the
game lays these pieces over the moving joints. The sheets are in `js/art/coats/` and are
loaded only when somebody needs them; `book.js` says who has one, and everybody else is
shown the way the code draws them. `js/art/sun.js` says who gets more light.

## Tests

These need Node. The second group also needs Playwright.

```
node tests/tidy.js                   slips that still parse, files the page forgot
node tests/rules.js                  towers, abilities, heroes and enemies do what their texts promise
node tests/arms.js                   the same for the newer towers, the star upgrades, the powers and the talents
node tests/springs.js                no figure comes apart, however unevenly the pictures come
node tests/stair.js                  the same for the endless dungeon
node tests/saves.js 6000             thousands of damaged saves (also in the browser: pages <seed> <seconds>)
node tests/balance.js lives          computer players on every level and difficulty (also: heroes, people, kinds)
node tests/depth.js runs             how deep computer players get in the dungeon

node tests/start.js                  does it start without storage, sound, letters or some of the pictures
node tests/hands.js mouse            plays with real clicks and keys (also: touch, upright)
node tests/pages.js                  every button on the pages for towers, powers, stars and heroes
node tests/sizes.js                  does everything fit, in 26 windows from a small phone to a wide screen
node tests/sizes.js sweep            the same for the sheets and maps in 477 window sizes
node tests/sizes.js turn             opens everything on a phone and turns the phone
node tests/contrast.js               can every word be read on what is behind it
node tests/overlap.js                does anything in a battle cover something else, menus on every spot too (also: floors)
node tests/monkey.js 1 60 mouse all  presses whatever it finds for a minute, in no order
node tests/parade.js levels 1 2 3    plays whole levels in the browser and looks for errors
node tests/parade.js cast 0 5        heroes 1 to 5, every tower and every enemy (also: stair, talks)
node tests/smooth.js                 do figures move evenly, does the picture stay fast
node tests/edges.js                  is anything cut off at the edge of its picture, do gun barrels and shots meet
node tests/cover.js                  does scenery hide a road or a building spot
node tests/listen.js tunes           records the music and measures it (also: fx)
```

`hands.js`, `sizes.js`, `monkey.js` and `saves.js pages` also play in Firefox and in
WebKit, the engine inside Safari: see the top of `tests/browser.js`. With `CALM=1`
in front they play as somebody who has asked the device for little movement. All of
them also report whatever the game tries to draw or place at "not a number", which a
browser would silently leave out.
