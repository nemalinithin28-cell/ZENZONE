import { useState } from 'react';
import { audio } from '../lib/audio';
import { makeAffirmation } from '../lib/affirmations';

const quickWorries = ['I am going to fail', 'I am so behind', 'Everyone else is smarter', 'I will blank out', 'I will let my family down'];

function Affirmations() {
  const [worry, setWorry] = useState('');
  const [line, setLine] = useState('');
  const [copied, setCopied] = useState(false);

  return (
    <section className="panel">
      <h2 className="text-2xl">Reframe a worry</h2>
      <p className="mt-1 text-sm text-dusk">Type what your head is saying, or tap one below.</p>
      <textarea
        rows={2}
        value={worry}
        maxLength={200}
        onChange={(e) => setWorry(e.target.value)}
        aria-label="What are you worried about?"
        className="mt-3 w-full resize-none rounded-2xl border border-sage-200 bg-white/80 p-3 text-sm focus:border-lav-400"
        placeholder="e.g. I have not covered half the syllabus"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {quickWorries.map((w) => (
          <button key={w} className="btn btn-soft !px-3 !py-1.5 text-xs" onClick={() => { setWorry(w); setLine(makeAffirmation(w)); }}>
            {w}
          </button>
        ))}
      </div>
      <button className="btn btn-primary mt-4" onClick={() => setLine(makeAffirmation(worry))}>
        Give me a reframe
      </button>
      {line && (
        <div className="mt-5 rounded-2xl bg-lav-50 p-5 ring-1 ring-lav-100">
          <p className="font-display text-xl leading-snug">{line}</p>
          <button
            className="btn btn-quiet mt-2 !px-3 !py-1 text-xs"
            onClick={() => {
              void navigator.clipboard?.writeText(line);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
    </section>
  );
}

function Binaural() {
  const [on, setOn] = useState(audio.beatPlaying);
  const [hz, setHz] = useState(10);

  function toggle() {
    if (on) audio.stopBinaural();
    else audio.startBinaural(hz);
    setOn(!on);
  }

  return (
    <section className="panel">
      <h2 className="text-2xl">Alpha beats for focus</h2>
      <p className="mt-1 text-sm text-dusk">
        Each ear hears a slightly different tone, and your brain perceives the difference as a slow pulse. Use headphones. Evidence for focus benefits is modest, so treat it as a background aid.
      </p>
      <label htmlFor="hz" className="mt-5 block text-sm text-dusk">
        Beat frequency: <strong className="text-ink">{hz} Hz</strong>
      </label>
      <input
        id="hz"
        type="range"
        min={8}
        max={12}
        step={0.5}
        value={hz}
        onChange={(e) => {
          const v = Number(e.target.value);
          setHz(v);
          audio.setBeat(v);
        }}
        className="mt-2 w-full accent-sage-600"
      />
      <button className={`btn mt-4 ${on ? 'btn-soft' : 'btn-primary'}`} onClick={toggle}>
        {on ? 'Stop' : 'Start'}
      </button>
    </section>
  );
}

export default function FocusPage() {
  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">Focus and perspective</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Affirmations />
        <Binaural />
      </div>
    </div>
  );
}
