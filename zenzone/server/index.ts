import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, 'data', 'db.json');
const DIST = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT) || 3001;

interface MoodLog {
  id: string;
  ts: number;
  day: string;
  stress: number;
  mood: string;
  note: string;
  source: 'journal' | 'sos';
}
interface WallNote {
  id: string;
  text: string;
  ts: number;
}
interface Db {
  moods: Record<string, MoodLog[]>; // keyed by anonymous user id
  wall: WallNote[];
}

// A tiny JSON file keeps the project dependency-light (no native SQLite build needed).
function loadDb(): Db {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as Db;
  } catch {
    return { moods: {}, wall: seedWall() };
  }
}

function seedWall(): WallNote[] {
  const now = Date.now();
  const lines = [
    'Past exams do not predict this one. You are still learning.',
    'Drink some water. Then one more topic. You are closer than you feel.',
    'Everyone in that exam hall is nervous too.',
    'Sleep is a study technique. Be kind to your brain tonight.',
  ];
  return lines.map((text, i) => ({ id: `seed${i}`, text, ts: now - (i + 1) * 3_600_000 }));
}

let db = loadDb();
function saveDb() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const app = express();
app.use(express.json({ limit: '10kb' }));

const userFrom = (req: express.Request) => {
  const raw = String(req.header('x-zen-user') ?? '');
  return /^u_[a-z0-9]{6,40}$/i.test(raw) ? raw : null;
};

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/moods', (req, res) => {
  const user = userFrom(req);
  if (!user) return res.status(400).json({ error: 'Missing user id.' });
  res.json(db.moods[user] ?? []);
});

app.post('/api/moods', (req, res) => {
  const user = userFrom(req);
  if (!user) return res.status(400).json({ error: 'Missing user id.' });
  const b = req.body as Partial<MoodLog>;
  const stress = Number(b.stress);
  if (!b.id || !Number.isInteger(stress) || stress < 1 || stress > 5) {
    return res.status(400).json({ error: 'Stress must be a whole number from 1 to 5.' });
  }
  const entry: MoodLog = {
    id: String(b.id).slice(0, 40),
    ts: Number(b.ts) || Date.now(),
    day: String(b.day ?? '').slice(0, 10),
    stress,
    mood: String(b.mood ?? '').slice(0, 8),
    note: String(b.note ?? '').slice(0, 600),
    source: b.source === 'sos' ? 'sos' : 'journal',
  };
  const list = (db.moods[user] ??= []);
  if (!list.some((m) => m.id === entry.id)) list.push(entry);
  saveDb();
  res.status(201).json(entry);
});

// ---- Campus Calm Wall: anonymous notes, short and rate-limited ----------------
const lastPost = new Map<string, number[]>();

app.get('/api/wall', (_req, res) => {
  res.json([...db.wall].sort((a, b) => b.ts - a.ts).slice(0, 60));
});

app.post('/api/wall', (req, res) => {
  const text = String((req.body as { text?: unknown }).text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < 3) return res.status(400).json({ error: 'Write a few words first.' });
  if (text.length > 140) return res.status(400).json({ error: 'Keep it under 140 characters.' });

  const who = userFrom(req) ?? req.ip ?? 'anon';
  const now = Date.now();
  const recent = (lastPost.get(who) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 3) return res.status(429).json({ error: 'Three notes a minute is the limit. Try again shortly.' });
  lastPost.set(who, [...recent, now]);

  const note: WallNote = { id: `n${now.toString(36)}${Math.random().toString(36).slice(2, 5)}`, text, ts: now };
  db.wall.push(note);
  if (db.wall.length > 300) db.wall = db.wall.slice(-300);
  saveDb();
  res.status(201).json(note);
});

// In production, serve the built React app from the same server.
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get('*', (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`ZenZone API listening on http://localhost:${PORT}`);
});
