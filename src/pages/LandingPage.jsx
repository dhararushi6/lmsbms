import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Footer from '../components/Footer';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Our approach', href: '#approach' },
  { label: 'What it does', href: '#what-it-does' },
  { label: "Who it's for", href: '#who-its-for' },
  { label: 'Accreditation', href: '#accreditation' },
  { label: 'Trust & security', href: '#trust-security' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', department: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleWalkthroughSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.name.trim() || !form.email.trim() || !form.department.trim()) {
      setErrorMsg('Please fill in your name, email, and department.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/walkthrough', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmittedMsg(res.message);
      setForm({ name: '', email: '', department: '', notes: '' });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen hero-ambient-bg text-text-primary flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border-subtle/70 bg-canvas/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo showText gradientText />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-text-secondary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-5 shrink-0">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="text-sm font-medium text-text-primary hover:text-brand-blue transition-colors"
            >
              {user ? 'Go to Dashboard' : 'Sign In'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedMsg('');
                setErrorMsg('');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-slate-950 shadow-sm hover:opacity-95 transition-opacity"
              style={{
                background: 'linear-gradient(90deg, #F97316 0%, #4ADE80 100%)',
              }}
            >
              <span>Request a walkthrough</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="sm:hidden p-2 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
            aria-label="Toggle menu"
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="sm:hidden border-t border-border-subtle bg-surface px-4 py-4 space-y-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="block text-sm text-text-secondary hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/login')}
                className="w-full py-2 rounded-btn border border-border-subtle text-sm font-medium text-white"
              >
                {user ? 'Go to Dashboard' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setModalOpen(true);
                }}
                className="w-full py-2 rounded-full text-sm font-semibold text-slate-950"
                style={{ background: 'linear-gradient(90deg, #F97316 0%, #4ADE80 100%)' }}
              >
                Request a walkthrough
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section (matches Screenshot 1) */}
      <main className="flex-1">
        <section className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center text-center px-4 sm:px-6 py-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1F1610]/90 border border-accent-gold/30 text-accent-gold text-xs sm:text-sm font-medium mb-8">
            <Sparkles size={14} />
            <span>AI that assists. People who decide.</span>
          </div>

          <h1 className="max-w-4xl text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight leading-[1.08] text-white">
            Teaching, assessment
            <br />
            and accreditation in <span className="text-[#2294E6]">one</span>
            <br />
            <span className="text-[#2294E6]">place</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base sm:text-xl text-text-secondary leading-relaxed">
            A single platform for engineering departments — built so that AI carries the routine work, and your
            faculty keep every judgement that matters.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setSubmittedMsg('');
                setErrorMsg('');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-base font-semibold text-slate-950 shadow-kpi-card hover:opacity-95 transition-opacity"
              style={{
                background: 'linear-gradient(90deg, #F97316 0%, #4ADE80 100%)',
              }}
            >
              <span>Request a walkthrough</span>
              <ArrowRight size={17} />
            </button>

            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-surface/80 border border-border-subtle hover:border-border-hover text-base font-semibold text-white transition-colors"
            >
              {user ? 'Open Portal' : 'Sign in'}
            </Link>
          </div>
        </section>

        {/* Anchor sections for top nav links */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div id="approach" className="rounded-card bg-surface/80 border border-border-subtle p-6">
            <h2 className="text-base font-semibold text-white">Our approach</h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Automate repetitive grading, test-case verification, and rubric tracking while faculty retain final
              academic oversight.
            </p>
          </div>
          <div id="what-it-does" className="rounded-card bg-surface/80 border border-border-subtle p-6">
            <h2 className="text-base font-semibold text-white">What it does</h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Combines structured courses, live proctored coding arenas, and real-time analytics in one unified portal.
            </p>
          </div>
          <div id="who-its-for" className="rounded-card bg-surface/80 border border-border-subtle p-6">
            <h2 className="text-base font-semibold text-white">Who it's for</h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Designed for engineering departments, lab instructors, placement cells, and students preparing for
              technical roles.
            </p>
          </div>
          <div id="accreditation" className="rounded-card bg-surface/80 border border-border-subtle p-6">
            <h2 className="text-base font-semibold text-white">Accreditation</h2>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Track course outcomes, CIE assessments, and competency progression with verifiable audit trails.
            </p>
          </div>
          <div id="trust-security" className="rounded-card bg-surface/80 border border-border-subtle p-6 md:col-span-2">
            <div className="flex items-center gap-2 text-white font-semibold text-base">
              <ShieldCheck size={18} className="text-accent-green" />
              <h2>Trust & security</h2>
            </div>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">
              Transparent proctoring integrity telemetry visible to both students and organizers, paired with isolated
              sandboxed code execution.
            </p>
          </div>
        </section>
      </main>

      <Footer />

      {/* Walkthrough Request Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-surface border border-border-subtle p-6 shadow-auth-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Request a walkthrough</h3>
                <p className="text-xs text-text-secondary mt-0.5">See BMSCE LMS in action for your department.</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
              >
                <X size={18} />
              </button>
            </div>

            {submittedMsg ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 size={36} className="text-accent-green mx-auto" />
                <p className="text-sm text-white font-medium">{submittedMsg}</p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-2 px-5 py-2 rounded-btn bg-brand-blue text-slate-950 font-semibold text-sm"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleWalkthroughSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-btn bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                    {errorMsg}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Dr. Ananya Rao"
                    className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Work Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="faculty@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Department</label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Computer Science & Engineering"
                    className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">Notes (optional)</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Batch size, CIE schedule, or goals..."
                    className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-btn border border-border-subtle text-sm text-text-secondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 font-semibold text-sm disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

