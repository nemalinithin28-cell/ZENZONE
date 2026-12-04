# ZenZone: CalmCode Retreat

A small, calm stress-relief web app for students in exam season. No accounts, no subscriptions, no audio files: every sound is synthesised in the browser.

## What's in it

- **Box breathing** (4-4-4-4): one `performance.now()` clock drives the circle scale, the countdown and the chimes, so they stay in sync. Optional spoken cues.
- **Exam panic SOS**: full-screen two-minute routine (24s grounding prompts, then 96s of box breathing over rain). Asks for a before/after stress rating and logs it.
- **Meditation timer**: 2-10 minutes, opening and closing bells, optional chime every minute, streak and total minutes.
- **Background sounds**: gentle rain, forest birds, white noise, temple bells, each with its own volume. They keep playing across pages.
- **Ten chair-friendly stretches** with steps, breathing prompts and a hold timer.
- **Mood and stress journal**: stress 1-5, mood emoji, short note, 20 reflection prompts, weekly Chart.js trend.
- **Focus**: template-based worry reframes (runs locally, no AI service) and 8-12 Hz binaural beats.
- **Eye-rest reminder** after 45 minutes of active time (`?dim=1` in the URL tests it at one minute).
- **Campus Calm Wall**: anonymous 140-character notes, rate limited on the server.

## Run it

```bash
npm install
npm run dev        # web on http://localhost:5173, API on http://localhost:3001
```

Production:

```bash
npm run build
npm start          # Express serves the built app and the API on http://localhost:3001
```

## How it's put together

- `src/` React + TypeScript + Tailwind. Pages live in `src/components`.
- `src/lib/audio.ts` the Web Audio engine (chimes, bells, soundscapes, binaural beats).
- `src/lib/storage.ts` localStorage is the source of truth for moods and sessions.
- `server/index.ts` Express API. Mood entries are mirrored per anonymous user id; wall notes are shared. Data is a JSON file (`server/data/db.json`), so there is no native SQLite build step.
- If the API is down, everything still works except posting to the wall.

## Notes

- Browsers block audio until a click, so all sound starts from a button press.
- Binaural beats need headphones. The evidence for focus benefits is modest.
- This is a wellbeing aid, not medical care. If you are in real distress, talk to your campus counselling service or someone you trust.
