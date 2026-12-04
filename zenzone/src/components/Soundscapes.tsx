import { useState } from 'react';
import { audio, type SoundId } from '../lib/audio';

const SOUNDS: { id: SoundId; name: string; blurb: string }[] = [
  { id: 'rain', name: 'Gentle rain', blurb: 'Steady rain on a window.' },
  { id: 'birds', name: 'Forest birds', blurb: 'Quiet birdsong over soft wind.' },
  { id: 'white', name: 'White noise', blurb: 'Even hiss that covers a noisy hostel.' },
  { id: 'bells', name: 'Temple bells', blurb: 'Slow, low bells every few seconds.' },
];

export default function Soundscapes() {
  // The audio engine outlives this page, so read the initial state from it.
  const [, force] = useState(0);
  const rerender = () => force((n) => n + 1);

  function toggle(id: SoundId) {
    if (audio.isPlaying(id)) audio.stopSound(id);
    else audio.startSound(id);
    rerender();
  }

  const anyPlaying = SOUNDS.some((s) => audio.isPlaying(s.id));

  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">Background sounds</h1>
      <p className="mt-3 max-w-lg text-dusk">
        Mix as many as you like. They keep playing while you move to other pages, so you can study with them on.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {SOUNDS.map((s) => {
          const on = audio.isPlaying(s.id);
          return (
            <div key={s.id} className={`panel transition-colors ${on ? 'bg-sage-50 ring-sage-300' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl">{s.name}</h2>
                  <p className="mt-1 text-sm text-dusk">{s.blurb}</p>
                </div>
                <button className={`btn ${on ? 'btn-primary' : 'btn-soft'}`} onClick={() => toggle(s.id)} aria-pressed={on}>
                  {on ? 'Pause' : 'Play'}
                </button>
              </div>
              <label className="mt-5 block text-sm text-dusk" htmlFor={`vol-${s.id}`}>
                Volume
              </label>
              <input
                id={`vol-${s.id}`}
                type="range"
                min={0}
                max={100}
                defaultValue={Math.round(audio.getVolume(s.id) * 100)}
                onChange={(e) => {
                  const v = Number(e.target.value) / 100;
                  audio.setVolume(s.id, v);
                }}
                className="w-full accent-sage-600"
              />
            </div>
          );
        })}
      </div>

      {anyPlaying && (
        <button
          className="btn btn-quiet mt-6"
          onClick={() => {
            audio.stopAll();
            rerender();
          }}
        >
          Stop everything
        </button>
      )}
    </div>
  );
}
