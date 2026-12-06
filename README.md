[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=word-game-20261206)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mmbyxxxyds-ctrl/word-game-20261206/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=word-game-20261206)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mmbyxxxyds-ctrl/word-game-20261206/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=word-game-20261206)

# The Vowel Thief — a word-rescue caper

A small, complete, original word game that runs in a desktop browser from
static files, with no install and no network. Open `game/index.html` (or serve
`game/` with `node serve.ts` and open http://localhost:8080) and play.

## The twist

The Vowel Thief has stolen every vowel from the dictionary. Each word arrives
as a consonant skeleton plus a clue — and **you never type a whole word: you
only ever place vowels**. Click a blank, then tap A E I O U (or just type the
letter) to fill it. Fill every blank and the word is checked at once.

## Rules

- A case is 10 words: 3 easy, then 4 medium, then 3 hard.
- Each word gives you 30 seconds. Solve it for 100 points, plus 25 per word
  of your current streak, plus 5 per second left on the clock.
- A wrong set of vowels costs a heart and empties the blanks — the same word
  stays, so you can try the clue again. Running out of time costs a heart and
  the word is lost.
- You have 3 hearts. Solve all 10 words to close the case.
- A hint restores one vowel for 40 points, once per word.

## Controls

- Mouse: click a blank to select it, click a vowel button to fill it.
- Keyboard: A E I O U fill the selected blank, ← → move between blanks,
  ⌫ clears the selected blank, H takes a hint, Enter starts / advances.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own
code, staged by `game/src/shots.js` through the same rules a player uses
(`?shot=cover|play|solved|end&seed=7`): the cover with the rules, a case in
progress, a word just solved, and the closed case.

## Files

- `game/index.html` — the page: title, play and verdict screens.
- `game/style.css` — the noir detective-board look.
- `game/src/config.js` — tuning numbers and colours.
- `game/src/words.js` — the 82-word dictionary with its clues.
- `game/src/random.js` — the seeded random source behind every case.
- `game/src/game.js` — the rules: dealing, filling, checking, scoring, hearts.
- `game/src/render.js` — everything the player sees.
- `game/src/audio.js` — WebAudio beeps, made on the spot; no audio files.
- `game/src/shots.js` — the screenshot scenes.
- `game/src/main.js` — boot, buttons, keyboard, clock, scaling.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit.
