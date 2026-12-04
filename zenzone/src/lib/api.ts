import type { MoodLog } from './storage';
import { userId } from './storage';

// Every call here is best-effort. If the backend is not running (for example when the
// static build is hosted somewhere without Node) the app keeps working from localStorage.

const headers = () => ({ 'Content-Type': 'application/json', 'x-zen-user': userId() });

export async function pushMood(entry: MoodLog): Promise<void> {
  try {
    await fetch('/api/moods', { method: 'POST', headers: headers(), body: JSON.stringify(entry) });
  } catch {
    /* offline, ignore */
  }
}

export async function pullMoods(): Promise<MoodLog[]> {
  try {
    const res = await fetch('/api/moods', { headers: headers() });
    if (!res.ok) return [];
    return (await res.json()) as MoodLog[];
  } catch {
    return [];
  }
}

export interface WallNote {
  id: string;
  text: string;
  ts: number;
}

export async function getWall(): Promise<WallNote[] | null> {
  try {
    const res = await fetch('/api/wall');
    if (!res.ok) return null;
    return (await res.json()) as WallNote[];
  } catch {
    return null;
  }
}

export async function postWall(text: string): Promise<{ ok: boolean; error?: string; note?: WallNote }> {
  try {
    const res = await fetch('/api/wall', { method: 'POST', headers: headers(), body: JSON.stringify({ text }) });
    const body = await res.json();
    if (!res.ok) return { ok: false, error: body.error ?? 'Could not post your note.' };
    return { ok: true, note: body as WallNote };
  } catch {
    return { ok: false, error: 'The server is not reachable right now.' };
  }
}
