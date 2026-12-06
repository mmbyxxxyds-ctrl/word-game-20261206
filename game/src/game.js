// The Vowel Thief — game.js
// The rules, and nothing but the rules: dealing a case, filling blanks,
// checking a word, scoring, hearts, the clock, hints, and ending the case.
// It never touches the DOM; render.js reads this state and draws it.

const Game = {
  screen: 'title', // 'title' | 'play' | 'end'
  seed: 1,
  caseWords: [],
  at: 0,
  slots: [], // positions of the vowels in the current word
  filled: [], // what the player put in each slot (null or a vowel)
  selected: 0,
  hintUsed: false,
  score: 0,
  streak: 0,
  bestStreak: 0,
  hearts: HEARTS,
  solved: 0,
  guesses: 0,
  hintsUsed: 0,
  timeLeft: SECONDS_PER_WORD,
  frozen: false, // true while a screenshot scene holds the clock still
  feedback: null, // { kind, title, detail, next } — next: 'word' | 'end' | null
  won: false,
  newBest: false, // set by endCase: true only when this case beat the old best
  best: 0,

  loadBest() {
    try {
      this.best = Number(window.localStorage.getItem(BEST_KEY)) || 0;
    } catch (err) {
      this.best = 0;
    }
  },

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch (err) {
      // A best score that cannot be stored is never a reason to stop the game.
    }
  },

  // A case is 3 easy words, then 4 medium, then 3 hard, shuffled by seed.
  dealCase(seed) {
    const rng = makeRng(seed);
    return rng
      .shuffle(WORDS.easy)
      .slice(0, 3)
      .concat(rng.shuffle(WORDS.medium).slice(0, 4))
      .concat(rng.shuffle(WORDS.hard).slice(0, 3));
  },

  startCase(seed) {
    this.seed = seed == null ? (Date.now() % 2147483647) | 0 : seed;
    this.caseWords = this.dealCase(this.seed);
    this.at = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hearts = HEARTS;
    this.solved = 0;
    this.guesses = 0;
    this.hintsUsed = 0;
    this.won = false;
    this.screen = 'play';
    this.setupWord();
  },

  currentWord() {
    return this.caseWords[this.at];
  },

  setupWord() {
    const word = this.currentWord().w;
    this.slots = [];
    for (let i = 0; i < word.length; i += 1) {
      if (VOWELS.indexOf(word[i]) !== -1) this.slots.push(i);
    }
    this.filled = this.slots.map(() => null);
    this.selected = 0;
    this.hintUsed = false;
    this.timeLeft = SECONDS_PER_WORD;
    this.feedback = null;
  },

  selectBlank(i) {
    if (this.screen !== 'play') return;
    if (i < 0 || i >= this.slots.length) return;
    if (this.feedback && this.feedback.next) return;
    this.selected = i;
    Sound.click();
  },

  moveSelection(dir) {
    if (this.screen !== 'play') return;
    if (this.feedback && this.feedback.next) return;
    const n = this.slots.length;
    this.selected = (this.selected + dir + n) % n;
  },

  fillVowel(v) {
    if (this.screen !== 'play') return;
    if (this.feedback && this.feedback.next) return;
    if (this.feedback) this.feedback = null; // a new keystroke dismisses a banner
    this.filled[this.selected] = v;
    Sound.place();
    const next = this.filled.findIndex((x) => x === null);
    if (next === -1) {
      this.checkWord();
      return;
    }
    this.selected = next;
  },

  clearSelected() {
    if (this.screen !== 'play') return;
    if (this.feedback && this.feedback.next) return;
    if (this.feedback) this.feedback = null;
    this.filled[this.selected] = null;
    Sound.click();
  },

  // A hint restores one vowel and costs points; one hint per word.
  useHint() {
    if (this.screen !== 'play') return;
    if (this.feedback && this.feedback.next) return;
    if (this.hintUsed) return;
    if (this.filled.every((x) => x !== null)) return;
    const target = this.filled[this.selected] === null
      ? this.selected
      : this.filled.findIndex((x) => x === null);
    const word = this.currentWord().w;
    this.filled[target] = word[this.slots[target]];
    this.hintUsed = true;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - HINT_COST);
    Sound.hint();
    this.feedback = {
      kind: 'hint',
      title: `Hint: one vowel restored (−${HINT_COST})`,
      detail: '',
      next: null,
    };
    const next = this.filled.findIndex((x) => x === null);
    if (next === -1) {
      this.checkWord();
      return;
    }
    this.selected = next;
  },

  checkWord() {
    const entry = this.currentWord();
    this.guesses += 1;
    const right = this.slots.every((pos, i) => this.filled[i] === entry.w[pos]);
    if (right) {
      const timeBonus = Math.ceil(this.timeLeft) * POINTS_PER_SECOND;
      const streakBonus = this.streak * POINTS_STREAK;
      const points = POINTS_BASE + streakBonus + timeBonus;
      this.score += points;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.solved += 1;
      Sound.correct();
      this.feedback = {
        kind: 'correct',
        title: `Correct! +${points}`,
        detail: `${entry.w} — ${entry.c}`,
        next: this.solved >= WORDS_PER_CASE ? 'end' : 'word',
      };
    } else {
      this.hearts -= 1;
      this.streak = 0;
      Sound.wrong();
      this.filled = this.slots.map(() => null);
      this.selected = 0;
      this.feedback = {
        kind: 'wrong',
        title: 'Not quite — those vowels are wrong.',
        detail: this.hearts > 0
          ? 'The blanks are empty again. Read the clue and try once more.'
          : 'That was your last heart.',
        next: this.hearts <= 0 ? 'end' : null,
      };
    }
  },

  onTimeout() {
    const word = this.currentWord().w;
    this.hearts -= 1;
    this.streak = 0;
    Sound.wrong();
    const lastWord = this.at >= WORDS_PER_CASE - 1;
    this.feedback = {
      kind: 'timeout',
      title: `Time ran out! The word was ${word}.`,
      detail: lastWord
        ? 'That was the last word of the case.'
        : 'The thief keeps that one. On to the next word.',
      next: this.hearts <= 0 || lastWord ? 'end' : 'word',
    };
  },

  // The clock: called every 0.1 s by main.js. It holds while the player reads
  // a banner that waits on the Next button, and while a scene is frozen.
  tick(dt) {
    if (this.screen !== 'play' || this.frozen) return;
    if (this.feedback && this.feedback.next) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.onTimeout();
    }
  },

  // The Next button after a correct word, a timeout, or a lost case.
  advance() {
    if (!this.feedback || !this.feedback.next) return;
    if (this.feedback.next === 'end') {
      this.endCase();
      return;
    }
    this.at += 1;
    if (this.at >= this.caseWords.length) {
      this.endCase();
      return;
    }
    this.setupWord();
  },

  endCase() {
    this.screen = 'end';
    this.won = this.solved >= WORDS_PER_CASE;
    // A tie with the old best is not a new best: record it before best moves.
    this.newBest = this.score > 0 && this.score > this.best;
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest();
    }
    if (this.won) Sound.win();
    else Sound.lose();
  },

  accuracy() {
    if (this.guesses === 0) return 100;
    return Math.round((100 * this.solved) / this.guesses);
  },
};
