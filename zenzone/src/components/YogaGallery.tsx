import { useEffect, useState } from 'react';
import { poses, type Pose } from '../data/poses';
import { audio } from '../lib/audio';

function PoseCard({ pose, open, onToggle }: { pose: Pose; open: boolean; onToggle: () => void }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      audio.chime(528, 0.12, 2);
      setLeft(null);
      return;
    }
    const t = window.setTimeout(() => setLeft((l) => (l === null ? null : l - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [left]);

  return (
    <article className="panel">
      <button className="flex w-full items-start gap-4 text-left" onClick={onToggle} aria-expanded={open}>
        <span className={`mt-1 h-10 w-10 shrink-0 rounded-full ${pose.hue}`} aria-hidden />
        <span>
          <h2 className="text-2xl">{pose.name}</h2>
          <span className="text-sm text-dusk">{pose.area}, about {pose.hold}s</span>
        </span>
      </button>

      {open && (
        <div className="mt-4 text-[0.95rem] leading-relaxed">
          <p className="text-dusk">{pose.benefit}</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5">
            {pose.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 italic text-dusk">{pose.breath}</p>
          <div className="mt-4 flex items-center gap-3">
            {left === null ? (
              <button
                className="btn btn-primary"
                onClick={() => {
                  audio.ensure();
                  setLeft(pose.hold);
                }}
              >
                Hold for {pose.hold}s
              </button>
            ) : (
              <>
                <span className="font-display text-3xl tabular-nums">{left}s</span>
                <button className="btn btn-quiet" onClick={() => setLeft(null)}>
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function YogaGallery() {
  const [openId, setOpenId] = useState<string | null>(poses[0].id);
  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">Ten stretches you can do on a chair</h1>
      <p className="mt-3 max-w-lg text-dusk">
        Nothing here needs a mat or a change of clothes. Stretch to a mild pull, never to pain.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {poses.map((p) => (
          <PoseCard key={p.id} pose={p} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? null : p.id)} />
        ))}
      </div>
    </div>
  );
}
