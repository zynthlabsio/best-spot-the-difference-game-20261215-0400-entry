/* audio.js — every sound is synthesized with the Web Audio API.
   No audio files ship with the game: the chime, the thunk, the tick and the
   little music-box loop are all oscillators, filters and envelopes built
   here, so the game stays a handful of static files with no network. */

const NOTE_FREQUENCIES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
  A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
  F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5,
  D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0,
};

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicGain = null;
    this.enabled = true;
    this.musicOn = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.noiseBuffer = null;
  }

  /** Create the AudioContext lazily, on the first user gesture. */
  ensureContext() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.context.destination);
      this.musicGain = this.context.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.master);
      const length = Math.floor(this.context.sampleRate * 0.5);
      this.noiseBuffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      return true;
    } catch (err) {
      this.context = null;
      return false;
    }
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on) this.stopMusic();
    else if (this.musicOn) this.startMusic();
  }

  isEnabled() {
    return this.enabled;
  }

  /** One oscillator note with an exponential decay envelope. */
  tone(freq, opts) {
    if (!this.enabled || !this.ensureContext()) return;
    const o = opts || {};
    const type = o.type || 'sine';
    const dur = o.duration || 0.25;
    const vol = o.volume == null ? 0.5 : o.volume;
    const when = o.when || 0;
    const slideTo = o.slideTo || null;
    const dest = o.music ? this.musicGain : this.master;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Filtered noise burst (paper rustle, soft thud, sparkle wash). */
  noise(opts) {
    if (!this.enabled || !this.ensureContext()) return;
    const o = opts || {};
    const dur = o.duration || 0.2;
    const vol = o.volume == null ? 0.3 : o.volume;
    const freq = o.frequency || 1200;
    const q = o.q || 1;
    const when = o.when || 0;
    const t0 = this.context.currentTime + when;
    const src = this.context.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = o.filterType || 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  /** The satisfying find chime: a bright major arpeggio up. */
  playFound(combo) {
    const steps = combo >= 5 ? 5 : combo >= 3 ? 4 : 3;
    const base = ['E5', 'G5', 'B5', 'D6', 'E6'];
    for (let i = 0; i < steps; i += 1) {
      this.tone(NOTE_FREQUENCIES[base[i]], { type: 'sine', duration: 0.34, volume: 0.5, when: i * 0.055 });
      this.tone(NOTE_FREQUENCIES[base[i]] * 2, { type: 'triangle', duration: 0.2, volume: 0.12, when: i * 0.055 });
    }
    this.noise({ duration: 0.25, volume: 0.08, frequency: 5200, when: 0.02 });
  }

  /** A dull low thunk for a wrong click. */
  playMiss() {
    this.tone(140, { type: 'triangle', duration: 0.22, volume: 0.5, slideTo: 70 });
    this.noise({ duration: 0.12, volume: 0.2, frequency: 300, filterType: 'lowpass' });
  }

  /** Soft paper tick for the last ten seconds. */
  playTick() {
    this.tone(980, { type: 'square', duration: 0.05, volume: 0.08 });
  }

  /** A warm two-note hint shimmer. */
  playHint() {
    this.tone(NOTE_FREQUENCIES.A5, { type: 'sine', duration: 0.5, volume: 0.28 });
    this.tone(NOTE_FREQUENCIES.E6, { type: 'sine', duration: 0.6, volume: 0.22, when: 0.12 });
  }

  /** Level-complete fanfare: a rising lantern melody. */
  playLevelComplete() {
    const seq = ['C5', 'E5', 'G5', 'C6', 'G5', 'E6'];
    seq.forEach((n, i) => {
      this.tone(NOTE_FREQUENCIES[n], { type: 'triangle', duration: 0.4, volume: 0.4, when: i * 0.11 });
    });
    this.tone(NOTE_FREQUENCIES.C5, { type: 'sine', duration: 0.9, volume: 0.25, when: 0.66 });
  }

  /** Victory arpeggio across the whole scale. */
  playVictory() {
    const seq = ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6'];
    seq.forEach((n, i) => {
      this.tone(NOTE_FREQUENCIES[n], { type: 'sine', duration: 0.5, volume: 0.35, when: i * 0.09 });
      if (i % 3 === 2) this.noise({ duration: 0.3, volume: 0.05, frequency: 6000, when: i * 0.09 });
    });
  }

  /** A low descending sigh when time runs out. */
  playTimeout() {
    this.tone(330, { type: 'sawtooth', duration: 0.7, volume: 0.16, slideTo: 110 });
    this.tone(220, { type: 'triangle', duration: 0.7, volume: 0.2, slideTo: 82, when: 0.05 });
  }

  /** Click on a button: a tiny wooden tick. */
  playClick() {
    this.tone(660, { type: 'triangle', duration: 0.07, volume: 0.18 });
  }

  /** Page-turn swish when a level opens. */
  playPageTurn() {
    this.noise({ duration: 0.28, volume: 0.16, frequency: 900, q: 0.6 });
  }

  /** A soft bell when a new best score is set. */
  playBest() {
    this.tone(NOTE_FREQUENCIES.C6, { type: 'sine', duration: 0.7, volume: 0.3 });
    this.tone(NOTE_FREQUENCIES.G6, { type: 'sine', duration: 0.8, volume: 0.2, when: 0.1 });
  }

  /** Gentle music-box loop: a slow lantern waltz in C major. */
  startMusic() {
    if (!this.enabled) return;
    if (!this.ensureContext()) return;
    if (this.musicTimer) return;
    this.musicOn = true;
    const melody = [
      'E5', null, 'G5', null, 'A5', null, 'G5', null,
      'E5', null, 'D5', null, 'E5', null, null, null,
      'C5', null, 'E5', null, 'G5', null, 'E5', null,
      'D5', null, 'C5', null, 'D5', null, null, null,
    ];
    const bass = ['C4', null, null, null, 'G4', null, null, null,
      'A4', null, null, null, 'G4', null, null, null,
      'F4', null, null, null, 'C4', null, null, null,
      'G4', null, null, null, 'C4', null, null, null];
    this.musicStep = 0;
    const stepMs = 240;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.context) return;
      const i = this.musicStep % melody.length;
      const note = melody[i];
      if (note) this.tone(NOTE_FREQUENCIES[note], { type: 'sine', duration: 0.55, volume: 0.14, music: true });
      const low = bass[i];
      if (low) this.tone(NOTE_FREQUENCIES[low], { type: 'triangle', duration: 0.8, volume: 0.1, music: true });
      this.musicStep += 1;
    }, stepMs);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  toggleMusic() {
    if (this.musicOn) this.stopMusic();
    else this.startMusic();
    return this.musicOn;
  }
}

/** One shared sound bank for the whole game. */
export const sounds = new SoundBank();
