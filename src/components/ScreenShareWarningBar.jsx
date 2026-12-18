import { useEffect, useState } from 'react';

export default function ScreenShareWarningBar({ active, onStopSharing }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (active) setHidden(false);
  }, [active]);

  if (!active || hidden) return null;

  const host = typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : 'lms.bmsce.in';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-3.5 py-2 text-xs text-[#1f2937] shadow-2xl whitespace-nowrap max-w-[92vw]"
    >
      <span className="inline-flex items-center gap-1.5 font-medium text-[#1f2937]">
        <span className="inline-flex items-center gap-0.5 text-slate-400 font-bold tracking-tighter" aria-hidden="true">
          <span>|</span>
          <span>|</span>
        </span>
        <span>{host} is in fullscreen mode.</span>
      </span>
      <button
        type="button"
        onClick={onStopSharing}
        className="rounded-full bg-[#1a73e8] hover:bg-[#1557b0] px-3 py-1 text-xs font-semibold text-white transition-colors"
      >
        Exit fullscreen
      </button>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="text-xs font-medium text-[#1a73e8] hover:underline"
      >
        Hide
      </button>
    </div>
  );
}
