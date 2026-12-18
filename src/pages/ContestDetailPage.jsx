import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Brain,
  Code2,
  FileText,
  Repeat2,
  Users,
  UserPlus,
  BarChart2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { requestArenaFullscreen } from '../utils/fullscreen';
import { rankContestEntries } from '../utils/contestRank';
import { clearSavedSubmissions } from '../utils/submissionCache';

const CIE3_SCHEDULE = {
  startsAt: '2026-12-19T11:15:00+05:30',
  endsAt: '2026-12-19T13:15:00+05:30',
};

export default function ContestDetailPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'problems');
  const [contest, setContest] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [problems, setProblems] = useState([]);
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [quizCount, setQuizCount] = useState(0);
  const [scoreSummary, setScoreSummary] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardOpen, setLeaderboardOpen] = useState(searchParams.get('leaderboard') === '1');
  const [showActivity, setShowActivity] = useState(false);
  const [quickLink, setQuickLink] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (searchParams.get('tab')) setActiveTab(searchParams.get('tab'));
    if (searchParams.get('leaderboard') === '1') setLeaderboardOpen(true);
  }, [searchParams]);

  const fetchContestDetails = async () => {
    const [detail, subRes, lbRes] = await Promise.all([
      apiFetch(`/api/contests/${contestId}`),
      apiFetch(`/api/contests/${contestId}/submissions`),
      apiFetch(`/api/contests/${contestId}/leaderboard`),
    ]);
    setContest(detail.contest);
    setRegistration(detail.registration);
    setProblems(detail.problems);
    setQuizAttempt(detail.quizAttempt || null);
    setQuizCount(detail.quizQuestionCount || 0);
    setScoreSummary(detail.scoreSummary || null);
    setSubmissions(subRes.submissions);
    setLeaderboard(lbRes.leaderboard);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchContestDetails()
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [contestId]);

  const finished = Boolean(registration?.finished_at);
  const showQuizFirst = quizCount > 0 && !quizAttempt && (Boolean(contest?.requires_quiz) || !finished);
  const arenaReady = Boolean(quizAttempt) || finished;
  const quizOverview = Boolean(quizAttempt) && activeTab === 'overview';
  const referenceContest = ['cie-2-a-to-k', 'cie-3-a-to-k', 'cie-3-c-section'].includes(contestId);
  const isCie3 = ['cie-3-c-section', 'cie-3-a-to-k'].includes(contestId);
  const registrationOpens = ['cie-3-c-section', 'cie-3-a-to-k'].includes(contestId) ? '19 Dec 2026, 11:15 am' : contestId === 'cie-2-a-to-k' ? '19 Dec 2026' : 'Not provided';
  const registrationCloses = ['cie-3-c-section', 'cie-3-a-to-k'].includes(contestId) ? '19 Dec 2026, 01:15 pm' : contestId === 'cie-2-a-to-k' ? '19 Dec 2026' : 'Not provided';
  const formatIst = (value) => value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : 'Not provided';
  const durationMinutes = Math.round((contest?.duration_seconds || 0) / 60);
  const durationText = durationMinutes % 60 === 0 ? `${durationMinutes / 60} ${durationMinutes === 60 ? 'hour' : 'hours'}` : `${durationMinutes} minutes`;
  const rankedLeaderboard = rankContestEntries(leaderboard, contestId, user?.id);
  const userRank = rankedLeaderboard.find((entry) => String(entry.user_id) === String(user?.id))?.displayRank;
  const integrityScore = registration?.integrity_score ?? 100;
  const integrityEvents = (registration?.tab_switches || 0) + (registration?.window_blurs || 0) + (registration?.paste_attempts || 0) + (registration?.fullscreen_exits || 0);
  const integrityColor = integrityScore < 60 ? 'text-red-400' : integrityScore < 85 ? 'text-amber-400' : 'text-accent-green';
  const enterArena = async (problemCode = 'A', fromProblem = false) => {
    if (finished) return;
    await requestArenaFullscreen();
    if (showQuizFirst && (!fromProblem || contest?.requires_quiz)) {
      navigate(`/contests/${contestId}/quiz`);
      return;
    }
    navigate(`/contests/${contestId}/arena/${problemCode}`);
  };

  const handleResetDemo = async () => {
    if (resetting) return;
    const confirmed = window.confirm('Reset your attempt? (demo only — deletes your submissions for this contest)');
    if (!confirmed) return;
    setResetting(true);
    try {
      await apiFetch(`/api/contests/${contestId}/reset`, { method: 'POST' });
      clearSavedSubmissions(user, contestId);
      Object.keys(localStorage)
        .filter((k) => k.startsWith(`arena_code_v4_${contestId}_`))
        .forEach((k) => localStorage.removeItem(k));
      await fetchContestDetails();
      setToast('Attempt reset');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <AppLayout initialSidebarExpanded={referenceContest}>
      {loading ? (
        <div className="h-96 rounded-card bg-surface animate-pulse" />
      ) : error || !contest ? (
        <div className="p-6 rounded-card bg-red-500/10 border border-red-500/30 text-sm text-red-400">
          {error || 'Contest not found.'}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header Row (matches Screenshot 10) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Link
                to="/contests"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-white pt-1.5 shrink-0"
              >
                <ArrowLeft size={14} />
                <span>Back to contests</span>
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
                    {contest.title}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      !finished && contest.status === 'live'
                        ? 'bg-[#159447] text-white border border-[#159447]'
                        : 'bg-elevated text-text-secondary border border-border-subtle'
                    }`}
                  >
                    {finished ? 'Finished' : contest.status === 'live' ? 'Live Now' : contest.status}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                  COMPETITIVE · {contest.scoring_type} scoring · {contest.category}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {!finished && !quizOverview && (
                <button
                  type="button"
                  onClick={() => enterArena('A')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Play size={14} />
                  <span>{arenaReady ? 'Enter Coding Arena' : 'Enter Arena'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-btn bg-surface border border-border-subtle hover:border-border-hover text-white text-xs sm:text-sm font-medium transition-colors"
              >
                <BarChart2 size={14} />
                <span>Leaderboard</span>
              </button>
            </div>
          </div>

          {/* Live Status Banner */}
          {!finished && !quizOverview && <div className="rounded-card bg-[#0A2218] border border-[#166534] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 text-accent-green font-semibold">
              <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
              <span>
                {contest.status === 'live'
                  ? 'Contest is LIVE'
                  : `Contest ${contest.status.toUpperCase()} — Practice mode enabled`}
              </span>
            </div>
          </div>

          }

          {/* Main 2-column grid */}
          <div className={`grid grid-cols-1 gap-6 items-start ${finished || quizOverview ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]'}`}>
            {/* Left Column: Tabs + Problems */}
            <div className="min-w-0 space-y-4">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-btn bg-surface border border-border-subtle">
                {[
                  { key: 'overview', label: 'Overview' },
                  { key: 'problems', label: `Problems (${problems.length})` },
                  { key: 'announcements', label: 'Announcements (0)' },
                  ...(!referenceContest ? [{ key: 'submissions', label: `Submissions (${submissions.length})` }] : []),
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.key);
                      setSearchParams(t.key === 'problems' ? {} : { tab: t.key });
                    }}
                    className={`px-3.5 py-1.5 rounded-chip text-xs font-semibold transition-colors ${
                      activeTab === t.key
                        ? `bg-canvas border ${finished ? 'border-transparent' : 'border-brand-blue'} text-white`
                        : 'text-text-secondary hover:text-white border border-transparent'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {activeTab === 'problems' && (
                <div className="space-y-3">
                  {problems.map((problem) => (
                    <div
                      key={problem.id}
                      className="rounded-card bg-surface border border-border-subtle hover:border-border-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-9 h-9 rounded-btn bg-brand-blue/15 text-brand-blue font-bold text-sm flex items-center justify-center shrink-0">
                          {problem.code}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                              {problem.title.replace(/^\d+\.\s*/, '')}
                            </h3>
                            {problem.solved && (
                              <CheckCircle2 size={15} className="text-accent-green shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] uppercase tracking-wider text-text-muted mt-0.5">
                            {/stack|queue|tree|linked|heap/i.test(problem.topic) ? 'DATA STRUCTURE' : 'ALGORITHMIC'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            problem.difficulty === 'Intermediate'
                              ? 'bg-[#2A1A0B] text-accent-amber'
                              : 'bg-accent-green/15 text-accent-green'
                          }`}
                        >
                          {problem.difficulty}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-elevated border border-border-subtle text-xs font-semibold text-text-secondary">
                          {problem.points} pts
                        </span>
                        <button
                          type="button"
                          disabled={finished}
                          onClick={() => enterArena(problem.code, true)}
                          className="px-4 py-1.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {finished ? 'Locked' : 'Solve'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <div className={`rounded-card bg-surface border border-border-subtle space-y-4 ${finished ? 'p-4' : 'p-5 sm:p-6'}`}>
                    <h2 className={`${finished ? 'text-sm' : 'text-base'} font-semibold text-white`}>Description</h2>
                    <p className="text-sm text-text-secondary leading-relaxed">{referenceContest ? contest.title : contest.overview_text || contest.title}</p>
                  </div>
                  <div className={`rounded-card bg-surface border border-border-subtle space-y-4 ${finished ? 'p-4' : 'p-5 sm:p-6'}`}>
                    <h2 className={`${finished ? 'text-sm' : 'text-base'} font-semibold text-white`}>Rules &amp; Settings</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-text-secondary">
                      <span className="inline-flex items-center gap-2"><Clock size={15} /> Duration: {durationText}</span>
                      <span className="inline-flex items-center gap-2"><Trophy size={15} /> Scoring: {contest.scoring_type}</span>
                      <span className="inline-flex items-center gap-2"><Code2 size={15} /> Submission limit: not configured</span>
                      <span className="inline-flex items-center gap-2"><Users size={15} /> Capacity: {contest.participant_count} (unlimited)</span>
                    </div>
                    {Boolean(contest.is_proctored) && <div className="rounded-btn border border-accent-amber/40 bg-accent-amber/5 px-3 py-3 text-xs text-accent-amber"><span className="inline-flex items-center gap-2 font-semibold"><ShieldCheck size={15} /> Proctored Contest (BASIC)</span><div className="mt-2 flex flex-wrap gap-2 text-[11px] text-white"><span className="rounded-full border border-border-subtle px-2 py-0.5">No Copy/Paste</span><span className="rounded-full border border-border-subtle px-2 py-0.5">No Tab Switch</span><span className="rounded-full border border-border-subtle px-2 py-0.5">Fullscreen Required</span></div></div>}
                    <p className="text-xs text-text-secondary">Available languages: Python, JavaScript, C++</p>
                  </div>
                </div>
              )}

              {activeTab === 'announcements' && (
                <div className="rounded-card bg-surface border border-border-subtle p-10 text-center">
                  <p className="text-sm font-medium text-white">No announcements yet</p>
                  <p className="text-xs text-text-secondary mt-1">
                    Clarifications from contest organizers will appear here during the contest.
                  </p>
                </div>
              )}

              {activeTab === 'submissions' && (
                <div className="rounded-card bg-surface border border-border-subtle p-5">
                  <h2 className="text-base font-semibold text-white mb-4">My Submissions</h2>
                  {submissions.length === 0 ? (
                    <p className="text-xs text-text-secondary py-6 text-center">
                      No submissions yet. Enter the Arena to solve a problem.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-border-subtle text-text-muted">
                            <th className="py-2 pr-4">Problem</th>
                            <th className="py-2 pr-4">Language</th>
                            <th className="py-2 pr-4">Verdict</th>
                            <th className="py-2 pr-4">Tests</th>
                            <th className="py-2">Runtime</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle/60">
                          {submissions.map((s) => (
                            <tr key={s.id}>
                              <td className="py-2.5 pr-4 font-medium text-white">
                                {s.problem_code}. {s.problem_title}
                              </td>
                              <td className="py-2.5 pr-4 text-text-secondary">{s.language}</td>
                              <td className="py-2.5 pr-4">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                    s.verdict === 'Accepted'
                                      ? 'bg-accent-green/15 text-accent-green'
                                      : 'bg-red-500/15 text-red-400'
                                  }`}
                                >
                                  {s.verdict}
                                </span>
                              </td>
                              <td className="py-2.5 pr-4 text-text-secondary">
                                {s.passed_tests}/{s.total_tests}
                              </td>
                              <td className="py-2.5 text-text-muted">{s.runtime_ms}ms</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Your Status + Proctoring Integrity + Details */}
            <div className="min-w-0 space-y-4">
              <div className={`rounded-card bg-surface border border-border-subtle space-y-4 ${finished ? 'p-4' : 'p-5 sm:p-6'}`}>
                <h2 className={`${finished ? 'text-sm' : 'text-base'} font-semibold text-white`}>Your Status</h2>
                {finished ? (
                  <div className="rounded-btn bg-[#0A1A1D] border border-[#166534] px-4 py-3 text-center space-y-1.5">
                    <div className="text-sm font-semibold text-accent-green">Registered</div>
                    <div className="text-xs text-text-secondary">{userRank ? `Rank #${userRank} · ` : ''}Score: {scoreSummary?.codingScore ?? 0}</div>
                    <div className="flex items-center justify-center gap-2 text-xs text-text-secondary"><CheckCircle2 size={14} className="text-accent-green shrink-0" />You finished this contest — the arena is locked.</div>
                  </div>
                ) : (
                  <>
                    <div className="py-4 px-3 rounded-btn bg-[#0A1A1D] border border-[#166534] text-center text-sm font-semibold text-accent-green">
                      Registered
                      {quizAttempt && <div className="mt-2 flex items-center justify-center gap-2 text-xs font-medium"><CheckCircle2 size={14} /> Quiz submitted — ready for coding.</div>}
                    </div>
                    <button type="button" onClick={() => enterArena('A')} className="w-full py-2.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2"><Play size={14} /> {arenaReady ? 'Enter Coding Arena' : 'Enter Arena'}</button>
                  </>
                )}
              </div>

              <div className={`rounded-card bg-surface border border-border-subtle space-y-4 ${finished ? 'p-4' : 'p-5 sm:p-6'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className={`flex items-center gap-2 ${finished ? 'text-sm' : 'text-base'} font-semibold text-white`}>
                      <ShieldCheck size={18} className={`${integrityColor} shrink-0`} />
                      <span>My proctoring integrity</span>
                    </div>
                    <p className={`mt-1 ${finished ? 'text-xs' : 'text-sm'} text-text-secondary leading-relaxed`}>What our proctoring recorded about your session. This is visible only to you and the organisers.</p>
                  </div>
                  <span className={`shrink-0 font-mono text-2xl font-bold leading-tight ${integrityColor}`}>
                    {integrityScore}%
                  </span>
                </div>

                {finished && integrityEvents > 0 ? (
                  <span className="inline-block rounded-full bg-amber-900/80 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                    {(registration?.fullscreen_exits || 0) >= 2 ? 'Repeated fullscreen exits' : 'Integrity events recorded'}
                  </span>
                ) : (
                  <p className={`${finished ? 'text-xs' : 'text-sm'} font-medium text-text-secondary`}>
                    {integrityEvents === 0 ? 'No integrity flags recorded. Clean session — nice.' : 'Integrity events recorded during active arena session.'}
                  </p>
                )}

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[
                    { label: 'Tab switches', val: registration?.tab_switches ?? 0 },
                    { label: 'Window blurs', val: registration?.window_blurs ?? 0 },
                    { label: 'Paste attempts', val: registration?.paste_attempts ?? 0 },
                    { label: 'Fullscreen exits', val: registration?.fullscreen_exits ?? 0 },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className={`rounded-btn bg-canvas border border-border-subtle px-1 text-center ${finished ? 'py-2' : 'py-3'}`}
                    >
                      <div className={`font-mono text-base font-bold ${m.val > 0 ? 'text-amber-400' : 'text-white'}`}>{m.val}</div>
                      <div className={`${finished ? 'text-[10px]' : 'text-[11px]'} text-text-muted leading-tight mt-1`}>{m.label}</div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowActivity((s) => !s)}
                  aria-expanded={showActivity}
                  className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-white pt-1"
                >
                  {showActivity ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  <span>Show detailed activity</span>
                  {integrityEvents > 0 && <span className="ml-1 rounded-full border border-border-subtle px-1.5 text-[10px] text-text-secondary">{integrityEvents}</span>}
                </button>

                {showActivity && (
                  <div className="pt-2 border-t border-border-subtle text-xs text-text-muted space-y-1.5 max-h-36 overflow-y-auto">
                    {!registration?.activity_log?.length ? (
                      <div>No proctoring alerts recorded.</div>
                    ) : (
                      registration.activity_log.map((ev, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="capitalize text-text-secondary">{ev.type.replace('_', ' ')}</span>
                          <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className={`rounded-card bg-surface border border-border-subtle ${finished ? 'p-4 space-y-2 text-xs' : 'p-5 sm:p-6 space-y-3 text-sm'}`}>
                <h2 className={`${finished ? 'text-sm' : 'text-base'} font-semibold text-white`}>Details</h2>
                <p className="text-xs text-text-muted">All times in IST</p>
                <div className={`${finished ? 'space-y-2' : 'space-y-3'} pt-2`}>
                  <div className="flex items-start justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><Calendar size={15} /> Starts</span><span className="text-right font-semibold text-white">{formatIst(isCie3 ? CIE3_SCHEDULE.startsAt : contest.starts_at)}</span></div>
                  <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><Calendar size={15} /> Ends</span><span className="text-right font-semibold text-white">{formatIst(isCie3 ? CIE3_SCHEDULE.endsAt : contest.ends_at)}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><UserPlus size={15} /> Reg. Opens</span><span className="text-right text-text-primary text-xs font-semibold">{registrationOpens}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><UserPlus size={15} /> Reg. Closes</span><span className="text-right text-text-primary text-xs font-semibold">{registrationCloses}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><Clock size={15} /> Duration</span><span className="font-semibold text-white">{durationText}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><Trophy size={15} /> Problems</span><span className="font-semibold text-white">{problems.length}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 font-medium text-text-secondary"><Users size={15} /> Participants</span><span className="font-semibold text-white">{contest.participant_count}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="font-medium text-text-secondary">Access</span><span className="inline-flex items-center gap-1 rounded-full border border-border-subtle px-2 py-1 text-xs font-semibold text-white">{contest.access_type?.toLowerCase() === 'course' && <Lock size={12} />}{contest.access_type?.toLowerCase() === 'course' ? 'COURSE ONLY' : contest.access_type}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="font-medium text-text-secondary">Proctoring</span><span className="rounded-full border border-border-subtle px-2 py-1 text-xs font-semibold text-white">{contest.is_proctored ? 'BASIC' : 'Disabled'}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="font-medium text-text-secondary">Organizer</span><span className="font-semibold text-white">{referenceContest ? 'Admin' : 'Not provided'}</span></div>
                </div>
              </div>
              {referenceContest && (
                <div className={`rounded-card bg-surface border border-border-subtle ${finished ? 'p-4 space-y-1' : 'p-5 space-y-2'}`}>
                  <h2 className={`${finished ? 'text-sm mb-3' : 'text-base mb-3.5'} font-semibold text-white`}>Quick Links</h2>
                  {[
                    { label: 'Editorials', icon: BookOpen },
                    { label: 'Certificates', icon: Award },
                    { label: 'Virtual Participation', icon: Repeat2 },
                    { label: 'Spaced Repetition', icon: Brain },
                  ].map(({ label, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setQuickLink(label)}
                      className={`flex w-full items-center gap-3 rounded-btn border border-[#1a2236] bg-[#0b111e] px-3 text-left text-[13px] font-semibold text-white hover:border-border-hover transition-colors ${finished ? 'py-1' : 'py-2'}`}
                    >
                      <Icon size={16} className="text-slate-300 shrink-0" />
                      <span>{label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => navigate(`/my-submissions?contestId=${encodeURIComponent(contestId)}`)}
                    className={`flex w-full items-center gap-3 rounded-btn border border-[#1a2236] bg-[#0b111e] px-3 text-left text-[13px] font-semibold text-white hover:border-border-hover transition-colors ${finished ? 'py-1' : 'py-2'}`}
                  >
                    <FileText size={16} className="text-slate-300 shrink-0" />
                    <span>All Submissions</span>
                  </button>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleResetDemo}
                    className="mt-2 inline-flex items-center gap-2 pt-1.5 text-[13px] font-semibold text-slate-300 hover:text-white disabled:opacity-50"
                  >
                    <RotateCcw size={14} className="shrink-0" />
                    <span>{resetting ? 'Resetting...' : 'Reset demo attempt'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {quickLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setQuickLink(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="quick-link-title" className="w-full max-w-md rounded-card border border-border-subtle bg-surface p-6 shadow-auth-card" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3"><h2 id="quick-link-title" className="text-lg font-semibold text-white">{quickLink}</h2><button type="button" aria-label="Close" onClick={() => setQuickLink(null)} className="p-1 text-text-secondary hover:text-white"><X size={18} /></button></div>
            {quickLink === 'Editorials' && <p className="mt-4 text-sm text-text-secondary">No editorials have been added for this contest.</p>}
            {quickLink === 'Certificates' && <p className="mt-4 text-sm text-text-secondary">No certificate is available for this contest.</p>}
            {quickLink === 'Virtual Participation' && <p className="mt-4 text-sm text-text-secondary">Virtual participation is not available for this contest.</p>}
            {quickLink === 'Spaced Repetition' && <div className="mt-4 space-y-2"><p className="text-sm text-text-secondary">Review the contest problems:</p>{problems.map((problem) => <div key={problem.id} className="rounded-btn border border-border-subtle bg-canvas px-3 py-2 text-sm text-white">{problem.code}. {problem.title}<span className="ml-2 text-xs text-text-muted">{problem.solved ? 'Solved' : 'Not solved'}</span></div>)}</div>}
            <button type="button" onClick={() => setQuickLink(null)} className="mt-5 rounded-btn border border-border-subtle px-4 py-2 text-xs font-semibold text-white hover:border-border-hover">Close</button>
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      {leaderboardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-card bg-surface border border-border-subtle p-6 shadow-auth-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Trophy size={18} className="text-accent-gold" />
                <span>Contest Leaderboard</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLeaderboardOpen(false);
                  setSearchParams(activeTab === 'problems' ? {} : { tab: activeTab });
                }}
                className="p-1 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
              >
                <X size={17} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-text-muted">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Participant</th>
                    <th className="py-2 pr-3">Solved</th>
                    <th className="py-2">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/60">
                  {rankedLeaderboard.map((row) => (
                    <tr key={row.user_id}>
                      <td className="py-2.5 pr-3 font-bold text-text-secondary">{row.displayRank}</td>
                      <td className="py-2.5 pr-3 font-medium text-white">{row.name}</td>
                      <td className="py-2.5 pr-3 text-text-secondary">{row.solved_count}</td>
                      <td className="py-2.5 font-semibold text-accent-gold">{row.total_points} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full border border-[#26364b] bg-[#0c1422] px-4 py-2 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </AppLayout>
  );
}

