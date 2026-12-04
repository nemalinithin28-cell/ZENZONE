// Affirmations are assembled locally from hand-written reframes. No AI service or network call is involved,
// which keeps it instant and private. Matching is simple keyword lookup on what the student typed.

interface Topic {
  keys: string[];
  lines: string[];
}

const topics: Record<string, Topic> = {
  fail: {
    keys: ['fail', 'flunk', 'bad grade', 'low marks', 'backlog', 'fall short'],
    lines: [
      'One exam is one data point. It does not decide who you are or where you end up.',
      'Failing something is information, not a verdict. You would adjust and go again.',
      'You have recovered from setbacks before. That skill comes with you into the hall.',
    ],
  },
  behind: {
    keys: ['behind', 'not enough time', 'too late', 'syllabus', 'not ready', 'unprepared'],
    lines: [
      'You cannot study everything. You can study the next most useful thing. Start there.',
      'Feeling behind is common the night before. Pick the highest-value topic and give it 25 focused minutes.',
      'Partial preparation still earns marks. Every concept you revise now is one less surprise tomorrow.',
    ],
  },
  impostor: {
    keys: ['impost', 'not smart', 'stupid', 'dumb', 'everyone else', 'fraud', 'not good enough', 'compare'],
    lines: [
      'You got here by doing the work. Doubt is not evidence that you do not belong.',
      'Other people look calm on the outside. Most of them are anxious too.',
      'Being a beginner at something hard does not mean you are bad at it.',
    ],
  },
  memory: {
    keys: ['forget', 'blank', 'memory', 'remember', 'mind go'],
    lines: [
      'If your mind blanks, breathe out slowly and start with what you do know. The rest often follows.',
      'Memory is easier to reach when you are calm. Slow breathing is part of your exam prep.',
      'You studied it. Knowledge does not vanish. Under stress it is just harder to reach for a moment.',
    ],
  },
  future: {
    keys: ['future', 'career', 'job', 'parents', 'disappoint', 'placement', 'family'],
    lines: [
      'The people who love you care about you more than any result.',
      'Your path is longer than this one exam. Plenty of good routes exist from here.',
      'Do the best you can with the energy you have today. That is enough to ask of yourself.',
    ],
  },
};

const general = [
  'You have done more than you give yourself credit for. Trust the work.',
  'Calm is a skill and you are practising it right now.',
  'You do not need to feel confident to do well. You only need to start.',
  'Good enough is a real goal. Perfect is not required.',
  'Rest is part of studying. Taking a break is not slacking.',
];

let last = '';

export function makeAffirmation(worry: string): string {
  const text = worry.toLowerCase();
  const matches = Object.values(topics).filter((t) => t.keys.some((k) => text.includes(k)));
  const pool = matches.length ? matches.flatMap((m) => m.lines) : general;
  let pick = pool[Math.floor(Math.random() * pool.length)];
  // avoid showing the same line twice in a row
  if (pool.length > 1 && pick === last) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  last = pick;
  return pick;
}
