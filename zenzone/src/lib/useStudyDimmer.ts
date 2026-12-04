import { useEffect, useState } from 'react';

const DEFAULT_MINUTES = 45;

/**
 * Counts visible, active time in the tab. After the limit it asks for an eye break.
 * Add ?dim=1 to the URL to test it with a one-minute limit.
 */
export function useStudyDimmer(enabled: boolean) {
  const param = Number(new URLSearchParams(window.location.search).get('dim'));
  const limit = (param > 0 ? param : DEFAULT_MINUTES) * 60;
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [enabled]);

  return {
    due: enabled && seconds >= limit,
    minutesStudied: Math.floor(seconds / 60),
    reset: () => setSeconds(0),
  };
}
