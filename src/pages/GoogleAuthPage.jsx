import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowLeft, UserPlus } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

const FALLBACK_GOOGLE_ACCOUNTS = [
  { name: 'Manshi Kumari', email: 'manshikumari.cs24@bmsce.ac.in', initials: 'M', color: '#D94F1E' },
  { name: 'Manshi Yadav', email: 'manshiyadav367@gmail.com', initials: 'M', color: '#2E7D32' },
  { name: 'Anshika Gupta', email: 'anshikagupta.cs24@bmsce.ac.in', initials: 'A', color: '#7E57C2' },
  { name: 'manshi ydv', email: 'manshiydv81@gmail.com', initials: 'm', color: '#689F38' },
  { name: 'Lalit Kumar Sureliya', email: 'lalitkumar.cs24@bmsce.ac.in', initials: 'L', color: '#0097A7' },
  { name: 'Anshika Ramesh', email: 'anshikaramesh.cs24@bmsce.ac.in', initials: 'A', color: '#00796B' },
  { name: 'Bandita Agrawal', email: 'banditaagrawal.cs24@bmsce.ac.in', initials: 'B', color: '#558B2F' },
];

export default function GoogleAuthPage() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState(FALLBACK_GOOGLE_ACCOUNTS);
  const [loadingList, setLoadingList] = useState(false);
  const [signingInEmail, setSigningInEmail] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/auth/google-accounts')
      .then((res) => {
        if (Array.isArray(res.accounts) && res.accounts.length > 0) {
          setAccounts(res.accounts);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, []);

  const handleSelectAccount = async (acc) => {
    setError('');
    setSigningInEmail(acc.email);
    try {
      await loginWithGoogle(acc.email, acc.name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setSigningInEmail('');
    }
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!customEmail.trim() || !customEmail.includes('@')) {
      setError('Please enter a valid Google email address.');
      return;
    }
    setSigningInEmail(customEmail.trim());
    try {
      await loginWithGoogle(customEmail.trim(), customName.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setSigningInEmail('');
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1F20] text-[#E3E3E3] flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[820px] rounded-[24px] bg-[#0E0E0E] border border-white/10 shadow-auth-card overflow-hidden">
        {/* Top Header */}
        <div className="px-6 sm:px-8 py-4 border-b border-white/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Multicolored Google G */}
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span className="text-sm font-medium text-[#E3E3E3]">Sign in with Google</span>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
        </div>

        {/* Main Split Body matching Image 3 */}
        <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <h1 className="text-3xl sm:text-[34px] font-normal text-white leading-tight">
              Choose an account
            </h1>
            <p className="mt-3 text-sm text-[#C4C7C5]">
              to continue to <span className="text-[#8AB4F8] font-medium">bmsce.in</span>
            </p>
            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                {error}
              </div>
            )}
          </div>

          <div className="md:col-span-7 relative">
            {customMode ? (
              <form onSubmit={handleCustomSubmit} className="space-y-4 py-2">
                <div className="text-sm font-medium text-white">Sign in with another Google ID</div>
                <div>
                  <label className="block text-xs text-[#C4C7C5] mb-1.5">Google Email</label>
                  <input
                    autoFocus
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="yourname.cs24@bmsce.ac.in"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1E1F20] border border-white/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8AB4F8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C4C7C5] mb-1.5">Full Name (optional)</label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1E1F20] border border-white/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8AB4F8]"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMode(false);
                      setError('');
                    }}
                    className="px-4 py-2 rounded-full text-xs font-medium text-[#8AB4F8] hover:bg-white/5"
                  >
                    Back to accounts
                  </button>
                  <button
                    type="submit"
                    disabled={Boolean(signingInEmail)}
                    className="px-5 py-2 rounded-full bg-[#8AB4F8] hover:bg-[#A8C7FA] text-[#062E6F] text-xs font-semibold disabled:opacity-60"
                  >
                    {signingInEmail ? 'Signing in...' : 'Continue'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="max-h-[400px] overflow-y-auto divide-y divide-white/15 pr-1">
                {loadingList ? (
                  <div className="py-8 text-xs text-slate-400">Loading Google accounts...</div>
                ) : (
                  accounts.map((acc) => {
                    const busy = signingInEmail === acc.email;
                    return (
                      <button
                        key={acc.email}
                        type="button"
                        disabled={Boolean(signingInEmail)}
                        onClick={() => handleSelectAccount(acc)}
                        className="w-full text-left py-3 px-3 rounded-lg hover:bg-white/[0.06] transition-colors flex items-center gap-3.5 disabled:opacity-60"
                      >
                        <span
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
                          style={{ backgroundColor: acc.color }}
                        >
                          {acc.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-[#E3E3E3] truncate">{acc.name}</div>
                          <div className="text-xs text-[#C4C7C5] truncate">{acc.email}</div>
                        </div>
                        {busy && <span className="text-xs text-[#8AB4F8]">Signing in...</span>}
                      </button>
                    );
                  })
                )}

                <button
                  type="button"
                  onClick={() => setCustomMode(true)}
                  className="w-full text-left py-3.5 px-3 rounded-lg hover:bg-white/[0.06] transition-colors flex items-center gap-3.5"
                >
                  <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#E3E3E3] shrink-0">
                    <UserPlus size={16} />
                  </span>
                  <span className="text-sm font-medium text-[#E3E3E3]">Use another account</span>
                </button>
              </div>
            )}

            {!customMode && accounts.length > 5 && (
              <div className="pointer-events-none flex justify-center -mt-4">
                <span className="w-8 h-8 rounded-full bg-[#004A77] text-white flex items-center justify-center shadow-lg opacity-90">
                  <ArrowDown size={15} />
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

