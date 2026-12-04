import { useEffect, useMemo, useRef, useState } from 'react';
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler } from 'chart.js';
import { moods, reflectionPrompts } from '../data/prompts';
import { dayKey, loadMoods, saveMood, mergeMoods, type MoodLog } from '../lib/storage';
import { pullMoods, pushMood } from '../lib/api';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler);

const stressWords = ['', 'Very calm', 'Calm', 'Manageable', 'High', 'Overwhelming'];

function lastSevenDays() {
  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ key: dayKey(d), label: d.toLocaleDateString(undefined, { weekday: 'short' }) });
  }
  return days;
}

export default function MoodJournal() {
  const [logs, setLogs] = useState<MoodLog[]>(() => loadMoods());
  const [stress, setStress] = useState(3);
  const [mood, setMood] = useState(moods[1].emoji);
  const [note, setNote] = useState('');
  const [promptIdx, setPromptIdx] = useState(() => Math.floor(Math.random() * reflectionPrompts.length));
  const [saved, setSaved] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  // pull anything the server has that this browser does not
  useEffect(() => {
    void pullMoods().then((remote) => {
      if (remote.length) {
        mergeMoods(remote);
        setLogs(loadMoods());
      }
    });
  }, []);

  const week = useMemo(() => {
    const days = lastSevenDays();
    const points = days.map((d) => {
      const entries = logs.filter((l) => l.day === d.key);
      return entries.length ? entries.reduce((s, e) => s + e.stress, 0) / entries.length : null;
    });
    return { days, points };
  }, [logs]);

  useEffect(() => {
    if (!canvas.current) return;
    const chart = new Chart(canvas.current, {
      type: 'line',
      data: {
        labels: week.days.map((d) => d.label),
        datasets: [
          {
            data: week.points,
            borderColor: '#6B8D75',
            backgroundColor: 'rgba(157,146,198,0.18)',
            pointBackgroundColor: '#53735E',
            pointRadius: 5,
            tension: 0.4,
            fill: true,
            spanGaps: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 1, max: 5, ticks: { stepSize: 1 }, grid: { color: '#E6EBE7' } },
          x: { grid: { display: false } },
        },
      },
    });
    return () => chart.destroy();
  }, [week]);

  function submit() {
    const entry = saveMood({ stress, mood, note: note.trim(), source: 'journal' });
    void pushMood(entry);
    setLogs(loadMoods());
    setNote('');
    setSaved(true);
    setPromptIdx((i) => (i + 1) % reflectionPrompts.length);
    window.setTimeout(() => setSaved(false), 2500);
  }

  const recent = [...logs].reverse().slice(0, 6);
  const logged = week.points.filter((p) => p !== null) as number[];
  const trend =
    logged.length >= 2
      ? logged[logged.length - 1] < logged[0]
        ? 'Your stress is lower than at the start of the week.'
        : logged[logged.length - 1] > logged[0]
          ? 'Your stress has crept up this week. Worth a break or a chat with someone.'
          : 'Your stress has held steady this week.'
      : 'Log a couple of days and your weekly trend will show up here.';

  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">How are you today?</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="text-2xl">Check in</h2>

          <label htmlFor="stress" className="mt-5 block text-sm text-dusk">
            Stress level: <strong className="text-ink">{stress}, {stressWords[stress].toLowerCase()}</strong>
          </label>
          <input id="stress" type="range" min={1} max={5} value={stress} onChange={(e) => setStress(Number(e.target.value))} className="mt-2 w-full accent-sage-600" />

          <p className="mt-5 text-sm text-dusk">Mood</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {moods.map((m) => (
              <button
                key={m.emoji}
                title={m.label}
                aria-label={m.label}
                aria-pressed={mood === m.emoji}
                onClick={() => setMood(m.emoji)}
                className={`h-12 w-12 rounded-full text-2xl ring-1 transition-colors ${mood === m.emoji ? 'bg-lav-100 ring-lav-400' : 'bg-white/70 ring-sage-100 hover:bg-sage-50'}`}
              >
                {m.emoji}
              </button>
            ))}
          </div>

          <label htmlFor="note" className="mt-5 block text-sm text-dusk">
            {reflectionPrompts[promptIdx]}
          </label>
          <textarea
            id="note"
            rows={3}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2 w-full resize-none rounded-2xl border border-sage-200 bg-white/80 p-3 text-sm focus:border-lav-400"
            placeholder="A sentence or two is plenty."
          />
          <button type="button" className="btn btn-quiet mt-1" onClick={() => setPromptIdx((i) => (i + 1) % reflectionPrompts.length)}>
            Different prompt
          </button>

          <div className="mt-4 flex items-center gap-3">
            <button className="btn btn-primary" onClick={submit}>
              Save entry
            </button>
            {saved && <span className="text-sm text-sage-700">Saved.</span>}
          </div>
        </section>

        <section className="panel">
          <h2 className="text-2xl">This week</h2>
          <div className="mt-4 h-52">
            <canvas ref={canvas} aria-label="Line chart of your average stress level for each of the last seven days" role="img" />
          </div>
          <p className="mt-3 text-sm text-dusk">{trend}</p>

          <h3 className="mt-6 text-xl">Recent entries</h3>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-dusk">Nothing logged yet. Your first entry will show up here.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {recent.map((r) => (
                <li key={r.id} className="flex gap-3">
                  <span className="text-xl">{r.mood}</span>
                  <span>
                    <span className="text-dusk">
                      {new Date(r.ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, stress {r.stress}
                      {r.source === 'sos' ? ', after SOS' : ''}
                    </span>
                    {r.note && <span className="block">{r.note}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
