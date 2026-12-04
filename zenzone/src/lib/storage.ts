// localStorage is the source of truth in the browser. The Express server keeps a copy
// (see api.ts) so entries survive a cleared cache when the backend is running.

export interface MoodLog {
  id: string;
  ts: number;
  day: string; // yyyy-mm-dd in the user's local time
  stress: number; // 1-5
  mood: string; // emoji
  note: string;
  source: 'journal' | 'sos';
}

export interface Session {
  id: string;
  ts: number;
  day: string;
  minutes: number;
}

const MOOD_KEY = 'zenzone.moods.v1';
const SESSION_KEY = 'zenzone.sessions.v1';
const USER_KEY = 'zenzone.user.v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked (private mode); the app still works for this session
  }
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function dayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function userId(): string {
  let id = read<string>(USER_KEY, '');
  if (!id) {
    id = 'u_' + uid();
    write(USER_KEY, id);
  }
  return id;
}

export function loadMoods(): MoodLog[] {
  return read<MoodLog[]>(MOOD_KEY, []).sort((a, b) => a.ts - b.ts);
}

export function saveMood(entry: Omit<MoodLog, 'id' | 'ts' | 'day'>): MoodLog {
  const full: MoodLog = { ...entry, id: uid(), ts: Date.now(), day: dayKey() };
  write(MOOD_KEY, [...loadMoods(), full]);
  return full;
}

/** Merge entries fetched from the server into local storage (matched by id). */
export function mergeMoods(remote: MoodLog[]) {
  const local = loadMoods();
  const seen = new Set(local.map((m) => m.id));
  const extra = remote.filter((m) => !seen.has(m.id));
  if (extra.length) write(MOOD_KEY, [...local, ...extra]);
}

export function loadSessions(): Session[] {
  return read<Session[]>(SESSION_KEY, []);
}

export function addSession(minutes: number): Session {
  const s: Session = { id: uid(), ts: Date.now(), day: dayKey(), minutes };
  write(SESSION_KEY, [...loadSessions(), s]);
  return s;
}

/** Consecutive days (ending today or yesterday) with at least one finished session. */
export function sessionStreak(): number {
  const days = new Set(loadSessions().map((s) => s.day));
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function totalMinutes(): number {
  return loadSessions().reduce((sum, s) => sum + s.minutes, 0);
}
