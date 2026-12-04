import { useEffect, useRef, useState } from 'react';
import { audio } from '../lib/audio';
import { addSession, sessionStreak, totalMinutes } from '../lib/storage';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function MeditationTimer() {
  const [minutes, setMinutes] = useState(3);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(minutes * 60);
  const [intervalChime, setIntervalChime] = useState(true);
  const [done, setDone] = useState(false);
  const [stats, setStats] = useState({ streak: sessionStreak(), total: totalMinutes() });
  const endAt = useRef(0);
  const total = useRef(minutes * 60);

  useEffect(() => {
    if (!running) return;
    let lastChimeMinute = -1;
    const tick = () => {
      // work out the remaining time from the clock, so a throttled background tab stays accurate
      const remaining = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(remaining);
      const elapsed = total.current - remaining;
      const m = Math.floor(elapsed / 60);
      if (intervalChime && elapsed > 0 && elapsed % 60 === 0 && m !== lastChimeMinute && remaining > 0) {
        lastChimeMinute = m;
        audio.chime(432, 0.12, 3);
      }
      if (remaining <= 0) {
        setRunning(false);
        setDone(true);
        audio.bell(196, 0.35);
        addSession(Math.round(total.current / 60));
        setStats({ streak: sessionStreak(), total: totalMinutes() });
      }
    };
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running, intervalChime]);

  function start() {
    audio.ensure();
    total.current = minutes * 60;
    endAt.current = Date.now() + total.current * 1000;
    setLeft(total.current);
    setDone(false);
    setRunning(true);
    audio.bell(196, 0.3); // opening bell
  }

  function stop() {
    setRunning(false);
    setLeft(minutes * 60);
  }

  const progress = running || done ? 1 - left / total.current : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-paper/80 p-8 ring-1 ring-sage-100">
      {/* quiet ambient animation, only while meditating */}
      {running && (
        <>
          <div className="blob-a absolute -left-10 top-0 h-72 w-72 rounded-full bg-lav-200/60 blur-3xl" />
          <div className="blob-b absolute -right-10 bottom-0 h-80 w-80 rounded-full bg-sage-200/70 blur-3xl" />
        </>
      )}

      <div className="relative text-center">
        <h1 className="text-4xl sm:text-5xl">Sit for a few minutes</h1>
        <p className="mx-auto mt-3 max-w-md text-dusk">
          Pick a length, close your eyes or soften your gaze, and let your attention rest on your breath.
        </p>

        <div className="mt-8 font-display text-7xl tabular-nums sm:text-8xl">{fmt(left)}</div>
        <div className="mx-auto mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-sage-100">
          <div className="h-full bg-sage-500 transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
        </div>

        {!running && (
          <div className="mx-auto mt-8 max-w-xs">
            <label htmlFor="mins" className="text-sm text-dusk">
              Length: {minutes} minutes
            </label>
            <input
              id="mins"
              type="range"
              min={2}
              max={10}
              value={minutes}
              onChange={(e) => {
                const m = Number(e.target.value);
                setMinutes(m);
                setLeft(m * 60);
                setDone(false);
              }}
              className="mt-2 w-full accent-sage-600"
            />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {running ? (
            <button className="btn btn-soft px-7 py-3 text-base" onClick={stop}>
              End early
            </button>
          ) : (
            <button className="btn btn-primary px-7 py-3 text-base" onClick={start}>
              {done ? 'Sit again' : 'Begin'}
            </button>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-sage-600" checked={intervalChime} onChange={(e) => setIntervalChime(e.target.checked)} />
            Soft chime every minute
          </label>
        </div>

        {done && <p className="mt-6 text-sage-700">Session complete. Take one more slow breath before you go back.</p>}

        <p className="mt-8 text-sm text-dusk">
          Streak: {stats.streak} {stats.streak === 1 ? 'day' : 'days'}. Total time: {stats.total} min.
        </p>
      </div>
    </div>
  );
}
