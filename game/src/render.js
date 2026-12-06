// The Vowel Thief — render.js
// Everything the player sees: which screen is up, the HUD, the clue, the
// word's tiles, the vowel buttons and the feedback banner. It reads Game and
// writes the DOM; it never changes a rule.

const Render = {
  el(id) {
    return document.getElementById(id);
  },

  show() {
    this.el('screen-title').style.display = Game.screen === 'title' ? 'flex' : 'none';
    this.el('screen-play').style.display = Game.screen === 'play' ? 'flex' : 'none';
    this.el('screen-end').style.display = Game.screen === 'end' ? 'flex' : 'none';
    if (Game.screen === 'title') this.drawTitle();
    if (Game.screen === 'play') this.drawPlay();
    if (Game.screen === 'end') this.drawEnd();
  },

  drawTitle() {
    this.el('best-line').textContent = Game.best > 0
      ? `BEST SCORE: ${Game.best}`
      : 'No case solved yet — be the first detective on the board.';
  },

  drawPlay() {
    const entry = Game.currentWord();
    this.el('hud-round').textContent = `WORD ${Game.at + 1} / ${WORDS_PER_CASE}`;
    this.el('hud-score').textContent = `SCORE ${Game.score}`;
    this.el('hud-streak').textContent = Game.streak > 1
      ? `STREAK ×${Game.streak}`
      : 'STREAK —';
    const hearts = [];
    for (let i = 0; i < HEARTS; i += 1) {
      hearts.push(i < Game.hearts ? '♥' : '♡');
    }
    const heartsEl = this.el('hud-hearts');
    heartsEl.textContent = hearts.join(' ');
    heartsEl.classList.toggle('low', Game.hearts === 1);
    this.el('clue').textContent = entry.c;
    this.buildTiles();
    this.drawTimer();
    this.drawFeedback();
    const hintBtn = this.el('hint-btn');
    hintBtn.disabled = Game.hintUsed || Game.filled.every((x) => x !== null);
    hintBtn.textContent = Game.hintUsed ? 'HINT USED' : `💡 HINT −${HINT_COST}`;
  },

  // The word as tiles: consonants printed, vowels as blanks to fill.
  buildTiles() {
    const entry = Game.currentWord();
    const box = this.el('tiles');
    box.innerHTML = '';
    for (let i = 0; i < entry.w.length; i += 1) {
      const tile = document.createElement('div');
      const slotIndex = Game.slots.indexOf(i);
      if (slotIndex === -1) {
        tile.className = 'tile consonant';
        tile.textContent = entry.w[i];
      } else {
        tile.className = 'tile blank';
        tile.textContent = Game.filled[slotIndex] || '';
        if (Game.filled[slotIndex]) tile.classList.add('filled');
        if (Game.selected === slotIndex) tile.classList.add('selected');
        tile.addEventListener('click', () => {
          Game.selectBlank(slotIndex);
          Render.drawPlay();
        });
      }
      box.appendChild(tile);
    }
  },

  drawTimer() {
    if (Game.screen !== 'play') return;
    const pct = Math.max(0, (Game.timeLeft / SECONDS_PER_WORD) * 100);
    const fill = this.el('timer-fill');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('low', Game.timeLeft <= 8);
    this.el('timer-text').textContent = `${Math.ceil(Game.timeLeft)}s`;
  },

  drawFeedback() {
    const box = this.el('feedback');
    const fb = Game.feedback;
    if (!fb) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    box.className = `feedback ${fb.kind}`;
    this.el('feedback-title').textContent = fb.title;
    this.el('feedback-detail').textContent = fb.detail || '';
    const nextBtn = this.el('next-btn');
    if (fb.next) {
      nextBtn.style.display = 'inline-block';
      nextBtn.textContent = fb.next === 'end' ? 'SEE THE VERDICT →' : 'NEXT WORD →';
    } else {
      nextBtn.style.display = 'none';
    }
  },

  drawEnd() {
    this.el('end-title').textContent = Game.won ? 'CASE CLOSED!' : 'THE THIEF ESCAPED…';
    this.el('end-title').className = Game.won ? 'won' : 'lost';
    this.el('end-story').textContent = Game.won
      ? 'Every vowel is back where it belongs. The dictionary is safe, detective — the Vowel Thief is behind bars.'
      : `You rescued ${Game.solved} of ${WORDS_PER_CASE} words. The thief slipped away with the rest — but the case is still open.`;
    this.el('stat-words').textContent = `${Game.solved} / ${WORDS_PER_CASE}`;
    this.el('stat-streak').textContent = `×${Game.bestStreak}`;
    this.el('stat-accuracy').textContent = `${Game.accuracy()}%`;
    this.el('stat-hints').textContent = String(Game.hintsUsed);
    this.el('end-score').textContent = `FINAL SCORE ${Game.score}`;
    this.el('end-best').textContent = Game.newBest
      ? `★ NEW BEST SCORE ★`
      : `BEST SCORE ${Game.best}`;
  },
};
