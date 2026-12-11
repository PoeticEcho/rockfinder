const SFX = {
  ctx: null,
  muted: false,
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  },
  noise(dur, vol = 0.08, filterFreq = 1800, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
  },
  play(kind) {
    if (this.muted) return;
    if (kind === 'magnify') {
      this.tone(440, 0.12, 'sine', 0.1, 0);
      this.tone(660, 0.16, 'sine', 0.1, 0.08);
    } else if (kind === 'hardness_scratch') {
      this.noise(0.28, 0.09, 2600);
    } else if (kind === 'hardness_break') {
      this.noise(0.15, 0.14, 1200);
      this.tone(180, 0.18, 'sawtooth', 0.1, 0.04);
    } else if (kind === 'magnet_yes') {
      this.tone(520, 0.07, 'triangle', 0.14, 0);
      this.tone(880, 0.1, 'square', 0.08, 0.06);
    } else if (kind === 'magnet_no') {
      this.tone(280, 0.14, 'sine', 0.07, 0);
    } else if (kind === 'acid_fizz') {
      this.noise(0.85, 0.1, 3400);
    } else if (kind === 'acid_no') {
      this.tone(360, 0.1, 'sine', 0.06, 0);
    } else if (kind === 'hammer') {
      this.tone(110, 0.12, 'triangle', 0.18);
      this.noise(0.12, 0.16, 1250);
    } else if (kind === 'rock_crack') {
      this.noise(0.075, 0.22, 2700, 0.025);
      this.noise(0.13, 0.13, 1250, 0.10);
      this.noise(0.15, 0.055, 4800, 0.17);
    } else if (kind === 'metal_flatten') {
      this.tone(340, 0.12, 'triangle', 0.10, 0.025);
      this.noise(0.08, 0.07, 1850, 0.05);
    } else if (kind === 'diamond_snap') {
      this.tone(720, 0.08, 'square', 0.12, 0);
      this.tone(240, 0.25, 'sawtooth', 0.14, 0.08);
    } else if (kind === 'streak') {
      this.noise(0.32, 0.08, 2200);
    } else if (kind === 'splash') {
      this.noise(0.18, 0.08, 2550, 0.17);
      this.tone(195, 0.19, 'sine', 0.10, 0.18);
    } else if (kind === 'correct') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.14, i * 0.09));
    } else if (kind === 'incorrect') {
      this.tone(240, 0.18, 'sawtooth', 0.1, 0);
      this.tone(195, 0.28, 'sawtooth', 0.1, 0.14);
    } else if (kind === 'click') {
      this.tone(600, 0.04, 'sine', 0.06, 0);
    }
  }
};

export { SFX };
