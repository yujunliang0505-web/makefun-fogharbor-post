// Fogharbor Post — postAudio.js
// Every sound is synthesized live with WebAudio: harbour waves, gulls, the
// post-bike bell, the ferry horn, parcel chimes and the festival fanfare.
// No audio files, no network — the town sounds like itself.

'use strict';

const PostAudio = {
  ctx: null, master: null, muted: false, waveTimer: 0,
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  },
  tone(freq, dur, type, vol, slideTo, delay) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.16, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  },
  noise(dur, vol, filterFreq, delay) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = filterFreq || 600;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.08, t0 + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(this.master);
    src.start(t0);
  },
  // Ambient harbour wash, called from the game loop on a slow timer.
  update(dt) {
    if (!this.ctx || this.muted) return;
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.waveTimer = 3.4 + Math.random() * 2.4;
      this.noise(2.6, 0.045, 420);
      if (Math.random() < 0.4) this.gull();
    }
  },
  gull() { this.tone(1500, 0.32, 'sine', 0.035, 980); this.tone(1350, 0.26, 'sine', 0.028, 900, 0.34); },
  bell() { this.tone(2093, 0.5, 'triangle', 0.14); this.tone(2637, 0.42, 'triangle', 0.1, null, 0.09); },
  pickup() { this.tone(784, 0.14, 'triangle', 0.16); this.tone(1047, 0.2, 'triangle', 0.16, null, 0.1); },
  deliver() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.17, null, i * 0.09));
    this.bell();
  },
  horn() { this.tone(196, 0.9, 'sawtooth', 0.1, 185); this.tone(294, 0.9, 'sawtooth', 0.06, 277); },
  splash() { this.noise(0.5, 0.09, 900); },
  clockChime() { this.tone(660, 1.1, 'sine', 0.12); this.tone(440, 1.3, 'sine', 0.1, null, 0.45); },
  fanfare() {
    [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      this.tone(f, 0.5, 'triangle', 0.18, null, i * 0.16));
    this.horn(); this.clockChime();
  },
  step() { this.noise(0.07, 0.02, 500); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  },
};
