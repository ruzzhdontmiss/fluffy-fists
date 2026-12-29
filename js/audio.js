// Synthesized Web Audio API arcade sound effects — zero external files needed.
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, endFreq, dur, type = 'sine', gainVal = 0.18, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  _noise(dur, gainVal = 0.15, filterFreq = 900) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    gain.gain.value = gainVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  click() {
    this._tone(520, 760, 0.07, 'triangle', 0.12);
  }

  whoosh() {
    this._noise(0.14, 0.14, 1400);
    this._tone(320, 140, 0.12, 'sine', 0.08);
  }

  hitLight() {
    this._noise(0.09, 0.22, 1100);
    this._tone(240, 90, 0.11, 'triangle', 0.22);
  }

  hitHeavy() {
    this._noise(0.18, 0.32, 750);
    this._tone(160, 48, 0.22, 'sawtooth', 0.24);
    this._tone(420, 180, 0.14, 'square', 0.1);
  }

  flyingZoom() {
    this._tone(260, 780, 0.22, 'sine', 0.16);
    this._noise(0.22, 0.16, 1800);
  }

  uppercutLaunch() {
    this._tone(220, 880, 0.25, 'triangle', 0.22);
    this._noise(0.14, 0.18, 1600);
  }

  superSlam() {
    this._tone(480, 920, 0.18, 'sine', 0.2);
    this._tone(140, 38, 0.45, 'sawtooth', 0.28, 0.18);
    this._noise(0.4, 0.35, 650);
  }

  block() {
    this._tone(680, 440, 0.08, 'square', 0.12);
  }

  jump() {
    this._tone(260, 520, 0.12, 'sine', 0.12);
  }

  roundStart() {
    this._tone(440, 440, 0.12, 'triangle', 0.18, 0);
    this._tone(554, 554, 0.12, 'triangle', 0.18, 0.13);
    this._tone(659, 880, 0.26, 'triangle', 0.22, 0.26);
  }

  ko() {
    this._tone(180, 45, 0.6, 'sawtooth', 0.3);
    this._noise(0.5, 0.35, 500);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, n * 1.02, 0.22, 'triangle', 0.18, idx * 0.11);
    });
  }
}

export const sound = new SoundEngine();
