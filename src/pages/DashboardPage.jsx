import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Flame,
  Star,
  Target,
  Trophy,
  Video,
  X,
  Zap,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';

function getGreeting() {
  return { title: 'Good afternoon', sub: 'Afternoon grind — keep that learning streak alive.' };
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionCode, setSessionCode] = useState('');
  const [sessionJoined, setSessionJoined] = useState(false);

  const sessionModalOpen = searchParams.get('session') === '1';

  useEffect(() => {
    let active = true;
    apiFetch('/api/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const greeting = getGreeting();

  return (
    <AppLayout>
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-14 w-72 rounded-card bg-surface" />
          <div className="h-28 rounded-card bg-surface" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 rounded-card bg-surface" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="p-6 rounded-card bg-red-500/10 border border-red-500/30 text-sm text-red-400">
          Failed to load dashboard: {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Greeting */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {greeting.title}, {data.user.name.split(' ')[0]}! 👋
            </h1>
            <p className="mt-1 text-sm text-text-secondary">{greeting.sub}</p>
          </div>

          {/* Level Progress Card (matches Screenshot 3) */}
          <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-accent-gold flex items-center justify-center shrink-0 shadow-sm">
                  <Star size={20} className="text-white fill-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Level {data.levelInfo.level}</span>
                    <span className="px-2 py-0.5 rounded-full bg-brand-blue/15 text-brand-blue text-[11px] font-semibold">
                      {data.levelInfo.rank}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {data.levelInfo.xpToNext.toLocaleString()} XP to next level
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xl font-bold text-accent-gold">
                  {data.stats.totalXp.toLocaleString()} XP
                </div>
                <div className="text-eyebrow uppercase text-text-muted">TOTAL EXPERIENCE</div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-text-secondary mb-1.5">
                <span>{data.levelInfo.minXp.toLocaleString()} XP</span>
                <span>{data.levelInfo.maxXp.toLocaleString()} XP</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-elevated overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-blue transition-all duration-500"
                  style={{ width: `${data.levelInfo.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 4 Gradient KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div
              className="rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between min-h-[138px]"
              style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-white/90">Total XP</div>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight">
                    {data.stats.totalXp.toLocaleString()}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-btn bg-white/20 flex items-center justify-center">
                  <Trophy size={19} />
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-white/20 text-xs font-medium text-white/90">
                Level {data.levelInfo.level}
              </div>
            </div>

            <div
              className="rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between min-h-[138px]"
              style={{ background: 'linear-gradient(135deg, #F97316 0%, #EF4444 100%)' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-white/90">Current Streak</div>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight">
                    {data.stats.streakDays} days
                  </div>
                </div>
                <div className="w-10 h-10 rounded-btn bg-white/20 flex items-center justify-center">
                  <Flame size={19} />
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-white/20 text-xs font-medium text-white/90">
                Keep it up! 🔥
              </div>
            </div>

            <div
              className="rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between min-h-[138px] cursor-pointer hover:brightness-105 transition"
              style={{ background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)' }}
              onClick={() => navigate('/courses?tab=my')}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-white/90">Courses</div>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight">
                    {data.stats.activeCourses}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-btn bg-white/20 flex items-center justify-center">
                  <BookOpen size={19} />
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-white/20 text-xs font-medium text-white/90">
                Active enrollments
              </div>
            </div>

            <div
              className="rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between min-h-[138px]"
              style={{ background: 'linear-gradient(135deg, #22C55E 0%, #10B981 100%)' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-white/90">Assignments</div>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight">
                    {data.stats.assignmentsCompleted}/{data.stats.assignmentsTotal}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-btn bg-white/20 flex items-center justify-center">
                  <Target size={19} />
                </div>
              </div>
              <div className="pt-3 mt-3 border-t border-white/20 text-xs font-medium text-white/90">
                {Math.max(0, data.stats.assignmentsTotal - data.stats.assignmentsCompleted)} pending
              </div>
            </div>
          </div>

          {/* Lower 2-column section: My Courses + Today's Challenge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen size={17} className="text-brand-blue" />
                  <h2 className="text-base font-semibold text-white">My Courses</h2>
                </div>
                <Link
                  to="/courses?tab=my"
                  className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-brand-blue transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="space-y-3">
                {data.myCourses.map((course) => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-card bg-canvas/70 border border-border-subtle hover:border-border-hover transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-btn bg-thumb flex items-center justify-center shrink-0">
                        <BookOpen size={18} className="text-brand-blue" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{course.title}</div>
                        <div className="text-xs text-text-secondary">
                          {course.category} · {course.instructor_name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:w-48 shrink-0">
                      <div className="flex-1 h-2 rounded-full bg-elevated overflow-hidden">
                        <div
                          className="h-full rounded-full bg-brand-blue"
                          style={{ width: `${course.progress_pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-text-secondary w-9 text-right">
                        {course.progress_pct}%
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div
              className="lg:col-span-4 rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between min-h-[210px]"
              style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-white/90">
                    <Target size={14} />
                    TODAY'S CHALLENGE
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
                    <Zap size={12} />+{data.todaysChallenge.points} pts
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold">{data.todaysChallenge.title}</h3>
                <p className="mt-1 text-xs text-white/85">{data.todaysChallenge.subtitle}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/contests/${data.todaysChallenge.contestId}/arena`)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-white text-indigo-700 font-semibold text-xs hover:bg-white/90 transition-colors"
                >
                  <span>Open Arena</span>
                  <ArrowRight size={14} />
                </button>
                <Link to="/contests" className="text-xs font-medium text-white/85 hover:text-white underline">
                  All contests
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Join Session Modal */}
      {sessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-surface border border-border-subtle p-6 shadow-auth-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Video size={18} className="text-brand-blue" />
                <span>Join Live Session</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSessionJoined(false);
                  setSearchParams({});
                }}
                className="p-1 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
              >
                <X size={17} />
              </button>
            </div>
            {sessionJoined ? (
              <div className="py-4 space-y-3 text-sm text-text-secondary">
                <p className="text-accent-green font-medium">
                  Connected to session room <span className="font-mono text-white">{sessionCode || 'CCO-LIVE'}</span>.
                </p>
                <p className="text-xs">No instructor broadcast is currently active in this local demo.</p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSessionJoined(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs text-text-secondary mb-1.5">Session / Room Code</label>
                  <input
                    value={sessionCode}
                    onChange={(e) => setSessionCode(e.target.value)}
                    placeholder="e.g. CIE3-LIVE"
                    className="w-full px-3.5 py-2 rounded-btn bg-canvas border border-border-subtle text-sm text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchParams({})}
                    className="px-4 py-2 rounded-btn border border-border-subtle text-xs text-text-secondary hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-btn bg-brand-blue text-slate-950 font-semibold text-xs"
                  >
                    Join Room
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}

