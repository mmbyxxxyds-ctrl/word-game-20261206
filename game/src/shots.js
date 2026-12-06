// The Vowel Thief — shots.js
// The screenshot scenes behind ?shot=cover|play|solved|end. Each one plays
// the real rules forward from a fresh case for a fixed seed, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame. No state here is drawn any other way than a player would reach.

function fillCurrentWordCorrectly() {
  const entry = Game.currentWord();
  for (let i = 0; i < Game.slots.length; i += 1) {
    Game.fillVowel(entry.w[Game.slots[i]]);
  }
}

// Solve `count` words through the real path, advancing after each one.
function solveRounds(count) {
  for (let i = 0; i < count; i += 1) {
    fillCurrentWordCorrectly();
    Game.advance();
  }
}

/**
 * Set the game to the named scene (cover, play, solved or end; any other
 * name is the cover) for a seed, with the clock frozen so the frame is
 * deterministic. Sounds stay off: a screenshot makes no noise.
 */
function stageShot(name, seed) {
  Sound.enabled = false;
  Game.frozen = true;
  Game.loadBest();
  if (name === 'play') {
    Game.startCase(seed);
    solveRounds(3);
    // Round 4, one blank filled: a case in progress.
    const entry = Game.currentWord();
    Game.fillVowel(entry.w[Game.slots[0]]);
    Game.timeLeft = 18;
    return;
  }
  if (name === 'solved') {
    Game.startCase(seed);
    solveRounds(3);
    // Round 4, just solved: the Correct banner is a resting state.
    // Set the clock BEFORE solving: the banner's points are computed from
    // the seconds left at solve time, so the frame must show the same
    // number the banner was scored from (24s -> +295), not 30s.
    Game.timeLeft = 24;
    fillCurrentWordCorrectly();
    return;
  }
  if (name === 'end') {
    Game.startCase(seed);
    solveRounds(WORDS_PER_CASE);
    Game.advance(); // the last Correct banner leads to the verdict
    return;
  }
  Game.screen = 'title';
}
