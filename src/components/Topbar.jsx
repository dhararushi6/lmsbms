import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Coins, Flame, LogOut, Menu, Moon, Search, Settings, User, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ courses: [], contests: [] });

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [profileOpen, setProfileOpen] = useState(false);
  const [accountModal, setAccountModal] = useState(null); // 'profile' | 'settings' | null
  const [themeToast, setThemeToast] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loadNotifications = async () => {
    try {
      const data = await apiFetch('/api/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  // Cmd+K / Ctrl+K shortcut for global search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Outside click closes dropdowns
  useEffect(() => {
    const onClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setSearchResults({ courses: [], contests: [] });
        return;
      }
      try {
        const res = await apiFetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res);
      } catch {
        // ignore
      }
    }, 180);
    return () => clearTimeout(t);
  }, [searchQuery, searchOpen]);

  const handleMarkAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    setUnreadCount(0);
  };

  return (
    <>
      <header className="h-topbar sticky top-0 z-20 bg-canvas/95 backdrop-blur border-b border-border-subtle px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Left: mobile menu + search trigger */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="w-full max-w-[260px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-btn bg-surface border border-border-subtle text-text-secondary hover:border-border-hover text-sm transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <Search size={15} className="text-text-muted shrink-0" />
              <span className="text-text-muted truncate">Search...</span>
            </span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-elevated border border-border-subtle text-[10px] font-medium text-text-secondary">
              ⌘ K
            </kbd>
          </button>
        </div>

        {/* Right: streak, XP, theme, bell, profile */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2B180E] border border-accent-flame/30 text-accent-amber text-xs font-semibold">
            <Flame size={13} className="text-accent-flame" />
            <span>{user?.streak_days ?? 2} day streak</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2A1F0D] border border-accent-gold/30 text-accent-gold-bright text-xs font-semibold">
            <Coins size={13} className="text-accent-gold" />
            <span>{user?.xp ?? 6948}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setThemeToast(true);
              setTimeout(() => setThemeToast(false), 2000);
            }}
            title="Dark theme active"
            className="p-2 rounded-btn text-text-secondary hover:text-white hover:bg-elevated transition-colors"
          >
            <Moon size={16} />
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-btn text-text-secondary hover:text-white hover:bg-elevated transition-colors"
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-accent-red text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-card bg-surface border border-border-subtle shadow-auth-card overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs text-brand-blue hover:underline"
                    >
                      <CheckCheck size={13} />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle/70">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-text-muted text-center">No notifications</div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className={`p-3.5 text-xs ${n.is_read ? 'opacity-65' : 'bg-elevated/40'}`}>
                        <div className="font-semibold text-white">{n.title}</div>
                        <div className="text-text-secondary mt-0.5">{n.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu Trigger matching Image 5 */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center justify-center px-2 py-1.5 rounded-btn hover:bg-elevated transition-colors"
              title={user?.email}
              aria-label="Account menu"
            >
              <span className="relative flex flex-col items-center justify-center w-2 h-6">
                <span className="w-1 h-6 rounded-full bg-brand-blue" />
                <span className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-blue ring-2 ring-canvas" />
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-card bg-[#0D131F] border border-border-subtle shadow-auth-card overflow-hidden z-50">
                <div className="px-4 py-3.5 border-b border-border-subtle">
                  <div className="text-[13px] font-medium text-text-secondary truncate">
                    {user?.email}
                  </div>
                  <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-brand-blue/15 text-brand-blue text-[11px] font-bold uppercase tracking-wide">
                    {user?.role || 'STUDENT'}
                  </span>
                </div>
                <div className="p-1.5 space-y-0.5 border-b border-border-subtle">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setAccountModal('profile');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-btn text-sm font-medium text-text-primary hover:bg-elevated transition-colors"
                  >
                    <User size={15} className="text-text-secondary" />
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setAccountModal('settings');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-btn text-sm font-medium text-text-primary hover:bg-elevated transition-colors"
                  >
                    <Settings size={15} className="text-text-secondary" />
                    Settings
                  </button>
                </div>
                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-btn text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {themeToast && (
        <div className="fixed bottom-4 right-4 z-50 px-3.5 py-2 rounded-btn bg-surface border border-border-subtle text-xs text-text-secondary shadow-auth-card">
          Portal dark mode matches the active workspace preset.
        </div>
      )}

      {accountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-surface border border-border-subtle p-6 shadow-auth-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white capitalize">{accountModal}</h3>
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                className="p-1 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
              >
                <X size={17} />
              </button>
            </div>
            {accountModal === 'profile' ? (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-btn bg-canvas border border-border-subtle space-y-1.5">
                  <div className="text-text-muted">Full Name</div>
                  <div className="text-sm font-semibold text-white">{user?.name}</div>
                </div>
                <div className="p-3.5 rounded-btn bg-canvas border border-border-subtle space-y-1.5">
                  <div className="text-text-muted">Logged-in Google ID</div>
                  <div className="text-sm font-medium text-brand-blue">{user?.email}</div>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-btn bg-canvas border border-border-subtle">
                    <div className="text-text-muted">Role</div>
                    <div className="text-sm font-semibold text-white uppercase mt-0.5">{user?.role}</div>
                  </div>
                  <div className="p-3 rounded-btn bg-canvas border border-border-subtle">
                    <div className="text-text-muted">Level</div>
                    <div className="text-sm font-semibold text-white mt-0.5">{user?.level}</div>
                  </div>
                  <div className="p-3 rounded-btn bg-canvas border border-border-subtle">
                    <div className="text-text-muted">Total XP</div>
                    <div className="text-sm font-semibold text-accent-gold mt-0.5">{user?.xp}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-text-secondary">
                <div className="p-3.5 rounded-btn bg-canvas border border-border-subtle flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">Connected Google Account</div>
                    <div className="text-text-muted mt-0.5">{user?.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-accent-green/15 text-accent-green font-semibold">
                    Active
                  </span>
                </div>
                <div className="p-3.5 rounded-btn bg-canvas border border-border-subtle flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">Contest Proctoring Alerts</div>
                    <div className="text-text-muted mt-0.5">Show live proctoring telemetry in Contest Detail</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-brand-blue/15 text-brand-blue font-semibold">
                    Enabled
                  </span>
                </div>
              </div>
            )}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                className="px-4 py-2 rounded-btn bg-brand-blue text-slate-950 font-semibold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Command Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-card bg-surface border border-border-subtle shadow-auth-card overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border-subtle">
              <Search size={16} className="text-text-muted" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses or contests..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded text-text-muted hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-3 max-h-80 overflow-y-auto space-y-3">
              {!searchQuery.trim() ? (
                <div className="text-xs text-text-muted py-4 text-center">
                  Type to search courses (e.g. Competitive Coding) or contests (e.g. CIE 3)...
                </div>
              ) : searchResults.courses.length === 0 && searchResults.contests.length === 0 ? (
                <div className="text-xs text-text-muted py-4 text-center">No matching courses or contests found.</div>
              ) : (
                <>
                  {searchResults.courses.length > 0 && (
                    <div>
                      <div className="text-eyebrow uppercase text-text-muted px-2 mb-1">Courses</div>
                      {searchResults.courses.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/courses/${c.id}`);
                          }}
                          className="w-full text-left px-3 py-2 rounded-btn hover:bg-elevated flex items-center justify-between text-sm text-white"
                        >
                          <span>{c.title}</span>
                          <span className="text-xs text-text-muted">{c.category}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.contests.length > 0 && (
                    <div>
                      <div className="text-eyebrow uppercase text-text-muted px-2 mb-1">Contests</div>
                      {searchResults.contests.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/contests/${c.id}`);
                          }}
                          className="w-full text-left px-3 py-2 rounded-btn hover:bg-elevated flex items-center justify-between text-sm text-white"
                        >
                          <span>{c.title}</span>
                          <span className="text-xs text-accent-green uppercase">{c.status}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

