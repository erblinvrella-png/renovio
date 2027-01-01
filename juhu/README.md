# Juhu

A dating app for adults. You swipe through people, send up to 20 matches a day for free, chat, and meet others in open rooms. Pro costs €15 for 30 days and ends by itself.

This is a preview. It runs completely on its own: no server, no account, no internet. Everyone in it is made up.

## Open it

Open `juhu.html` in a browser. That one file is the whole app, so you can also send it to a phone.

`index.html` is the same app in separate files, for working on it.

## Change something

| What | Where |
| --- | --- |
| Name, price, matches per day, minimum age, colours, "Look around first" on or off | `js/config.js` |
| Every word, in English and German | `js/text.js` |
| The sample people and rooms | `js/sample.js` |

After a change, pack the single file again with `node tools/build.mjs`.

If you change the name, also change it in `index.html`, in `app.webmanifest`, and in the two places where "Juhu!" is a cheer (`match_word` and `re_juhu` in `js/text.js`).

## How it is built

Plain HTML, CSS and JavaScript, nothing to install.

- `js/rules.js`: who may do what. 20 a day until midnight, 18 and over, Pro, undo, blocking, reporting.
- `js/meet.js`, `rooms.js`, `chats.js`, `me.js`, `welcome.js`, `person.js`: the screens.
- `js/ui.js`, `field.js`, `physics.js`: shared parts, and the circles that bump into each other.
- `js/sim.js`: makes the sample people answer. It goes, together with `js/sample.js` and "Preview tools" in Me, when real people join.

What you do in the preview is saved only in your own browser. "Start over" in Me deletes it.

## Not in it yet

These need a connection to something outside the app:

- real members with accounts
- payment for Pro (the button only switches Pro on in the preview)
- an age check with ID or selfie (right now the app trusts the birthday)
- someone who reads the reports
- live video in rooms (they are text only)

With real members, a server has to count the 20 matches and check Pro. In the preview, the browser does both.

## Tests

- `node --test tests/*.test.js` checks the rules, the texts and the physics.
- `node tools/build.mjs && node tests/browser.mjs` tries every flow in a real browser and checks every screen at eight sizes in both languages. It needs Playwright with Chromium.

## Photos and fonts

The photos are from Pexels and free to use ([licence](https://www.pexels.com/license/)). They were chosen so that no face can be recognised. They are for the preview only and are listed in `img/SOURCES.md`. The fonts Anybody and Figtree are under the SIL Open Font License, see `fonts/`.
