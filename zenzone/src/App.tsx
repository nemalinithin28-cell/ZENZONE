import { useState } from 'react';
import BreathePage from './components/BreathePage';
import MeditationTimer from './components/MeditationTimer';
import Soundscapes from './components/Soundscapes';
import YogaGallery from './components/YogaGallery';
import MoodJournal from './components/MoodJournal';
import FocusPage from './components/FocusPage';
import CalmWall from './components/CalmWall';
import SosMode from './components/SosMode';
import EyeBreak from './components/EyeBreak';
import { useStudyDimmer } from './lib/useStudyDimmer';

type Page = 'breathe' | 'meditate' | 'sounds' | 'yoga' | 'journal' | 'focus' | 'wall';

const nav: { id: Page; label: string }[] = [
  { id: 'breathe', label: 'Breathe' },
  { id: 'meditate', label: 'Meditate' },
  { id: 'sounds', label: 'Sounds' },
  { id: 'yoga', label: 'Stretch' },
  { id: 'journal', label: 'Journal' },
  { id: 'focus', label: 'Focus' },
  { id: 'wall', label: 'Calm Wall' },
];

export default function App() {
  const [page, setPage] = useState<Page>('breathe');
  const [sos, setSos] = useState(false);
  const [dimmerOn, setDimmerOn] = useState(true);
  const dimmer = useStudyDimmer(dimmerOn);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 pb-10 pt-6 lg:flex-row lg:gap-12">
      <header className="mb-8 lg:sticky lg:top-8 lg:mb-0 lg:h-fit lg:w-48 lg:shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-full bg-gradient-to-br from-lav-200 to-sage-400" aria-hidden />
          <span className="font-display text-2xl">ZenZone</span>
        </div>
        <p className="mt-1 hidden text-sm text-dusk lg:block">Calm for exam season.</p>

        <nav aria-label="Main" className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              aria-current={page === n.id ? 'page' : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-left text-sm transition-colors ${
                page === n.id ? 'bg-sage-600 text-white' : 'text-ink hover:bg-sage-100'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <label className="mt-6 hidden items-start gap-2 text-xs text-dusk lg:flex">
          <input type="checkbox" className="mt-0.5 accent-sage-600" checked={dimmerOn} onChange={(e) => setDimmerOn(e.target.checked)} />
          Remind me to rest my eyes after 45 minutes
        </label>
      </header>

      <main className="min-w-0 flex-1">
        {page === 'breathe' && <BreathePage onSos={() => setSos(true)} />}
        {page === 'meditate' && <MeditationTimer />}
        {page === 'sounds' && <Soundscapes />}
        {page === 'yoga' && <YogaGallery />}
        {page === 'journal' && <MoodJournal />}
        {page === 'focus' && <FocusPage />}
        {page === 'wall' && <CalmWall />}
      </main>

      {sos && <SosMode onClose={() => setSos(false)} />}
      {dimmer.due && !sos && <EyeBreak minutes={dimmer.minutesStudied} onDone={dimmer.reset} />}
    </div>
  );
}
