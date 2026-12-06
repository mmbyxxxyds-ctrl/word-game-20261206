// The Vowel Thief — main.js
// Boot: fit the 1280x720 stage to the window, wire the buttons and the
// keyboard, run the clock, and stage a screenshot scene when the page is
// opened with ?shot=cover|play|solved|end&seed=N.

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function wireButtons() {
  document.getElementById('start-btn').addEventListener('click', () => {
    Sound.ensure();
    Sound.click();
    Game.startCase();
    Render.show();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    Sound.ensure();
    Sound.click();
    Game.startCase();
    Render.show();
  });
  document.getElementById('next-btn').addEventListener('click', () => {
    Sound.click();
    Game.advance();
    Render.show();
  });
  document.getElementById('hint-btn').addEventListener('click', () => {
    Game.useHint();
    Render.drawPlay();
  });
  document.getElementById('clear-btn').addEventListener('click', () => {
    Game.clearSelected();
    Render.drawPlay();
  });
  document.getElementById('sound-btn').addEventListener('click', (event) => {
    Sound.enabled = !Sound.enabled;
    event.currentTarget.textContent = Sound.enabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';
    if (Sound.enabled) Sound.click();
  });
  const vowelBox = document.getElementById('vowels');
  for (let i = 0; i < VOWELS.length; i += 1) {
    const button = document.createElement('button');
    button.className = 'vowel-btn';
    button.textContent = VOWELS[i];
    button.addEventListener('click', () => {
      Game.fillVowel(VOWELS[i]);
      Render.drawPlay();
    });
    vowelBox.appendChild(button);
  }
}

function wireKeyboard() {
  document.addEventListener('keydown', (event) => {
    if (Game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      Sound.ensure();
      Game.startCase();
      Render.show();
      return;
    }
    if (Game.screen === 'end' && event.key === 'Enter') {
      event.preventDefault();
      Sound.ensure();
      Game.startCase();
      Render.show();
      return;
    }
    if (Game.screen !== 'play') return;
    const key = event.key.toUpperCase();
    if (VOWELS.indexOf(key) !== -1 && key.length === 1) {
      Game.fillVowel(key);
      Render.drawPlay();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      Game.clearSelected();
      Render.drawPlay();
      return;
    }
    if (event.key === 'ArrowLeft') {
      Game.moveSelection(-1);
      Render.drawPlay();
      return;
    }
    if (event.key === 'ArrowRight') {
      Game.moveSelection(1);
      Render.drawPlay();
      return;
    }
    if (key === 'H') {
      Game.useHint();
      Render.drawPlay();
      return;
    }
    if (event.key === 'Enter' && Game.feedback && Game.feedback.next) {
      // Claim Enter: without this, a vowel/hint/clear button that still
      // has focus from a mouse click would ALSO fire its click, leaking
      // a vowel (or a hint) into the next word the advance opens.
      event.preventDefault();
      Game.advance();
      Render.show();
    }
  });
}

function boot() {
  Game.loadBest();
  wireButtons();
  wireKeyboard();
  fitStage();
  window.addEventListener('resize', fitStage);
  // The clock: ten ticks a second; Game.tick decides whether it runs.
  window.setInterval(() => {
    Game.tick(0.1);
    Render.drawTimer();
  }, 100);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
    stageShot(shot, seed);
    Render.show();
    return;
  }
  Game.screen = 'title';
  Render.show();
}

document.addEventListener('DOMContentLoaded', boot);
