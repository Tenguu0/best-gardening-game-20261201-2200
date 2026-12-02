// Tiny WebAudio synth for game sounds. No audio files, everything synthesised.
// Written fresh for this entry.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur = 0.25, gain = 0.08, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t0);
  }

  plant() { this.tone(320, 0.12, 'triangle', 0.1, 520); }
  water() { this.noise(0.3, 0.09); this.tone(500, 0.25, 'sine', 0.05, 240); }
  harvest() {
    this.tone(523, 0.1, 'triangle', 0.11);
    this.tone(659, 0.1, 'triangle', 0.11, null, 0.08);
    this.tone(784, 0.16, 'triangle', 0.12, null, 0.16);
  }
  coin() { this.tone(988, 0.09, 'square', 0.05); this.tone(1319, 0.14, 'square', 0.05, null, 0.07); }
  error() { this.tone(160, 0.18, 'sawtooth', 0.07, 110); }
  shoo() { this.tone(700, 0.08, 'square', 0.06, 1200); }
  day() {
    this.tone(392, 0.12, 'sine', 0.09);
    this.tone(523, 0.2, 'sine', 0.09, null, 0.1);
  }
  wilt() { this.tone(220, 0.3, 'sine', 0.08, 140); }
}
