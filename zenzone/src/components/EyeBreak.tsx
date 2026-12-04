import { useEffect, useState } from 'react';

const REST_SECONDS = 20;

export default function EyeBreak({ minutes, onDone }: { minutes: number; onDone: () => void }) {
  const [left, setLeft] = useState(REST_SECONDS);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  return (
    <div role="alertdialog" aria-modal="true" aria-label="Eye and posture break" className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-ink/85 px-6 text-center text-mist">
      <h2 className="text-4xl">You have been at it for {minutes} minutes.</h2>
      <p className="mt-4 max-w-md text-lg text-lav-100">
        Look at something far away, drop your shoulders, and stand up if you can. Your eyes get a rest, your back does too.
      </p>
      <button className="btn mt-8 bg-lav-200 px-7 py-3 text-base text-ink hover:bg-lav-100 disabled:opacity-40" disabled={left > 0} onClick={onDone}>
        {left > 0 ? `Rest for ${left}s` : 'Back to studying'}
      </button>
    </div>
  );
}
