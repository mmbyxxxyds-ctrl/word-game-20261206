// The Vowel Thief — audio.js
// Every sound is a short WebAudio beep, made on the spot: no audio files,
// no network, nothing to load. The context is created on the first user
// gesture (browsers forbid sound before one), and every call is guarded so a
// browser without audio still plays fine.

const Sound = {
  enabled: true,
  ctx: null,

  ensure() {
    if (this.ctx) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    } catch (err) {
      this.ctx = null;
    }
  },

  tone(freq, seconds, type, gainValue, when) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + (when || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(gainValue || 0.12, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.05);
    } catch (err) {
      // A sound that cannot play is never a reason to stop the game.
    }
  },

  click() {
    this.tone(660, 0.06, 'triangle', 0.08);
  },
  place() {
    this.tone(520, 0.07, 'sine', 0.1);
  },
  correct() {
    this.tone(523, 0.12, 'sine', 0.12);
    this.tone(659, 0.12, 'sine', 0.12, 0.09);
    this.tone(784, 0.2, 'sine', 0.12, 0.18);
  },
  wrong() {
    this.tone(220, 0.16, 'sawtooth', 0.06);
    this.tone(174, 0.22, 'sawtooth', 0.06, 0.1);
  },
  hint() {
    this.tone(880, 0.09, 'sine', 0.09);
    this.tone(1174, 0.14, 'sine', 0.09, 0.08);
  },
  win() {
    const notes = [523, 659, 784, 1046];
    for (let i = 0; i < notes.length; i += 1) this.tone(notes[i], 0.22, 'sine', 0.12, i * 0.13);
  },
  lose() {
    const notes = [392, 330, 262, 196];
    for (let i = 0; i < notes.length; i += 1) this.tone(notes[i], 0.25, 'triangle', 0.1, i * 0.15);
  },
};
