import { useEffect, useRef, useState } from 'react';
import { audio, speak } from '../lib/audio';

const PHASES = ['Inhale', 'Hold', 'Exhale', 'Hold'];
const PHASE_MS = 4000; // 4-4-4-4 box breathing
const MIN_SCALE = 0.55;

interface Props {
  running: boolean;
  chimes?: boolean;
  voice?: boolean;
  /** stop automatically after this many seconds */
  limitSeconds?: number;
  onDone?: () => void;
  /** reports elapsed whole seconds, handy for progress bars */
  onSecond?: (s: number) => void;
  className?: string;
}

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2; // smooth in and out

export default function BreathingCircle({ running, chimes = true, voice = false, limitSeconds, onDone, onSecond, className = '' }: Props) {
  const circle = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(4);

  // keep the latest callbacks without restarting the animation loop
  const live = useRef({ chimes, voice, onDone, onSecond });
  live.current = { chimes, voice, onDone, onSecond };

  useEffect(() => {
    const el = circle.current;
    if (!el) return;

    if (!running) {
      el.style.transform = `scale(${MIN_SCALE})`;
      setPhase(0);
      setCount(4);
      return;
    }

    // One clock (performance.now) drives the scale, the countdown text and the chimes,
    // so they cannot drift apart.
    const start = performance.now();
    let raf = 0;
    let lastPhase = -1;
    let lastCount = -1;
    let lastSecond = -1;
    let finished = false;

    const frame = (now: number) => {
      const t = now - start;

      if (limitSeconds && t >= limitSeconds * 1000) {
        if (!finished) {
          finished = true;
          live.current.onDone?.();
        }
        return;
      }

      const cycle = t % (PHASE_MS * 4);
      const p = Math.floor(cycle / PHASE_MS);
      const within = (cycle % PHASE_MS) / PHASE_MS;

      let scale = MIN_SCALE;
      if (p === 0) scale = MIN_SCALE + (1 - MIN_SCALE) * ease(within);
      else if (p === 1) scale = 1;
      else if (p === 2) scale = 1 - (1 - MIN_SCALE) * ease(within);
      el.style.transform = `scale(${scale.toFixed(4)})`;

      if (p !== lastPhase) {
        lastPhase = p;
        setPhase(p);
        if (live.current.chimes) audio.phaseChime(p);
        if (live.current.voice) speak(PHASES[p]);
      }
      const c = 4 - Math.floor(within * 4);
      if (c !== lastCount) {
        lastCount = c;
        setCount(c);
      }
      const sec = Math.floor(t / 1000);
      if (sec !== lastSecond) {
        lastSecond = sec;
        live.current.onSecond?.(sec);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.speechSynthesis?.cancel();
    };
  }, [running, limitSeconds]);

  return (
    <div className={`relative mx-auto aspect-square w-full max-w-[22rem] ${className}`}>
      {/* static guide ring shows the full size the circle grows to */}
      <div className="absolute inset-0 rounded-full border border-dashed border-sage-300" />
      <div
        ref={circle}
        className="breath-circle absolute inset-0 rounded-full"
        style={{
          transform: `scale(${MIN_SCALE})`,
          background: 'radial-gradient(circle at 35% 30%, #E6E2F2 0%, #B9B0DA 45%, #86A58F 100%)',
          boxShadow: '0 0 80px 10px rgba(157,146,198,0.35)',
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
        <span className="font-display text-3xl text-ink">{running ? PHASES[phase] : 'Ready'}</span>
        <span className="mt-1 text-5xl font-light tabular-nums text-dusk">{running ? count : ''}</span>
      </div>
    </div>
  );
}
