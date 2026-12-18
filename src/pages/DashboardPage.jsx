import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  Crosshair,
  Flame,
  Medal,
  Mic,
  PauseCircle,
  Plus,
  Star,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  Video,
  X,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';
import { requestArenaFullscreen } from '../utils/fullscreen';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return { title: 'Good morning', sub: 'Start strong — your daily challenge is waiting.' };
  if (hour < 17) return { title: 'Good afternoon', sub: 'Start strong — your daily challenge is waiting.' };
  return { title: 'Good evening', sub: 'Keep the momentum going — your daily challenge is waiting.' };
}

function getCourseBadge(title) {
  const t = String(title || '').toLowerCase();
  if (t.includes('competitive')) return { abbr: 'CC', bg: 'bg-[#16a34a]' };
  if (t.includes('placement')) return { abbr: 'PR', bg: 'bg-[#0891b2]' };
  if (t.includes('environmental')) return { abbr: 'ES', bg: 'bg-[#10b981]' };
  const abbr = String(title || 'CO')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  return { abbr: abbr || 'CO', bg: 'bg-brand-blue' };
}

const LEADERBOARD_AVATAR_COLORS = [
  'bg-violet-600',
  'bg-sky-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [weeklyGoal, setWeeklyGoal] = useState('No weekly goal');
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

  useEffect(() => {
    if (data?.user?.id) setWeeklyGoal(localStorage.getItem(`dashboard_weekly_goal_${data.user.id}`) || 'No weekly goal');
  }, [data?.user?.id]);

  const greeting = getGreeting();
  const streakDays = data?.stats?.streakDays ?? 3;
  const nowIst = new Date(Date.now() + 330 * 60 * 1000);
  const weekStart = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate() - nowIst.getUTCDay());
  const activeDates = new Set(data?.activityDays || []);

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
        <div className="space-y-5">
          {/* Greeting */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {greeting.title}, {data.user.name.split(' ')[0]}! 👋
            </h1>
            <p className="mt-1 text-sm text-text-secondary">{greeting.sub}</p>
          </div>

          {/* Pending Quiz / Resume in progress banner (matches lms.bmsce.in top banner) */}
          {data.pendingQuiz && (
            <div className="rounded-card border border-[#854d0e]/70 bg-[#1c150c] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#422006] text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <PauseCircle size={17} />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-white">
                    Resume in progress · {data.pendingQuiz.title}
                  </div>
                  <div className="text-[11px] text-text-secondary mt-0.5">
                    {data.pendingQuiz.subtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await requestArenaFullscreen();
                  navigate(`/contests/${data.pendingQuiz.contestId}/quiz`);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs font-semibold shrink-0 self-start sm:self-auto transition-colors"
              >
                <span>Resume</span>
                <ArrowRight size={13} />
              </button>
            </div>
          )}

          {/* Level Progress Card */}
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
                    {streakDays} days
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

          {/* Lower 2-column section matching lms.bmsce.in/dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column (8 cols): My Courses + Recent Activity */}
            <div className="lg:col-span-8 space-y-5">
              {/* My Courses */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card">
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
                  {data.myCourses.map((course) => {
                    const badge = getCourseBadge(course.title);
                    const completed = course.progress_pct >= 100;
                    return (
                      <Link
                        key={course.id}
                        to={`/courses/${course.id}`}
                        className="block p-4 rounded-card bg-[#0b111e] border border-[#1d283a] hover:border-border-hover transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={`w-11 h-11 rounded-btn ${badge.bg} text-white font-bold text-sm flex items-center justify-center shrink-0`}>
                              {badge.abbr}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-white truncate">{course.title}</div>
                              <div className="text-xs text-text-secondary mt-0.5">{course.instructor_name}</div>
                              <div className="text-[11px] text-text-muted mt-0.5">
                                {course.lesson_count}/{course.lesson_count} lessons
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            {completed && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-green/15 border border-accent-green/30 text-[10px] font-semibold text-accent-green">
                                <CheckCircle2 size={10} /> Completed
                              </span>
                            )}
                            <span className="text-[11px] font-semibold text-brand-blue">
                              {course.progress_pct}%
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 w-full h-1.5 rounded-full bg-elevated overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-blue"
                            style={{ width: `${course.progress_pct}%` }}
                          />
                        </div>
                        <div className="mt-2 text-[11px] text-text-muted">
                          {completed ? 'Revisit lessons and materials any time' : 'Next: Continue active module'}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card">
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={17} className="text-text-secondary" />
                  <h2 className="text-base font-semibold text-white">Recent Activity</h2>
                </div>

                <div className="divide-y divide-border-subtle/60">
                  {!data.recentActivity?.length && <p className="py-2 text-xs text-text-muted">Your recent activity will appear here.</p>}
                  {(data.recentActivity || []).map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-0.5 shrink-0">
                          {item.type === 'problem' ? (
                            <Code2 size={16} className="text-accent-green" />
                          ) : item.type === 'quiz' ? (
                            <CheckCircle2 size={16} className="text-brand-blue" />
                          ) : (
                            <Medal size={16} className="text-accent-gold" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-text-muted mt-0.5">{item.subtitle}</div>
                          {item.badgeText && (
                            <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-accent-green/15 text-accent-green text-[10px] font-semibold">
                              {item.badgeText}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] text-text-muted shrink-0">{item.timeLabel}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column (4 cols): Today's Challenge, Current Streak, XP Leaderboard, Quick Actions, Recent Badges */}
            <div className="lg:col-span-4 space-y-5">
              {/* Today's Challenge */}
              <div
                className="rounded-card p-5 text-white shadow-kpi-card flex flex-col justify-between"
                style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-white/95">
                      <Target size={14} />
                      TODAY'S CHALLENGE
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold">
                      <CheckCircle2 size={11} />
                      {data.todaysChallenge.done ? 'Done!' : `+${data.todaysChallenge.points} pts`}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold">{data.todaysChallenge.title}</h3>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold tracking-wider uppercase">
                    {data.todaysChallenge.difficulty || 'INTERMEDIATE'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await requestArenaFullscreen();
                    navigate(`/contests/${data.todaysChallenge.contestId}/arena/A`);
                  }}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-btn bg-white/20 hover:bg-white/30 border border-white/25 text-white font-semibold text-xs transition-colors"
                >
                  <CheckCircle2 size={14} />
                  <span>{data.todaysChallenge.done ? 'Review Solution' : 'Open Challenge'}</span>
                </button>
              </div>

              {/* Current Streak Card */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Flame size={16} className="text-accent-flame" />
                  <span>Current Streak</span>
                </div>

                <div className="flex justify-center py-1">
                  <div
                    className="relative w-20 h-20 rounded-full flex flex-col items-center justify-center text-white shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)' }}
                  >
                    <span className="text-2xl font-extrabold leading-none">{streakDays}</span>
                    <span className="text-[10px] font-medium text-white/90 mt-0.5">days</span>
                    <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-accent-gold border-2 border-surface flex items-center justify-center">
                      <Flame size={12} className="text-slate-950" />
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => {
                    const dateKey = new Date(weekStart + idx * 86400000).toISOString().slice(0, 10);
                    const active = activeDates.has(dateKey);
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${
                            active
                              ? 'bg-[#EA580C] text-white'
                              : 'bg-canvas border border-border-subtle text-text-muted'
                          }`}
                        >
                          {day}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted text-center">
                  <Plus size={12} className="text-brand-blue shrink-0" />
                  <span>One missed day per week is covered by a streak freeze.</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border-subtle text-center">
                  <div>
                    <div className="text-[11px] text-text-muted">Longest</div>
                    <div className="text-sm font-bold text-white mt-0.5">{streakDays} days</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-text-muted">Started</div>
                    <div className="text-sm font-bold text-white mt-0.5">—</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-border-subtle space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-text-secondary">This week</span>
                    <select
                      aria-label="Weekly goal"
                      value={weeklyGoal}
                      onChange={(e) => { setWeeklyGoal(e.target.value); localStorage.setItem(`dashboard_weekly_goal_${data.user.id}`, e.target.value); }}
                      className="rounded-btn bg-canvas border border-border-subtle px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-brand-blue"
                    >
                      <option value="No weekly goal">No weekly goal</option>
                      <option value="5 problems / week">5 problems / week</option>
                      <option value="10 problems / week">10 problems / week</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-text-muted">
                    Set a target for this week. {data.weeklySolved || 0} solved so far.
                  </p>
                </div>
              </div>

              {/* XP Leaderboard */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Trophy size={16} className="text-accent-gold" />
                    <span>XP Leaderboard</span>
                  </div>
                  <Link
                    to="/contests/cie-3-a-to-k?leaderboard=1"
                    className="text-xs font-medium text-text-secondary hover:text-brand-blue"
                  >
                    Full board →
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {(data.xpLeaderboard || []).map((row, idx) => (
                    <div key={row.id} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-4 text-center font-bold text-accent-gold shrink-0">
                          {idx < 3 ? '🏅' : idx + 1}
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full ${
                            LEADERBOARD_AVATAR_COLORS[idx % LEADERBOARD_AVATAR_COLORS.length]
                          } text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                        >
                          {row.avatar_initials || row.name[0]}
                        </span>
                        <span className="font-medium text-white truncate">{row.name}</span>
                      </div>
                      <span className="font-semibold text-accent-gold shrink-0">
                        {Number(row.xp || 0).toLocaleString()} XP
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card space-y-3">
                <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: 'Browse Courses', sub: 'Explore new subjects', to: '/courses', icon: BookOpen, tone: 'bg-emerald-500/20 text-emerald-400' },
                    { label: 'Practice Problems', sub: 'Sharpen your skills', to: '/contests/cie-3-a-to-k', icon: Code2, tone: 'bg-sky-500/20 text-sky-400' },
                    { label: 'Competitions', sub: 'Compete and rank up', to: '/contests', icon: Swords, tone: 'bg-amber-500/20 text-amber-400' },
                    { label: 'Skill Analytics', sub: 'Track your growth', to: '/quizzes', icon: TrendingUp, tone: 'bg-violet-500/20 text-violet-400' },
                    { label: 'AI Interviews', sub: 'Practice with AI', to: '/dashboard?session=1', icon: Mic, tone: 'bg-rose-500/20 text-rose-400' },
                    { label: 'AI Tutor', sub: 'Get instant help', to: '/courses/competitive-coding', icon: Bot, tone: 'bg-indigo-500/20 text-indigo-400' },
                  ].map((act) => {
                    const Icon = act.icon;
                    return (
                      <Link
                        key={act.label}
                        to={act.to}
                        className="rounded-btn bg-[#0b111e] border border-[#1d283a] hover:border-border-hover p-2.5 flex flex-col gap-2 transition-colors"
                      >
                        <div className={`w-7 h-7 rounded-md flex items-center justify-center ${act.tone}`}>
                          <Icon size={14} />
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-white leading-tight">{act.label}</div>
                          <div className="text-[9px] text-text-muted leading-tight mt-0.5">{act.sub}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Recent Badges */}
              <div className="rounded-card bg-surface border border-border-subtle p-5 shadow-dark-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Trophy size={16} className="text-accent-gold" />
                    <span>Recent Badges</span>
                  </div>
                  <span className="text-xs font-medium text-text-secondary">
                    View all ({data.badges?.length || 3})
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {(data.badges || []).map((b) => {
                    const Icon = b.id === 'specialist' ? Crosshair : b.id === 'apprentice' ? Target : Compass;
                    const pill =
                      b.tone === 'blue'
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                        : b.tone === 'green'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-600/30 text-slate-300 border-slate-500/30';
                    return (
                      <div
                        key={b.id}
                        className="rounded-btn bg-[#0b111e] border border-[#1d283a] p-2.5 text-center flex flex-col items-center gap-1.5"
                      >
                        <div className="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-slate-200">
                          <Icon size={15} />
                        </div>
                        <div className="text-[11px] font-semibold text-white leading-tight">{b.title}</div>
                        <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${pill}`}>
                          {b.rarity}
                        </span>
                      </div>
                    );
                  })}
                </div>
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
