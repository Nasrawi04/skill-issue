/* ==========================================
   SOUND EFFECTS - generated in the browser, no audio files needed
   Use: GlobalAudio.play('win')
   ========================================== */
const GlobalAudio = {
  context: null,
  isMuted: localStorage.getItem('audioMuted') === 'true',

  // Each note: [frequency, start delay, length, volume, wave]
  sounds: {
    tick: [[900, 0, 0.03, 0.05, 'square']],
    card: [[420, 0, 0.05, 0.08, 'triangle']],
    start: [[330, 0, 0.1, 0.1, 'triangle'], [495, 0.1, 0.14, 0.1, 'triangle']],
    good: [[660, 0, 0.1, 0.1, 'triangle'], [880, 0.09, 0.16, 0.1, 'triangle']],
    bad: [[220, 0, 0.16, 0.1, 'sawtooth'], [160, 0.14, 0.26, 0.1, 'sawtooth']],
    win: [[523, 0, 0.14, 0.12, 'triangle'], [659, 0.12, 0.14, 0.12, 'triangle'], [784, 0.24, 0.14, 0.12, 'triangle'], [1047, 0.36, 0.4, 0.12, 'triangle']],
    lose: [[392, 0, 0.22, 0.1, 'sawtooth'], [370, 0.22, 0.22, 0.1, 'sawtooth'], [349, 0.44, 0.22, 0.1, 'sawtooth'], [311, 0.66, 0.55, 0.1, 'sawtooth']]
  },

  // Browsers only allow sound after the player has clicked or pressed something
  unlock() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!this.context && AudioContext) this.context = new AudioContext();
    if (!this.context) return;
    if (this.context.state === 'running') this.startMusic();
    else this.context.resume().then(() => this.startMusic()).catch(() => {}); // not a real tap yet
  },

  startMusic() {
    if (window.GameMusic) window.GameMusic.start();
  },

  play(name) {
    const ctx = this.context;
    if (this.isMuted || !ctx || ctx.state !== 'running') return;
    if (window.GameMusic && ['win', 'lose', 'good', 'bad'].includes(name)) window.GameMusic.duck();
    this.sounds[name].forEach(([frequency, delay, length, volume, wave]) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length);
    });
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('audioMuted', String(this.isMuted));
    if (!window.GameMusic) return;
    if (this.isMuted) window.GameMusic.stop();
    else window.GameMusic.start();
  }
};
window.GlobalAudio = GlobalAudio;

// Phones only count the end of a tap, so pointerdown alone is not enough
['pointerdown', 'touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, () => GlobalAudio.unlock(), true));

// Show the saved mute choice on the floating button
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('audioToggle');
  if (toggle) toggle.checked = GlobalAudio.isMuted;
});
