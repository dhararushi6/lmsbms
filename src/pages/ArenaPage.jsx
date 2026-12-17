import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Flag,
  History,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function ArenaPage() {
  const { contestId, problemCode = 'A' } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [contest, setContest] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Descending 2-hour countdown timer (7200s -> 00:00:00)
  const [remainingSeconds, setRemainingSeconds] = useState(7200);
  const endTimeMsRef = useRef(Date.now() + 7200 * 1000);
  const [muted, setMuted] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const arenaRootRef = useRef(null);

  // Editor & Console State
  const [language, setLanguage] = useState('Python');
  const [code, setCode] = useState('');
  const [consoleTab, setConsoleTab] = useState('sample'); // 'sample' | 'custom' | 'output'
  const [customInput, setCustomInput] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sampleResults, setSampleResults] = useState(null);
  const [extraTests, setExtraTests] = useState([]);
  const [addingTest, setAddingTest] = useState(false);
  const [newTestInput, setNewTestInput] = useState('');
  const [newTestExpected, setNewTestExpected] = useState('');
  const [outputPayload, setOutputPayload] = useState(null);
  const [isFullscreenEditor, setIsFullscreenEditor] = useState(false);
  const [fontScale, setFontScale] = useState(100);

  // Resizable split pane
  const [leftWidthPct, setLeftWidthPct] = useState(45);
  const draggingRef = useRef(false);

  // Modals
  const [historyOpen, setHistoryOpen] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState('');
  const [finishedBanner, setFinishedBanner] = useState(false);
  const [finalScoreSummary, setFinalScoreSummary] = useState(null);

  const currentProblem = useMemo(
    () => problems.find((p) => p.code === problemCode) || problems[0] || null,
    [problems, problemCode]
  );

  // Fetch contest + problems + start/sync 2-hour descending timer
  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch(`/api/contests/${contestId}`),
      apiFetch(`/api/contests/${contestId}/arena/start`, {
        method: 'POST',
        body: JSON.stringify({ resumeFresh: true }),
      }),
    ])
      .then(([detail, timerRes]) => {
        if (!active) return;
        setContest(detail.contest);
        setProblems(detail.problems);
        const rem = timerRes.remainingSeconds > 0 ? timerRes.remainingSeconds : 7200;
        endTimeMsRef.current = Date.now() + rem * 1000;
        setRemainingSeconds(rem);
        setFinishedBanner(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 403) {
          navigate(`/contests/${contestId}/quiz`, { replace: true });
          return;
        }
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contestId]);

  // Descending 1-second timer tick using wall-clock deadline
  useEffect(() => {
    if (loading || finishedBanner) return;
    const tick = () => {
      const next = Math.max(0, Math.floor((endTimeMsRef.current - Date.now()) / 1000));
      setRemainingSeconds(next);
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [loading, finishedBanner]);

  // Sync browser fullscreen state & log proctoring exits
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsBrowserFullscreen(active);
      if (!active && !finishedBanner) {
        setIsFullscreenEditor(false);
        apiFetch(`/api/contests/${contestId}/proctoring`, {
          method: 'POST',
          body: JSON.stringify({ eventType: 'fullscreen_exit' }),
        }).catch(() => {});
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [contestId, finishedBanner]);

  const toggleFullscreen = async (expandEditorAlso = false) => {
    try {
      if (!document.fullscreenElement) {
        const target = arenaRootRef.current || document.documentElement;
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        }
        if (expandEditorAlso) setIsFullscreenEditor(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        if (expandEditorAlso) setIsFullscreenEditor(false);
      }
    } catch {
      // Fallback to expanding editor pane if browser denies fullscreen API
      setIsFullscreenEditor((f) => !f);
    }
  };

  // Load saved draft or starter code when problem/language changes
  useEffect(() => {
    if (!currentProblem) return;
    const draftKey = `arena_code_v3_${contestId}_${currentProblem.code}_${language}`;
    const saved = localStorage.getItem(draftKey);
    const starter = currentProblem.starterCode?.[language] || '';
    setCode(saved !== null ? saved : starter);
    setSampleResults(null);
    setExtraTests([]);
    setAddingTest(false);
    setOutputPayload(null);
    setCustomInput(currentProblem.sampleTests?.[0]?.input || '');
  }, [contestId, currentProblem, language]);

  // Persist code draft
  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    if (currentProblem) {
      localStorage.setItem(`arena_code_v3_${contestId}_${currentProblem.code}_${language}`, nextCode);
    }
  };

  // Proctoring listeners (tab switch & paste)
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        apiFetch(`/api/contests/${contestId}/proctoring`, {
          method: 'POST',
          body: JSON.stringify({ eventType: 'tab_switch' }),
        }).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [contestId]);

  // Drag-resize split pane
  useEffect(() => {
    const onMouseMove = (e) => {
      if (!draggingRef.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setLeftWidthPct(Math.min(68, Math.max(28, pct)));
    };
    const onMouseUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleRunSampleTests = async () => {
    if (!currentProblem) return;
    setRunning(true);
    setConsoleTab('sample');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          problemCode: currentProblem.code,
          language,
          code,
          extraTests,
        }),
      });
      setSampleResults(res);
    } catch (err) {
      setOutputPayload({ title: 'Run Error', text: err.message, ok: false });
      setConsoleTab('output');
    } finally {
      setRunning(false);
    }
  };

  const handleRunSingleTest = async (testIdx) => {
    if (!currentProblem) return;
    setRunning(true);
    setConsoleTab('sample');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          problemCode: currentProblem.code,
          language,
          code,
          testIndex: testIdx,
          extraTests,
        }),
      });
      setSampleResults((prev) => {
        if (!prev || prev.mode !== 'sample') return res;
        const merged = [...prev.results];
        const newItem = res.results[0];
        const existingIdx = merged.findIndex((r) => r.index === newItem.index);
        if (existingIdx >= 0) merged[existingIdx] = newItem;
        else merged.push(newItem);
        merged.sort((a, b) => a.index - b.index);
        return {
          mode: 'sample',
          results: merged,
          passedCount: merged.filter((r) => r.passed).length,
          totalCount: merged.length,
        };
      });
    } catch (err) {
      setOutputPayload({ title: 'Run Error', text: err.message, ok: false });
      setConsoleTab('output');
    } finally {
      setRunning(false);
    }
  };

  const handleRunCustom = async () => {
    if (!currentProblem) return;
    setRunning(true);
    setConsoleTab('output');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          problemCode: currentProblem.code,
          language,
          code,
          customInput,
        }),
      });
      setOutputPayload({
        title: res.result.ok ? `Custom Run (${res.result.runtimeMs}ms)` : 'Runtime Error',
        text: res.result.stderr || res.result.stdout || '(no output)',
        ok: res.result.ok,
      });
    } catch (err) {
      setOutputPayload({ title: 'Run Error', text: err.message, ok: false });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentProblem) return;
    setIsFullscreenEditor(false);
    setSubmitting(true);
    setConsoleTab('output');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          problemCode: currentProblem.code,
          language,
          code,
        }),
      });
      const sub = res.submission;
      setOutputPayload({
        title: sub.verdict,
        ok: sub.verdict === 'Accepted',
        verdict: sub.verdict,
        passedTests: sub.passed_tests,
        totalTests: sub.total_tests,
        runtimeMs: sub.runtime_ms,
        pointsAwarded: res.pointsAwarded,
        testResults: res.testResults || [],
        text: sub.output_text || '',
      });
      if (sub.verdict === 'Accepted') {
        setProblems((prev) =>
          prev.map((p) => (p.id === currentProblem.id ? { ...p, solved: true } : p))
        );
        refreshUser();
      }
    } catch (err) {
      setOutputPayload({ title: 'Submission Error', text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const openHistory = async () => {
    setHistoryOpen(true);
    const res = await apiFetch(`/api/contests/${contestId}/submissions`);
    setSubmissions(res.submissions);
  };

  const openLeaderboard = async () => {
    setLeaderboardOpen(true);
    const res = await apiFetch(`/api/contests/${contestId}/leaderboard`);
    setLeaderboard(res.leaderboard);
  };

  const handleFinishContest = async () => {
    setFinishing(true);
    setFinishError('');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/arena/finish`, { method: 'POST' });
      setFinishModalOpen(false);
      setFinishedBanner(true);
      setFinalScoreSummary(res.scoreSummary);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (err) {
      setFinishError(err.message);
    } finally {
      setFinishing(false);
    }
  };

  const lineCount = Math.max(14, code.split('\n').length);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center text-sm font-medium">
        Loading Arena workspace...
      </div>
    );
  }

  if (error || !contest || !currentProblem) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center p-6 gap-3">
        <p className="text-sm text-red-600">{error || 'Unable to load contest arena.'}</p>
        <Link to="/contests" className="text-sm text-blue-600 underline">
          Back to Contests
        </Link>
      </div>
    );
  }

  const currentIdx = problems.findIndex((p) => p.code === currentProblem.code);

  return (
    <div ref={arenaRootRef} className="h-screen flex flex-col bg-arena-bg text-slate-900 overflow-hidden">
      {/* Top Arena Header (matches Screenshots 11-13 + CIE 3 A to K Section left top corner + 02:00:00 descending timer) */}
      <header className="h-arenaheader shrink-0 bg-arena-bg border-b border-arena-border px-3 sm:px-4 flex items-center justify-between gap-3">
        {/* Left top corner: CIE 3 A to K Section + problem tabs */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/contests/${contestId}`)}
            className="p-1.5 rounded-btn text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0"
            title="Back to contest details"
          >
            <ArrowLeft size={16} />
          </button>

          <span className="font-semibold text-xs sm:text-sm text-slate-900 truncate max-w-[190px] sm:max-w-xs">
            {contest.arena_title || 'CIE 3 A to K Section'}
          </span>

          <div className="hidden md:flex items-center gap-1 ml-2">
            {problems.map((p) => {
              const active = p.code === currentProblem.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => navigate(`/contests/${contestId}/arena/${p.code}`)}
                  className={`relative w-8 h-7 rounded-chip text-xs font-bold transition-colors flex items-center justify-center ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {p.code}
                  {p.solved && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls: Participants, Descending 02:00:00 Timer, History, Leaderboard, Finish */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 mr-1">
            <Users size={14} />
            <span>{contest.participant_count}</span>
          </div>

          {/* 2-hour descending countdown timer pill */}
          <div
            title="2-hour descending contest timer"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-btn bg-[#D1FAE5] border border-emerald-300 text-[#15803D] font-mono text-xs sm:text-sm font-bold"
          >
            <Clock size={14} />
            <span>{formatCountdown(remainingSeconds)}</span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="text-emerald-700 hover:text-emerald-900"
              title={muted ? 'Unmute timer alert' : 'Mute timer alert'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>

          <button
            type="button"
            onClick={openHistory}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-btn border border-arena-border bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <History size={13} />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={openLeaderboard}
            className="p-1.5 rounded-btn border border-arena-border bg-white hover:bg-slate-50 text-slate-700"
            title="Leaderboard"
          >
            <Trophy size={14} />
          </button>

          <button
            type="button"
            onClick={() => toggleFullscreen(true)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-btn border text-xs font-medium transition-colors ${
              isBrowserFullscreen || isFullscreenEditor
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'border-arena-border bg-white hover:bg-slate-50 text-slate-700'
            }`}
            title={isBrowserFullscreen || isFullscreenEditor ? 'Exit Fullscreen' : 'Full Screen Coding'}
          >
            {isBrowserFullscreen || isFullscreenEditor ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span className="hidden sm:inline">
              {isBrowserFullscreen || isFullscreenEditor ? 'Exit Fullscreen' : 'Fullscreen'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFinishModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-btn border border-red-300 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-600"
          >
            <Flag size={12} />
            <span>Finish</span>
          </button>
        </div>
      </header>

      {/* Mobile problem selector */}
      <div className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-arena-subtle border-b border-arena-border">
        {problems.map((p) => (
          <button
            key={p.code}
            type="button"
            onClick={() => navigate(`/contests/${contestId}/arena/${p.code}`)}
            className={`px-3 py-1 rounded-chip text-xs font-bold ${
              p.code === currentProblem.code
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-arena-border text-slate-700'
            }`}
          >
            {p.code}
          </button>
        ))}
      </div>

      {/* Warning / Status Banner (matches Screenshot 11 & 13) */}
      {bannerVisible && (
        <div className="shrink-0 bg-warn-bg border-b border-warn-border text-warn-text px-4 py-1.5 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>
              Live updates are active — your timer and submissions keep working normally. Verdicts appear
              automatically.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            className="text-amber-900/70 hover:text-amber-950"
            aria-label="Dismiss banner"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Resizable Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Pane: Problem Description */}
        {!isFullscreenEditor && (
          <section
            style={{ '--left-pane-w': `${leftWidthPct}%` }}
            className="flex flex-col bg-white border-b lg:border-b-0 lg:border-r border-arena-border min-h-0 w-full lg:w-[var(--left-pane-w)] lg:h-full max-h-[45vh] lg:max-h-none"
          >
            <div className="h-10 shrink-0 bg-arena-subtle border-b border-arena-border px-4 flex items-center justify-between">
              <span className="px-3 py-1 rounded-chip bg-white border border-arena-border text-xs font-semibold text-slate-900 shadow-arena-panel">
                Description
              </span>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.max(85, s - 10))}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-200"
                >
                  A-
                </button>
                <span className="w-9 text-center">{fontScale}%</span>
                <button
                  type="button"
                  onClick={() => setFontScale((s) => Math.min(125, s + 10))}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-200"
                >
                  A+
                </button>
              </div>
            </div>

            <div
              className="flex-1 overflow-y-auto p-5 space-y-5"
              style={{ fontSize: `${fontScale}%` }}
            >
              {/* Title & Prev/Next */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                    {currentProblem.code}. {currentProblem.title}
                  </h1>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={currentIdx <= 0}
                      onClick={() =>
                        navigate(`/contests/${contestId}/arena/${problems[currentIdx - 1].code}`)
                      }
                      className="p-1 rounded border border-arena-border text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={currentIdx >= problems.length - 1}
                      onClick={() =>
                        navigate(`/contests/${contestId}/arena/${problems[currentIdx + 1].code}`)
                      }
                      className="p-1 rounded border border-arena-border text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      currentProblem.difficulty === 'Intermediate'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {currentProblem.difficulty}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {currentProblem.points} pts
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 ml-1">
                    <Clock size={12} /> {currentProblem.time_limit_sec}s
                  </span>
                  <span className="text-slate-500">{currentProblem.memory_limit_mb}MB</span>
                </div>
              </div>

              {/* Description Prose (LeetCode inline code & bold formatting) */}
              <div className="text-sm text-slate-800 leading-relaxed space-y-3">
                {currentProblem.description.split('\n\n').map((para, pIdx) => (
                  <p key={pIdx} className="whitespace-pre-line">
                    {para.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={i} className="font-semibold text-slate-950">{part.slice(2, -2)}</strong>;
                      }
                      if (part.startsWith('`') && part.endsWith('`')) {
                        return (
                          <code
                            key={i}
                            className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[12px] text-slate-800"
                          >
                            {part.slice(1, -1)}
                          </code>
                        );
                      }
                      return part;
                    })}
                  </p>
                ))}
              </div>

              {/* LeetCode-style Examples */}
              <div className="space-y-4">
                {currentProblem.examples.map((ex, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">{ex.label}:</h2>
                      <button
                        type="button"
                        disabled={running}
                        onClick={() => handleRunSingleTest(i)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 border border-arena-border hover:border-blue-400 text-[11px] font-sans font-semibold text-slate-700"
                      >
                        <Play size={10} />
                        Run Case
                      </button>
                    </div>
                    <div className="border-l-2 border-slate-300 pl-3.5 py-0.5 font-mono text-xs text-slate-800 space-y-1">
                      <div>
                        <strong className="font-sans text-slate-900">Input:</strong>{' '}
                        <span>{ex.displayInput || ex.input.replace(/\n/g, ' | ')}</span>
                      </div>
                      <div>
                        <strong className="font-sans text-slate-900">Output:</strong>{' '}
                        <span>{ex.displayOutput || ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <div>
                          <strong className="font-sans text-slate-900">Explanation:</strong>{' '}
                          <span className="font-sans text-slate-700">{ex.explanation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Constraints */}
              <div className="space-y-2 pb-4">
                <h2 className="text-sm font-bold text-slate-900">Constraints & Test Suite</h2>
                <ul className="list-disc pl-5 space-y-1 text-xs font-mono text-slate-700">
                  {currentProblem.constraints.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                  <li>Test suite: 2 sample test cases + 3 hidden test cases (evaluated on Submit)</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Vertical Drag Handle */}
        {!isFullscreenEditor && (
          <div
            onMouseDown={() => {
              draggingRef.current = true;
            }}
            className="hidden lg:flex w-1.5 bg-slate-200 hover:bg-blue-400 cursor-col-resize items-center justify-center shrink-0 transition-colors"
            title="Drag to resize panels"
          />
        )}

        {/* Right Pane: Code Editor + Bottom Test Console */}
        <section className={`flex-1 flex flex-col min-w-0 min-h-0 ${isFullscreenEditor ? 'bg-black' : 'bg-white'}`}>
          {/* Action Bar: Language + Run Sample Tests + Submit */}
          <div
            className={`h-11 shrink-0 border-b px-3 sm:px-4 flex items-center justify-between gap-2 ${
              isFullscreenEditor ? 'bg-[#0A0A0A] border-neutral-800' : 'bg-arena-subtle border-arena-border'
            }`}
          >
            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-btn border text-xs font-medium ${
                  isFullscreenEditor
                    ? 'bg-[#141414] border-neutral-700 text-neutral-100'
                    : 'bg-white border-arena-border text-slate-800'
                }`}
              >
                <Code2 size={14} className={isFullscreenEditor ? 'text-neutral-400' : 'text-slate-500'} />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={`bg-transparent focus:outline-none font-medium ${
                    isFullscreenEditor ? 'text-neutral-100' : 'text-slate-800'
                  }`}
                >
                  <option value="Python" className="text-slate-900">Python</option>
                  <option value="JavaScript" className="text-slate-900">JavaScript</option>
                  <option value="C++" className="text-slate-900">C++</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isFullscreenEditor && (
                <button
                  type="button"
                  disabled={running || submitting}
                  onClick={handleRunSampleTests}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-white border border-arena-border hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-50"
                >
                  <Play size={13} />
                  <span>{running ? 'Running...' : 'Run sample tests'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={running || submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-btn bg-brand-submit hover:bg-blue-800 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Send size={13} />
                <span>{submitting ? 'Submitting...' : 'Submit'}</span>
              </button>
            </div>
          </div>

          {/* Editor Utility Strip */}
          <div
            className={`h-8 shrink-0 border-b px-3 flex items-center justify-end gap-2 ${
              isFullscreenEditor
                ? 'bg-[#050505] border-neutral-800 text-neutral-400'
                : 'bg-white border-arena-border text-slate-500'
            }`}
          >
            <button
              type="button"
              onClick={() => handleCodeChange(currentProblem.starterCode?.[language] || '')}
              className={`p-1 rounded ${isFullscreenEditor ? 'hover:bg-neutral-800 hover:text-white' : 'hover:bg-slate-100 hover:text-slate-900'}`}
              title="Reset to starter template"
            >
              <RotateCcw size={13} />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsFullscreenEditor((f) => {
                  const next = !f;
                  if (next && !document.fullscreenElement) {
                    (arenaRootRef.current || document.documentElement).requestFullscreen?.().catch(() => {});
                  } else if (!next && document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => {});
                  }
                  return next;
                });
              }}
              className={`p-1 rounded ${isFullscreenEditor ? 'hover:bg-neutral-800 hover:text-white' : 'hover:bg-slate-100 hover:text-slate-900'}`}
              title={isFullscreenEditor ? 'Exit fullscreen editor' : 'Fullscreen coding mode'}
            >
              {isFullscreenEditor ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          </div>

          {/* Full Black Code Editor */}
          <div className="flex-1 min-h-[180px] bg-black text-slate-100 font-mono text-[13px] leading-6 flex overflow-auto relative">
            <div className="bg-[#080808] text-neutral-500 select-none text-right py-3 px-3 shrink-0 border-r border-neutral-900">
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onPaste={() => {
                apiFetch(`/api/contests/${contestId}/proctoring`, {
                  method: 'POST',
                  body: JSON.stringify({ eventType: 'paste_attempt' }),
                }).catch(() => {});
              }}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const { selectionStart, selectionEnd } = e.target;
                  const next = code.slice(0, selectionStart) + '    ' + code.slice(selectionEnd);
                  handleCodeChange(next);
                  requestAnimationFrame(() => {
                    e.target.selectionStart = e.target.selectionEnd = selectionStart + 4;
                  });
                }
              }}
              spellCheck={false}
              className="flex-1 bg-black text-slate-100 p-3 resize-none focus:outline-none font-mono text-[13px] leading-6 whitespace-pre overflow-x-auto"
            />
          </div>

          {/* Bottom Test & Output Console (hidden while in Fullscreen coding mode) */}
          {!isFullscreenEditor && (
          <div className="h-56 shrink-0 bg-white border-t border-arena-border flex flex-col">
            <div className="h-9 shrink-0 bg-arena-subtle border-b border-arena-border px-4 flex items-center justify-between gap-4 text-xs font-medium">
              <div className="flex items-center gap-5 h-full">
                {[
                  { key: 'sample', label: 'Sample Tests' },
                  { key: 'custom', label: 'Custom Input' },
                  { key: 'output', label: 'Output' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setConsoleTab(t.key)}
                    className={`h-full border-b-2 transition-colors ${
                      consoleTab === t.key
                        ? 'border-slate-900 text-slate-900 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {consoleTab === 'sample' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingTest((v) => !v)}
                    className="px-2.5 py-1 rounded border border-arena-border bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-semibold"
                  >
                    + Add Test Case
                  </button>
                  <button
                    type="button"
                    disabled={running}
                    onClick={handleRunSampleTests}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold disabled:opacity-50"
                  >
                    <Play size={10} />
                    {running ? 'Running...' : 'Run All Tests'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 text-xs">
              {consoleTab === 'sample' && (
                <div className="space-y-3">
                  {addingTest && (
                    <div className="p-3 rounded-btn bg-arena-subtle border border-blue-300 space-y-2">
                      <div className="font-semibold text-slate-800">Add Custom Test Case</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <textarea
                          rows={2}
                          value={newTestInput}
                          onChange={(e) => setNewTestInput(e.target.value)}
                          placeholder="Stdin input (e.g. 2\n1 9\n10)"
                          className="p-2 rounded bg-white border border-arena-border font-mono text-[11px]"
                        />
                        <textarea
                          rows={2}
                          value={newTestExpected}
                          onChange={(e) => setNewTestExpected(e.target.value)}
                          placeholder="Expected stdout (e.g. 0 1)"
                          className="p-2 rounded bg-white border border-arena-border font-mono text-[11px]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingTest(false)}
                          className="px-2.5 py-1 rounded border border-arena-border bg-white text-[11px]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!newTestInput.trim()) return;
                            setExtraTests((prev) => [
                              ...prev,
                              { input: newTestInput.trim(), expected: newTestExpected.trim(), isExtra: true },
                            ]);
                            setNewTestInput('');
                            setNewTestExpected('');
                            setAddingTest(false);
                          }}
                          className="px-3 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold"
                        >
                          Save Case
                        </button>
                      </div>
                    </div>
                  )}

                  {sampleResults && (
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      {sampleResults.passedCount === sampleResults.totalCount ? (
                        <span className="text-emerald-700 inline-flex items-center gap-1.5">
                          <CheckCircle2 size={15} />
                          Passed {sampleResults.passedCount} / {sampleResults.totalCount} test case(s)!
                        </span>
                      ) : (
                        <span className="text-red-600 inline-flex items-center gap-1.5">
                          <XCircle size={15} />
                          Passed {sampleResults.passedCount} / {sampleResults.totalCount} test case(s)
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {[...currentProblem.sampleTests, ...extraTests].map((tc, idx) => {
                      const runItem = sampleResults?.results?.find((r) => r.index === idx + 1);
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-btn border font-mono flex flex-col justify-between gap-2 ${
                            runItem
                              ? runItem.passed
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-red-50 border-red-200'
                              : 'bg-arena-subtle border-arena-border'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between font-sans font-semibold mb-1.5">
                              <span className="text-slate-800">
                                {tc.isExtra ? `Custom Case ${idx + 1}` : `Sample Case ${idx + 1}`}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {runItem && (
                                  <span
                                    className={`text-[11px] font-bold ${
                                      runItem.passed ? 'text-emerald-700' : 'text-red-600'
                                    }`}
                                  >
                                    {runItem.passed ? 'Passed' : 'Failed'} ({runItem.runtimeMs}ms)
                                  </span>
                                )}
                                <button
                                  type="button"
                                  disabled={running}
                                  onClick={() => handleRunSingleTest(idx)}
                                  className="px-2 py-0.5 rounded bg-white border border-arena-border hover:border-blue-400 text-[11px] font-semibold text-slate-800"
                                >
                                  Run
                                </button>
                              </div>
                            </div>
                            <div className="text-[11px] text-slate-600">
                              <span className="font-sans font-medium">Input:</span>{' '}
                              <span className="text-slate-900">{tc.input.replace(/\n/g, ' | ')}</span>
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              <span className="font-sans font-medium">Expected:</span>{' '}
                              <span className="text-slate-900">{tc.expected}</span>
                            </div>
                            {runItem && (
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                <span className="font-sans font-medium">Your Output:</span>{' '}
                                <span className="text-slate-900 font-semibold">
                                  {runItem.stderr ? runItem.stderr : runItem.actual || '(empty)'}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                setCustomInput(tc.input);
                                setConsoleTab('custom');
                              }}
                              className="text-[11px] font-sans text-blue-600 hover:underline"
                            >
                              Edit in Custom Input →
                            </button>
                            {tc.isExtra && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraTests((prev) =>
                                    prev.filter((_, eIdx) => eIdx !== idx - currentProblem.sampleTests.length)
                                  )
                                }
                                className="text-[11px] font-sans text-red-600 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {consoleTab === 'custom' && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-700 font-semibold">Custom Stdin Input</span>
                      {currentProblem.sampleTests.map((tc, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCustomInput(tc.input)}
                          className="px-2 py-0.5 rounded bg-arena-subtle border border-arena-border hover:border-slate-400 text-[11px] text-slate-700"
                        >
                          Load Case {idx + 1}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={running}
                      onClick={handleRunCustom}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-btn bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50"
                    >
                      <Play size={11} />
                      {running ? 'Running...' : 'Run Custom Input'}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom stdin here..."
                    className="w-full p-2.5 rounded-btn bg-arena-subtle border border-arena-border font-mono text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {consoleTab === 'output' && (
                <div className="space-y-2.5">
                  {!outputPayload ? (
                    <p className="text-slate-500">Run custom input or click Submit to see test case results and verdict here.</p>
                  ) : (
                    <div
                      className={`p-3.5 rounded-btn border space-y-2.5 ${
                        outputPayload.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          {outputPayload.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          {outputPayload.title}
                          {outputPayload.pointsAwarded > 0 && (
                            <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[11px] font-bold">
                              +{outputPayload.pointsAwarded} pts
                            </span>
                          )}
                        </span>
                        {outputPayload.totalTests !== undefined && (
                          <span className="text-xs font-mono">
                            {outputPayload.passedTests}/{outputPayload.totalTests} test cases passed · {outputPayload.runtimeMs}ms
                          </span>
                        )}
                      </div>

                      {outputPayload.testResults?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {outputPayload.testResults.map((tr) => (
                            <span
                              key={tr.index}
                              className={`px-2.5 py-1 rounded-chip text-[11px] font-semibold border ${
                                tr.passed
                                  ? 'bg-white border-emerald-300 text-emerald-800'
                                  : 'bg-white border-red-300 text-red-700'
                              }`}
                            >
                              Test {tr.index} ({tr.isSample ? 'Sample' : 'Hidden'}): {tr.status}
                            </span>
                          ))}
                        </div>
                      )}

                      {outputPayload.text && (
                        <pre className="font-mono text-xs bg-white/80 p-2 rounded border border-black/10 whitespace-pre-wrap">
                          {outputPayload.text}
                        </pre>
                      )}
                      {outputPayload.totalTests !== undefined && (
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={openHistory}
                            className="text-xs font-semibold underline hover:opacity-80"
                          >
                            View submission in History →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          )}
        </section>
      </div>

      {/* History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-card bg-white border border-arena-border p-5 shadow-xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-arena-border">
              <h3 className="font-bold text-base">Submission History</h3>
              <button type="button" onClick={() => setHistoryOpen(false)} className="p-1 text-slate-500 hover:text-slate-900">
                <X size={17} />
              </button>
            </div>
            <div className="mt-3 max-h-80 overflow-y-auto">
              {submissions.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No submissions yet in this contest.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-arena-border text-slate-500">
                      <th className="py-2 pr-3">Problem</th>
                      <th className="py-2 pr-3">Language</th>
                      <th className="py-2 pr-3">Verdict</th>
                      <th className="py-2 pr-3">Tests</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-3 font-semibold">{s.problem_code}. {s.problem_title}</td>
                        <td className="py-2.5 pr-3">{s.language}</td>
                        <td className="py-2.5 pr-3">
                          <span className={s.verdict === 'Accepted' ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                            {s.verdict}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">{s.passed_tests}/{s.total_tests}</td>
                        <td className="py-2.5 text-slate-500">{s.runtime_ms}ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      {leaderboardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-card bg-white border border-arena-border p-5 shadow-xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-arena-border">
              <h3 className="font-bold text-base">Live Leaderboard</h3>
              <button type="button" onClick={() => setLeaderboardOpen(false)} className="p-1 text-slate-500 hover:text-slate-900">
                <X size={17} />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {leaderboard.map((row, idx) => (
                <div key={row.user_id} className="flex items-center justify-between p-2.5 rounded-btn bg-arena-subtle border border-arena-border text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-500 w-4">#{idx + 1}</span>
                    <span className="font-semibold text-slate-900">{row.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">{row.solved_count} solved</span>
                    <span className="font-bold text-emerald-700">{row.total_points} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Finish Contest Confirmation Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-card bg-white border border-arena-border p-5 shadow-xl text-slate-900">
            <h3 className="font-bold text-base">Finish & submit contest?</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Review your progress before ending your contest session.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-btn bg-arena-subtle border border-arena-border">
                <div className="text-sm font-bold text-slate-900">
                  {problems.filter((p) => p.solved).length} / {problems.length}
                </div>
                <div className="text-[11px] text-slate-500">Solved</div>
              </div>
              <div className="p-2.5 rounded-btn bg-arena-subtle border border-arena-border">
                <div className="text-sm font-bold text-emerald-700">
                  {problems.reduce((acc, p) => acc + (p.solved ? p.points : 0), 0)} pts
                </div>
                <div className="text-[11px] text-slate-500">Score</div>
              </div>
              <div className="p-2.5 rounded-btn bg-arena-subtle border border-arena-border">
                <div className="text-sm font-bold font-mono text-slate-900">
                  {formatCountdown(remainingSeconds)}
                </div>
                <div className="text-[11px] text-slate-500">Remaining</div>
              </div>
            </div>

            {finishError && (
              <div className="mt-3 p-2.5 rounded-btn bg-red-50 border border-red-200 text-xs text-red-700">
                {finishError}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={finishing}
                onClick={() => setFinishModalOpen(false)}
                className="px-4 py-1.5 rounded-btn border border-arena-border text-xs font-medium text-slate-700"
              >
                Keep coding
              </button>
              <button
                type="button"
                disabled={finishing}
                onClick={handleFinishContest}
                className="px-4 py-1.5 rounded-btn bg-red-600 hover:bg-red-700 text-xs font-semibold text-white disabled:opacity-60"
              >
                {finishing ? 'Finishing...' : 'Finish & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Final Score Summary Modal after Finishing Contest */}
      {finalScoreSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-card bg-white border border-arena-border p-6 shadow-xl text-slate-900 space-y-5">
            <div className="flex items-center justify-between border-b border-arena-border pb-3">
              <div>
                <h3 className="font-bold text-lg text-slate-900">Contest Finished — Your Score</h3>
                <p className="text-xs text-slate-500 mt-0.5">{contest.title}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                Submitted
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-btn bg-emerald-50 border border-emerald-200">
                <div className="text-xl font-extrabold text-emerald-700">
                  {finalScoreSummary.codingScore} / {finalScoreSummary.maxCodingScore}
                </div>
                <div className="text-[11px] font-medium text-emerald-900 mt-0.5">Coding Points</div>
              </div>
              <div className="p-3 rounded-btn bg-arena-subtle border border-arena-border">
                <div className="text-xl font-extrabold text-slate-900">
                  {finalScoreSummary.solvedCount} / {finalScoreSummary.totalProblems}
                </div>
                <div className="text-[11px] font-medium text-slate-600 mt-0.5">Problems Solved</div>
              </div>
              <div className="p-3 rounded-btn bg-blue-50 border border-blue-200">
                <div className="text-xl font-extrabold text-blue-700">
                  {finalScoreSummary.quizScore !== null
                    ? `${finalScoreSummary.quizScore} / ${finalScoreSummary.quizTotal}`
                    : `${finalScoreSummary.totalSubmissions}`}
                </div>
                <div className="text-[11px] font-medium text-blue-900 mt-0.5">
                  {finalScoreSummary.quizScore !== null ? 'Pre-CIE 3 Quiz' : 'Submissions'}
                </div>
              </div>
            </div>

            <div className="border border-arena-border rounded-btn overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-arena-subtle border-b border-arena-border text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Problem</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {finalScoreSummary.problemBreakdown.map((pb) => (
                    <tr key={pb.code}>
                      <td className="py-2 px-3 font-medium text-slate-900">
                        {pb.code}. {pb.title}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            pb.solved
                              ? 'bg-emerald-100 text-emerald-800'
                              : pb.attempts > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {pb.solved ? 'Accepted' : pb.attempts > 0 ? 'Attempted' : 'Not Attempted'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-slate-900">
                        {pb.earnedPoints} / {pb.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate(`/contests/${contestId}`)}
                className="px-5 py-2 rounded-btn bg-brand-submit hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold"
              >
                Back to Contest Overview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
