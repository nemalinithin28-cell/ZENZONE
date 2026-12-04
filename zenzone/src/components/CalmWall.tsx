import { useEffect, useState } from 'react';
import { getWall, postWall, type WallNote } from '../lib/api';

const offlineNotes: WallNote[] = [
  { id: 'o1', text: 'You have prepared more than you think.', ts: Date.now() - 3_600_000 },
  { id: 'o2', text: 'Everyone in that hall is nervous too.', ts: Date.now() - 7_200_000 },
];

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

export default function CalmWall() {
  const [notes, setNotes] = useState<WallNote[]>([]);
  const [online, setOnline] = useState(true);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    void getWall().then((n) => {
      if (n) setNotes(n);
      else {
        setOnline(false);
        setNotes(offlineNotes);
      }
    });
  }, []);

  async function post() {
    const res = await postWall(text);
    if (res.ok && res.note) {
      setNotes((n) => [res.note!, ...n]);
      setText('');
      setMsg('Posted. Thanks for looking out for someone.');
    } else {
      setMsg(res.error ?? 'Could not post.');
    }
  }

  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">Campus Calm Wall</h1>
      <p className="mt-3 max-w-lg text-dusk">Short, anonymous notes from students to students. Leave one for whoever reads it next.</p>

      {!online && (
        <p className="mt-4 rounded-2xl bg-lav-50 p-3 text-sm text-dusk">
          The server is not running, so you are seeing sample notes and posting is off. Start it with <code>npm run dev</code>.
        </p>
      )}

      <div className="panel mt-6">
        <label htmlFor="wall" className="text-sm text-dusk">Your note ({140 - text.length} characters left)</label>
        <textarea
          id="wall"
          rows={2}
          maxLength={140}
          value={text}
          disabled={!online}
          onChange={(e) => setText(e.target.value)}
          className="mt-2 w-full resize-none rounded-2xl border border-sage-200 bg-white/80 p-3 text-sm focus:border-lav-400 disabled:opacity-50"
          placeholder="Something you wish someone had told you this week"
        />
        <div className="mt-3 flex items-center gap-3">
          <button className="btn btn-primary" disabled={!online || text.trim().length < 3} onClick={post}>
            Post anonymously
          </button>
          {msg && <span className="text-sm text-dusk">{msg}</span>}
        </div>
      </div>

      <ul className="mt-6 columns-1 gap-4 sm:columns-2">
        {notes.map((n, i) => (
          <li key={n.id} className={`mb-4 break-inside-avoid rounded-2xl p-4 ring-1 ${i % 3 === 0 ? 'bg-lav-50 ring-lav-100' : i % 3 === 1 ? 'bg-sage-50 ring-sage-100' : 'bg-paper ring-sage-100'}`}>
            <p>{n.text}</p>
            <p className="mt-2 text-xs text-dusk">{ago(n.ts)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
