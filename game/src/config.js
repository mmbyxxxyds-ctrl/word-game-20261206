// The Vowel Thief — config.js
// Every tuning number, colour and label in one place. The stage is a fixed
// 1280x720 logical area; the page scales it to the window, so no rule below
// depends on the screen size.

const STAGE = { width: 1280, height: 720 };

// The only letters the player ever places: the thief stole exactly these.
const VOWELS = ['A', 'E', 'I', 'O', 'U'];

const WORDS_PER_CASE = 10;
const HEARTS = 3;
const SECONDS_PER_WORD = 30;

const POINTS_BASE = 100;
const POINTS_STREAK = 25;
const POINTS_PER_SECOND = 5;
const HINT_COST = 40;

const BEST_KEY = 'vowel-thief.best';

const PALETTE = {
  backdrop: '#141428',
  panel: '#1e1e3a',
  panelEdge: '#34345e',
  ink: '#f4f1e8',
  muted: '#9a97b3',
  gold: '#f2c94c',
  goldDark: '#c9a227',
  tile: '#2a2a4d',
  tileEdge: '#4a4a7d',
  blank: '#17172e',
  correct: '#3ddc84',
  wrong: '#ff5a5a',
  clue: '#ffe9a8',
};
