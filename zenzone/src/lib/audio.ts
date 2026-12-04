// All sound in ZenZone is synthesised with the Web Audio API, so there are no audio files to ship.
// Browsers block audio until the user interacts with the page, so every entry point here
// calls ensure() from inside a click handler (or right after one).

export type SoundId = 'rain' | 'birds' | 'white' | 'bells';

interface Channel {
  gain: GainNode;
  stop: () => void;
  playing: boolean;
  volume: number;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private channels = new Map<SoundId, Channel>();
  private beat: { stop: () => void; setBeat: (hz: number) => void } | null = null;
  muted = false;

  ensure(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
  }

  // ---- one-shot sounds -------------------------------------------------

  /** A soft sine "ting" with a long tail. Used by the breathing and meditation timers. */
  chime(freq = 528, volume = 0.16, seconds = 2.4) {
    if (this.muted) return;
    const ctx = this.ensure();
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    g.connect(this.master!);
    for (const [mult, amp] of [[1, 1], [2.01, 0.25]] as const) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + seconds + 0.1);
    }
  }

  /** Breathing cue: a different pitch for each of the four phases. */
  phaseChime(phase: number) {
    const notes = [523.25, 392.0, 440.0, 349.23]; // inhale, hold, exhale, hold
    this.chime(notes[phase % 4], phase % 2 === 0 ? 0.16 : 0.09, 1.8);
  }

  /** A deeper bell with inharmonic partials, closer to a temple bell than a plain sine. */
  bell(freq = 220, volume = 0.18, destination?: AudioNode) {
    if (this.muted && !destination) return;
    const ctx = this.ensure();
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = volume;
    out.connect(destination ?? this.master!);
    const partials: [number, number, number][] = [
      [1, 1, 6], [2.76, 0.5, 4], [5.4, 0.25, 2.5], [8.93, 0.12, 1.5],
    ];
    for (const [mult, amp, decay] of partials) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + decay + 0.1);
    }
  }

  // ---- looping soundscapes --------------------------------------------

  private noiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noise) {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    return this.noise;
  }

  private noiseSource(ctx: AudioContext): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx);
    src.loop = true;
    return src;
  }

  private build(id: SoundId, ctx: AudioContext, out: GainNode): () => void {
    const stoppers: (() => void)[] = [];
    const timers: number[] = [];

    if (id === 'white') {
      const src = this.noiseSource(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 9000;
      src.connect(lp).connect(out);
      src.start();
      stoppers.push(() => src.stop());
    }

    if (id === 'rain') {
      // a wash of filtered noise plus a deeper layer for the roof/ground rumble
      const wash = this.noiseSource(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3200;
      bp.Q.value = 0.35;
      const washGain = ctx.createGain();
      washGain.gain.value = 0.7;
      wash.connect(bp).connect(washGain).connect(out);
      wash.start();

      const rumble = this.noiseSource(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 500;
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.5;
      rumble.connect(lp).connect(rumbleGain).connect(out);
      rumble.start();
      stoppers.push(() => wash.stop(), () => rumble.stop());

      // occasional bigger drops
      const drop = () => {
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(1800 + Math.random() * 1800, t);
        o.frequency.exponentialRampToValueAtTime(600, t + 0.05);
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.1);
        timers.push(window.setTimeout(drop, 120 + Math.random() * 600));
      };
      timers.push(window.setTimeout(drop, 300));
    }

    if (id === 'birds') {
      // soft wind bed
      const wind = this.noiseSource(ctx);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.25;
      wind.connect(lp).connect(windGain).connect(out);
      wind.start();
      stoppers.push(() => wind.stop());

      const chirp = () => {
        const base = 2200 + Math.random() * 2200;
        const notes = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < notes; i++) {
          const t = ctx.currentTime + i * 0.14;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(base * (1 + Math.random() * 0.2), t);
          o.frequency.exponentialRampToValueAtTime(base * (0.7 + Math.random() * 0.8), t + 0.1);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          o.connect(g).connect(out);
          o.start(t);
          o.stop(t + 0.15);
        }
        timers.push(window.setTimeout(chirp, 1200 + Math.random() * 3800));
      };
      timers.push(window.setTimeout(chirp, 600));
    }

    if (id === 'bells') {
      const ring = () => {
        const pitches = [196, 220, 261.63, 293.66, 329.63];
        this.bell(pitches[Math.floor(Math.random() * pitches.length)], 0.5, out);
        timers.push(window.setTimeout(ring, 3500 + Math.random() * 5500));
      };
      timers.push(window.setTimeout(ring, 400));
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      stoppers.forEach((s) => {
        try { s(); } catch { /* already stopped */ }
      });
    };
  }

  isPlaying(id: SoundId) {
    return this.channels.get(id)?.playing ?? false;
  }

  getVolume(id: SoundId, fallback = 0.5) {
    return this.pending.get(id) ?? this.channels.get(id)?.volume ?? fallback;
  }

  startSound(id: SoundId, volume?: number) {
    const ctx = this.ensure();
    const existing = this.channels.get(id);
    if (existing?.playing) return;
    const vol = volume ?? this.pending.get(id) ?? existing?.volume ?? 0.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0001), ctx.currentTime + 1.2);
    gain.connect(this.master!);
    const stop = this.build(id, ctx, gain);
    this.channels.set(id, { gain, stop, playing: true, volume: vol });
  }

  stopSound(id: SoundId) {
    const ch = this.channels.get(id);
    if (!ch || !this.ctx || !ch.playing) return;
    const t = this.ctx.currentTime;
    ch.gain.gain.cancelScheduledValues(t);
    ch.gain.gain.setValueAtTime(Math.max(ch.gain.gain.value, 0.0001), t);
    ch.gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    ch.playing = false;
    window.setTimeout(() => {
      ch.stop();
      ch.gain.disconnect();
    }, 900);
  }

  /** Volume chosen while a sound is off; applied the next time it starts. */
  private pending = new Map<SoundId, number>();

  setVolume(id: SoundId, volume: number) {
    this.pending.set(id, volume);
    const ch = this.channels.get(id);
    if (!ch) return;
    ch.volume = volume;
    if (ch.playing && this.ctx) ch.gain.gain.setTargetAtTime(Math.max(volume, 0.0001), this.ctx.currentTime, 0.05);
  }

  stopAll() {
    (['rain', 'birds', 'white', 'bells'] as SoundId[]).forEach((id) => this.stopSound(id));
  }

  // ---- binaural beats ------------------------------------------------------

  get beatPlaying() {
    return this.beat !== null;
  }

  /** Left ear gets `carrier` Hz, right ear gets `carrier + beatHz`. The brain perceives the difference. */
  startBinaural(beatHz: number, carrier = 200) {
    if (this.beat) return;
    const ctx = this.ensure();
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 1.5);
    out.connect(this.master!);

    const left = ctx.createOscillator();
    const right = ctx.createOscillator();
    left.frequency.value = carrier;
    right.frequency.value = carrier + beatHz;
    const lp = ctx.createStereoPanner();
    const rp = ctx.createStereoPanner();
    lp.pan.value = -1;
    rp.pan.value = 1;
    left.connect(lp).connect(out);
    right.connect(rp).connect(out);
    left.start();
    right.start();

    this.beat = {
      setBeat: (hz: number) => right.frequency.setTargetAtTime(carrier + hz, ctx.currentTime, 0.1),
      stop: () => {
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t);
        out.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
        window.setTimeout(() => {
          left.stop();
          right.stop();
          out.disconnect();
        }, 900);
      },
    };
  }

  setBeat(hz: number) {
    this.beat?.setBeat(hz);
  }

  stopBinaural() {
    this.beat?.stop();
    this.beat = null;
  }
}

export const audio = new AudioEngine();

/** Optional spoken cue ("Inhale", "Hold", ...). Uses the browser's built-in voices. */
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.8;
  u.pitch = 0.9;
  u.volume = 0.7;
  window.speechSynthesis.speak(u);
}
