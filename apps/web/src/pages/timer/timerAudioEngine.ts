// Procedural Web Audio API technical sound engine for the /timer launch sequence.
// Synthesizes subtle, click-free cyber/data-science cues without external audio files.

interface ToneOptions {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  startOffset?: number;
  duration: number;
  gain?: number;
  pan?: number;
  filterFreq?: number;
}

interface NoiseSweepOptions {
  startFreq: number;
  endFreq: number;
  duration: number;
  gain?: number;
  q?: number;
  startOffset?: number;
  type?: BiquadFilterType;
}

class TimerAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pendingTimers: Set<ReturnType<typeof setTimeout>> = new Set();
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;

        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.15;

        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.22;

        compressor.connect(master);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.compressor = compressor;
        this.masterGain = master;
        this.noiseBuffer = this.createNoiseBuffer(ctx);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
    }
    return buffer;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.22, now, 0.03);
    }
  }

  public stopAll(): void {
    this.pendingTimers.forEach(clearTimeout);
    this.pendingTimers.clear();
  }

  private playTone({
    freq,
    endFreq,
    type = 'sine',
    startOffset = 0,
    duration,
    gain = 0.22,
    pan = 0,
    filterFreq,
  }: ToneOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor || this.muted) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + Math.min(0.015, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    let tail: AudioNode = env;
    osc.connect(env);

    if (filterFreq) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      tail.connect(filter);
      tail = filter;
    }

    if (typeof ctx.createStereoPanner === 'function' && pan !== 0) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
      tail.connect(panner);
      tail = panner;
    }

    tail.connect(this.compressor);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseSweep({
    startFreq,
    endFreq,
    duration,
    gain = 0.14,
    q = 2.4,
    startOffset = 0,
    type = 'bandpass',
  }: NoiseSweepOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor || !this.noiseBuffer || this.muted) return;

    const now = ctx.currentTime + startOffset;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(40, startFreq), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + Math.min(0.04, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.compressor);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private playChirpSequence(
    notes: number[],
    spacingSec: number,
    noteDuration: number,
    gain: number,
    type: OscillatorType = 'triangle',
    startOffset = 0,
    alternatePan = false
  ): void {
    notes.forEach((freq, i) => {
      this.playTone({
        freq,
        type,
        startOffset: startOffset + i * spacingSec,
        duration: noteDuration,
        gain,
        pan: alternatePan ? (i % 2 === 0 ? -0.45 : 0.45) : 0,
      });
    });
  }

  private playDecodeTicks(seedIdx: number): void {
    // Subtle micro-clicks matching left-to-right text decryption (~200ms)
    for (let i = 0; i < 5; i++) {
      const f = 1400 + ((seedIdx * 173 + i * 290) % 1300);
      this.playTone({
        freq: f,
        endFreq: f * 0.85,
        type: 'sine',
        startOffset: i * 0.036,
        duration: 0.032,
        gain: 0.045,
        pan: (i - 2) * 0.16,
      });
    }
  }

  public playShatterSound(): void {
    this.stopAll();
    // Sub kinetic thump + crystalline glass/data fracture shimmer
    this.playTone({ freq: 135, endFreq: 36, type: 'sine', duration: 0.44, gain: 0.42 });
    this.playNoiseSweep({ startFreq: 1600, endFreq: 5200, duration: 0.36, gain: 0.2, q: 1.4, type: 'highpass' });
    this.playChirpSequence([1480, 1980, 2420, 1760], 0.045, 0.16, 0.09, 'sine', 0.02, true);
  }

  public playLayerCue(layerIdx: number): void {
    if (this.muted) return;
    this.playDecodeTicks(layerIdx);

    switch (layerIdx) {
      case 0: // 01 DATA INGESTION: Sonar pulse + incoming packet ticks
        this.playTone({ freq: 92, endFreq: 68, type: 'sine', duration: 0.32, gain: 0.26 });
        this.playChirpSequence([523.25, 659.25, 783.99], 0.055, 0.16, 0.12, 'triangle', 0.04);
        break;
      case 1: // 02 STREAM ENCRYPTION: Cipher rotor ratchets + AES lock-in chord
        this.playNoiseSweep({ startFreq: 900, endFreq: 2400, duration: 0.22, gain: 0.12, q: 3.8 });
        this.playChirpSequence([980, 820, 1140, 740], 0.04, 0.06, 0.09, 'square', 0.02, true);
        this.playTone({ freq: 311.13, endFreq: 233.08, type: 'sawtooth', startOffset: 0.18, duration: 0.32, gain: 0.14, filterFreq: 950 });
        this.playTone({ freq: 466.16, type: 'sine', startOffset: 0.24, duration: 0.28, gain: 0.12 });
        break;
      case 2: // 03 SCHEMA VALIDATION: Radar sweep + clean verified fifth chime
        this.playTone({ freq: 880, type: 'sine', duration: 0.22, gain: 0.1, pan: -0.45 });
        this.playChirpSequence([587.33, 880], 0.08, 0.26, 0.14, 'sine', 0.08);
        break;
      case 3: // 04 ANOMALY FILTERING: Bandpass resonance pruning outliers down to pure tone
        this.playNoiseSweep({ startFreq: 2800, endFreq: 420, duration: 0.38, gain: 0.18, q: 4.5 });
        this.playTone({ freq: 440, type: 'sine', startOffset: 0.16, duration: 0.32, gain: 0.15 });
        break;
      case 4: // 05 FEATURE PIPELINE: Geometric lattice vector arpeggio
        this.playChirpSequence([440, 554.37, 659.25, 880], 0.05, 0.18, 0.12, 'triangle', 0.03, true);
        break;
      case 5: // 06 DIMENSIONALITY PCA: Two close detuned frequencies collapsing to eigen fundamental
        this.playTone({ freq: 493.88, type: 'sine', duration: 0.42, gain: 0.14, pan: -0.25 });
        this.playTone({ freq: 522, endFreq: 493.88, type: 'sine', duration: 0.36, gain: 0.14, pan: 0.25 });
        this.playTone({ freq: 987.77, type: 'sine', startOffset: 0.14, duration: 0.28, gain: 0.08 });
        break;
      case 6: // 07 GRAPH EMBEDDING: Stereo-panned multi-hop network cluster pings
        this.playTone({ freq: 659.25, type: 'sine', startOffset: 0.02, duration: 0.16, gain: 0.13, pan: -0.65 });
        this.playTone({ freq: 783.99, type: 'sine', startOffset: 0.11, duration: 0.16, gain: 0.13, pan: 0.65 });
        this.playTone({ freq: 987.77, type: 'sine', startOffset: 0.2, duration: 0.24, gain: 0.15, pan: 0 });
        break;
      case 7: // 08 NEURAL INFERENCE: Rapid synapse pulses + bright inference triad
        this.playChirpSequence([1046.5, 1318.5, 1046.5, 1567.98], 0.042, 0.1, 0.09, 'sine', 0.02, true);
        this.playTone({ freq: 523.25, type: 'triangle', startOffset: 0.12, duration: 0.35, gain: 0.12 });
        this.playTone({ freq: 783.99, type: 'sine', startOffset: 0.14, duration: 0.35, gain: 0.1 });
        break;
      case 8: // 09 KEY DECRYPTION: Tumbler scramble resolving into bright RSA unlock chime
        this.playNoiseSweep({ startFreq: 600, endFreq: 3200, duration: 0.24, gain: 0.13, q: 3.2 });
        this.playChirpSequence([587.33, 739.99, 880, 1174.66], 0.055, 0.26, 0.13, 'sine', 0.08, true);
        break;
      default: // 10 SYSTEM CONVERGED: Rich lowpad lock + telemetry resolution chime
        this.playTone({ freq: 130.81, type: 'sawtooth', duration: 0.55, gain: 0.14, filterFreq: 640 });
        this.playTone({ freq: 523.25, type: 'sine', startOffset: 0.04, duration: 0.48, gain: 0.15 });
        this.playTone({ freq: 783.99, type: 'sine', startOffset: 0.08, duration: 0.48, gain: 0.12 });
        this.playTone({ freq: 1046.5, type: 'sine', startOffset: 0.12, duration: 0.52, gain: 0.13 });
        break;
    }
  }

  public playReveal2k27Sound(durationMs: number): void {
    // 1. Holographic assembly sweep + crystalline emblem lock chord
    this.playNoiseSweep({ startFreq: 280, endFreq: 2200, duration: 0.55, gain: 0.16, q: 1.8 });
    this.playTone({ freq: 130.81, endFreq: 196, type: 'sine', duration: 0.75, gain: 0.22 });
    this.playChirpSequence([523.25, 783.99, 1046.5, 1567.98], 0.06, 0.55, 0.11, 'sine', 0.12, true);

    // 2. Particle dissolve shimmer at ~44% when 2K27 disintegrates into glowing particles
    const dissolveDelay = Math.max(200, Math.round(durationMs * 0.44));
    const timer = setTimeout(() => {
      this.pendingTimers.delete(timer);
      if (this.muted) return;
      this.playNoiseSweep({ startFreq: 3200, endFreq: 750, duration: 0.95, gain: 0.15, q: 1.5 });
      this.playChirpSequence(
        [1567.98, 1318.51, 1174.66, 1046.5, 880, 783.99],
        0.09,
        0.35,
        0.075,
        'sine',
        0.05,
        true
      );
    }, dissolveDelay);
    this.pendingTimers.add(timer);
  }

  public playCountdownStartChime(): void {
    this.playTone({ freq: 98, endFreq: 55, type: 'sine', duration: 0.5, gain: 0.28 });
    this.playChirpSequence([523.25, 659.25, 783.99, 1046.5], 0.055, 0.55, 0.12, 'sine', 0.02, true);
  }
}

export const timerAudio = new TimerAudioEngine();
