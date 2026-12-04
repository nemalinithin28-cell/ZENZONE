import { useEffect, useState } from 'react';
import BreathingCircle from './BreathingCircle';
import { audio } from '../lib/audio';
import { saveMood } from '../lib/storage';
import { pushMood } from '../lib/api';

// Two minutes in total: 24 seconds of grounding prompts, then 96 seconds (6 cycles) of box breathing.
const GROUND = [
  'Put both feet flat on the floor. Feel the ground hold you.',
  'Drop your shoulders. Unclench your jaw.',
  'Look around. Name three things you can see.',
  'You are safe right now. This feeling will pass.',
];
const GROUND_STEP_MS = 6000;
const BREATH_SECONDS = 96;

type Stage = 'ground' | 'breathe' | 'rate' | 'saved';

export default function SosMode({ onClose }: { onClose: () => void }) {
  const [stage, setStage] = useState<Stage>('ground');
  const [line, setLine] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);

  // Rain for the whole session. This runs from the click that opened the overlay, so autoplay rules are met.
  useEffect(() => {
    audio.ensure();
    const rainWasOn = audio.isPlaying('rain');
    if (!rainWasOn) audio.startSound('rain', 0.45);
    document.documentElement.requestFullscreen?.().catch(() => { /* not allowed, overlay still covers the page */ });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (!rainWasOn) audio.stopSound('rain');
      if (document.fullscreenElement) void document.exitFullscreen();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage !== 'ground') return;
    if (line >= GROUND.length) {
      setStage('breathe');
      return;
    }
    const t = window.setTimeout(() => setLine((l) => l + 1), GROUND_STEP_MS);
    return () => window.clearTimeout(t);
  }, [stage, line]);

  function close() {
    onClose();
  }

  async function finish() {
    if (after == null) return;
    const entry = saveMood({
      stress: after,
      mood: after <= 2 ? '😌' : after === 3 ? '😐' : '😟',
      note: before != null ? `After SOS breathing. Stress went from ${before} to ${after}.` : 'After SOS breathing.',
      source: 'sos',
    });
    void pushMood(entry);
    setStage('saved');
  }

  const scale = (picked: number | null, set: (v: number) => void) => (
    <div className="mt-4 flex justify-center gap-3">
      {[1, 2, 3, 4, 5].map((v) => (
        <button
          key={v}
          onClick={() => set(v)}
          aria-pressed={picked === v}
          className={`h-12 w-12 rounded-full text-lg ring-1 transition-colors ${
            picked === v ? 'bg-sage-600 text-white ring-sage-600' : 'bg-white/70 text-ink ring-sage-200 hover:bg-sage-100'
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Exam panic SOS"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-auto bg-gradient-to-b from-lav-50 via-mist to-sage-100 px-6 py-10"
    >
      <button onClick={close} className="btn btn-quiet absolute right-4 top-4">
        Close
      </button>

      {stage === 'ground' && (
        <div className="max-w-md text-center">
          {line === 0 && before === null && (
            <div className="mb-10">
              <p className="text-sm text-dusk">First, how stressed are you right now? (1 calm, 5 panicking)</p>
              {scale(before, setBefore)}
            </div>
          )}
          <p className="min-h-[5rem] font-display text-3xl leading-snug">{GROUND[Math.min(line, GROUND.length - 1)]}</p>
          <p className="mt-6 text-sm text-dusk">Rain is playing. Breathing starts in a moment.</p>
        </div>
      )}

      {stage === 'breathe' && (
        <div className="w-full max-w-md text-center">
          <BreathingCircle running chimes voice limitSeconds={BREATH_SECONDS} onSecond={setElapsed} onDone={() => setStage('rate')} />
          <p className="mt-6 text-sm text-dusk">
            Breathe in for 4, hold for 4, out for 4, hold for 4. {Math.max(BREATH_SECONDS - elapsed, 0)}s left.
          </p>
          <button className="btn btn-quiet mt-4" onClick={() => setStage('rate')}>
            I feel better, skip ahead
          </button>
        </div>
      )}

      {stage === 'rate' && (
        <div className="max-w-md text-center">
          <h2 className="text-3xl">Well done.</h2>
          <p className="mt-3 text-dusk">How stressed do you feel now?</p>
          {scale(after, setAfter)}
          <button className="btn btn-primary mt-8 disabled:opacity-40" disabled={after == null} onClick={finish}>
            Save to my journal
          </button>
        </div>
      )}

      {stage === 'saved' && (
        <div className="max-w-md text-center">
          <h2 className="text-3xl">Saved.</h2>
          <p className="mt-3 text-dusk">
            {before != null && after != null && after < before
              ? `Your stress went from ${before} to ${after}. That is a real change.`
              : 'Your check-in is in the journal. Go easy on yourself tonight.'}
          </p>
          <button className="btn btn-primary mt-8" onClick={close}>
            Back to study
          </button>
        </div>
      )}
    </div>
  );
}
