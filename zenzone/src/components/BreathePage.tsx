import { useState } from 'react';
import BreathingCircle from './BreathingCircle';
import { audio } from '../lib/audio';

export default function BreathePage({ onSos }: { onSos: () => void }) {
  const [running, setRunning] = useState(false);
  const [chimes, setChimes] = useState(true);
  const [voice, setVoice] = useState(false);

  function toggle() {
    audio.ensure(); // unlock audio from the click
    setRunning((r) => !r);
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl leading-tight sm:text-5xl">Four counts in. Four counts out.</h1>
        <p className="mt-4 max-w-md text-lg text-dusk">
          Box breathing is inhale, hold, exhale, hold, each for four seconds. Two minutes of it slows your heart rate enough to think clearly again.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary px-7 py-3 text-base" onClick={toggle}>
            {running ? 'Stop' : 'Start breathing'}
          </button>
          <button className="btn btn-soft px-7 py-3 text-base" onClick={onSos}>
            Exam panic SOS
          </button>
        </div>
        <p className="mt-3 max-w-md text-sm text-dusk">
          SOS opens a full-screen two-minute routine with rain sounds, and logs how you felt afterwards.
        </p>

        <div className="mt-8 flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="accent-sage-600" checked={chimes} onChange={(e) => setChimes(e.target.checked)} />
            Chime on each phase
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="accent-sage-600" checked={voice} onChange={(e) => setVoice(e.target.checked)} />
            Spoken cues
          </label>
        </div>
      </div>

      <BreathingCircle running={running} chimes={chimes} voice={voice} />
    </div>
  );
}
