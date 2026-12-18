import { useState } from 'react';
import { X } from 'lucide-react';

export default function Footer({ compact = false }) {
  const [legalModal, setLegalModal] = useState(null);

  return (
    <>
      <footer
        className={`w-full border-t border-border-subtle/80 text-xs text-text-muted ${
          compact ? 'py-3 px-6' : 'py-4 px-6'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span>© 2026 BMSCE LMS</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-elevated border border-border-subtle text-[11px] font-medium text-text-secondary">
              Learning Management System
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('Terms of Service')}
              className="hover:text-text-primary transition-colors"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('Privacy Policy')}
              className="hover:text-text-primary transition-colors"
            >
              Privacy
            </button>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-surface border border-border-subtle p-6 shadow-auth-card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-white">{legalModal}</h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is a local demonstration build of BMSCE LMS. All seeded accounts, courses,
              contests, and proctoring logs are stored locally for evaluation purposes only.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-btn bg-brand-blue text-slate-950 font-medium text-sm hover:bg-brand-blue-hover transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

