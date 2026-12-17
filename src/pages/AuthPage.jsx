import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Brain, Eye, EyeOff, Github, Target } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'signin' }) {
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = () => {
    navigate('/auth/google');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-canvas text-text-primary">
      {/* Left Auth Column */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px] rounded-card bg-surface border border-border-subtle p-7 sm:p-8 shadow-auth-card">
          <h1 className="text-2xl font-bold text-white">
            {mode === 'signin' ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            {mode === 'signin'
              ? 'Enter your credentials to access your account'
              : 'Enter your details to start your engineering journey'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-btn bg-red-500/10 border border-red-500/30 text-xs text-red-400">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="mt-4 p-3 rounded-btn bg-brand-blue/10 border border-brand-blue/30 text-xs text-brand-blue">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Manshi Yadav"
                  className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-text-primary">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('manshi@example.com');
                      setPassword('Demo@1234');
                      setInfoMsg('Filled seeded demo credentials (manshi@example.com / Demo@1234).');
                    }}
                    className="text-xs text-text-secondary hover:text-brand-blue transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-btn bg-canvas border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-btn bg-[#25AEF8] hover:bg-brand-blue-hover text-slate-950 font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {loading ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6 flex items-center">
            <div className="flex-1 border-t border-border-subtle" />
            <span className="px-3 text-eyebrow uppercase text-text-muted">OR CONTINUE WITH</span>
            <div className="flex-1 border-t border-border-subtle" />
          </div>

          {/* OAuth demo buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleClick}
              className="flex items-center justify-center gap-2 py-2.5 rounded-btn bg-canvas border border-border-subtle hover:border-border-hover text-sm font-medium text-white transition-colors"
            >
              <span className="font-bold text-sm bg-gradient-to-r from-blue-400 via-red-400 to-yellow-400 bg-clip-text text-transparent">
                G
              </span>
              <span>Google</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setError('');
                setLoading(true);
                try {
                  await login('manshikumari.cs24@bmsce.ac.in', 'Demo@1234');
                  navigate('/dashboard');
                } catch (err) {
                  setError(err.message);
                } finally {
                  setLoading(false);
                }
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-btn bg-canvas border border-border-subtle hover:border-border-hover text-sm font-medium text-white transition-colors"
            >
              <Github size={16} />
              <span>GitHub</span>
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-text-secondary">
            {mode === 'signin' ? (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setInfoMsg('');
                  }}
                  className="text-brand-blue font-medium hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                    setInfoMsg('');
                  }}
                  className="text-brand-blue font-medium hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        {/* Unobtrusive seeded credentials hint */}
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setEmail('manshikumari.cs24@bmsce.ac.in');
            setPassword('Demo@1234');
            setError('');
          }}
          className="mt-4 text-xs text-text-muted hover:text-text-secondary transition-colors"
        >
          Demo account: <span className="text-text-secondary underline">manshikumari.cs24@bmsce.ac.in</span> /{' '}
          <span className="text-text-secondary">Demo@1234</span> (or click Google above)
        </button>
      </div>

      {/* Right Feature Showcase Column (matches Screenshot 2) */}
      <div className="auth-showcase-bg hidden lg:flex flex-col justify-between p-12 border-l border-border-subtle/50">
        <div className="max-w-lg my-auto">
          <Link to="/">
            <BrandLogo showText />
          </Link>

          <h2 className="mt-9 text-4xl font-extrabold text-white tracking-tight leading-[1.15]">
            Your engineering
            <br />
            journey starts here.
          </h2>
          <p className="mt-4 text-base text-text-secondary leading-relaxed">
            Master coding, complete AI interviews, and get hired. One platform for everything you need to succeed.
          </p>

          <div className="mt-9 space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-card bg-white/[0.03] border border-white/[0.08] backdrop-blur-sm max-w-md">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                <Target size={18} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">100+ Enterprise JDs</div>
                <div className="text-xs text-text-secondary mt-0.5">Train for specific roles</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-card bg-white/[0.03] border border-white/[0.08] backdrop-blur-sm max-w-md ml-7">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Brain size={18} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">20 AI Agents</div>
                <div className="text-xs text-text-secondary mt-0.5">Your personal coding tutor</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-card bg-white/[0.03] border border-white/[0.08] backdrop-blur-sm max-w-md">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                <Award size={18} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Live AI Interviews</div>
                <div className="text-xs text-text-secondary mt-0.5">Practice with voice AI</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-text-muted pt-6">
          <div className="flex items-center gap-3">
            <span>© 2026 BMSCE LMS</span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-text-secondary">
              Demo project
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/" className="hover:text-white transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

