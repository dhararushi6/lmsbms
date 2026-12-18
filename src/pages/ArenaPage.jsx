import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Camera,
  Fingerprint,
  Shield,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  History,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { cpp } from '@codemirror/lang-cpp';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { EditorView } from '@codemirror/view';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { requestArenaFullscreen } from '../utils/fullscreen';
import { rankContestEntries } from '../utils/contestRank';
import ScreenShareWarningBar from '../components/ScreenShareWarningBar';

const lmsEditorBaseTheme = EditorView.theme(
  {
    '&': { backgroundColor: '#1e1e1e', color: '#e2e8f0' },
    '.cm-content': { caretColor: '#f8fafc' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#f8fafc' },
    '.cm-gutters': { backgroundColor: '#1e1e1e', color: '#758396', borderRight: '1px solid #293343' },
    '.cm-activeLine': { backgroundColor: '#292929' },
    '.cm-activeLineGutter': { backgroundColor: '#292929', color: '#cbd5e1' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#264f78',
    },
    '.cm-matchingBracket, .cm-nonmatchingBracket': {
      backgroundColor: '#264f78',
      color: '#ffffff',
    },
  },
  { dark: true }
);

const lmsHighlightStyle = HighlightStyle.define([
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: '#6a9955', fontStyle: 'normal' },
  {
    tag: [
      t.keyword,
      t.controlKeyword,
      t.moduleKeyword,
      t.definitionKeyword,
      t.operatorKeyword,
      t.typeName,
      t.className,
      t.bool,
      t.null,
      t.self,
      t.atom,
    ],
    color: '#569cd6',
  },
  {
    tag: [
      t.function(t.variableName),
      t.function(t.propertyName),
      t.propertyName,
      t.attributeName,
      t.macroName,
      t.namespace,
    ],
    color: '#9cdcfe',
  },
  { tag: [t.string, t.special(t.string), t.number, t.integer, t.float, t.regexp, t.escape], color: '#bae6fd' },
  {
    tag: [
      t.variableName,
      t.definition(t.variableName),
      t.operator,
      t.punctuation,
      t.bracket,
      t.paren,
      t.squareBracket,
      t.brace,
      t.separator,
      t.name,
    ],
    color: '#e2e8f0',
  },
]);

const lmsEditorTheme = [lmsEditorBaseTheme, syntaxHighlighting(lmsHighlightStyle)];

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function playWarningBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.17);
    });
  } catch {
    // ignore audio restrictions
  }
}

function renderInlineText(text) {
  return String(text || '')
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-[#121d2e] border border-[#26364b] font-mono text-[12px] text-[#e3ebf6]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
}

export default function ArenaPage() {
  const { contestId, problemCode = 'A' } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [contest, setContest] = useState(null);
  const [integrityScore, setIntegrityScore] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Descending 2-hour countdown timer (7200s -> 00:00:00)
  const [remainingSeconds, setRemainingSeconds] = useState(7200);
  const endTimeMsRef = useRef(Date.now() + 7200 * 1000);
  const [muted, setMuted] = useState(false);
  const [networkOnline, setNetworkOnline] = useState(navigator.onLine);
  const arenaRootRef = useRef(null);
  const finishingRef = useRef(false);

  // Editor & Console State
  const [language, setLanguage] = useState('Python');
  const [code, setCode] = useState('');
  const [consoleTab, setConsoleTab] = useState('sample'); // 'sample' | 'custom' | 'output'
  const [customInput, setCustomInput] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sampleResults, setSampleResults] = useState(null);
  const [expandedTest, setExpandedTest] = useState(-1);
  const [outputPayload, setOutputPayload] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [isFullscreenEditor, setIsFullscreenEditor] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(Boolean(document.fullscreenElement));
  const [leftTab, setLeftTab] = useState('description');
  const [editorFontSize, setEditorFontSize] = useState(14);
  const [editorSettingsOpen, setEditorSettingsOpen] = useState(false);
  const [consoleHeight, setConsoleHeight] = useState(224);
  const [consoleExpanded, setConsoleExpanded] = useState(false);
  const editorPaneRef = useRef(null);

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
  const [proctorWarning, setProctorWarning] = useState('');
  const [fiveMinWarningOpen, setFiveMinWarningOpen] = useState(false);
  const [timeUpModalOpen, setTimeUpModalOpen] = useState(false);
  const fiveMinWarnedRef = useRef(false);
  const timeUpWarnedRef = useRef(false);
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (!proctorWarning) return;
    const t = setTimeout(() => setProctorWarning(''), 4500);
    return () => clearTimeout(t);
  }, [proctorWarning]);

  const recordProctorEvent = (eventType, label) => {
    apiFetch(`/api/contests/${contestId}/proctoring`, {
      method: 'POST',
      body: JSON.stringify({ eventType }),
    })
      .then((data) => {
        const score = data.registration?.integrity_score ?? null;
        if (score !== null) setIntegrityScore(score);
        setProctorWarning(`${label} recorded${score !== null ? ` — Integrity: ${score}%` : ''}`);
      })
      .catch(() => {
        setProctorWarning(`${label} detected and logged.`);
      });
  };

  useEffect(() => {
    const update = () => setNetworkOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);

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
        body: JSON.stringify({}),
      }),
    ])
      .then(([detail, timerRes]) => {
        if (!active) return;
        setContest(detail.contest);
        setIntegrityScore(detail.registration?.integrity_score ?? null);
        setProblems(detail.problems);
        const rem = Number.isFinite(timerRes.remainingSeconds) ? timerRes.remainingSeconds : (detail.contest.duration_seconds || 7200);
        endTimeMsRef.current = Date.now() + rem * 1000;
        setRemainingSeconds(rem);
        setFinishedBanner(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 409) {
          navigate(`/contests/${contestId}?tab=overview`, { replace: true });
          return;
        }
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

  // Descending 1-second timer tick using wall-clock deadline + 5-min & time-up warnings
  useEffect(() => {
    if (loading || finishedBanner) return;
    fiveMinWarnedRef.current = false;
    timeUpWarnedRef.current = false;
    const tick = () => {
      const next = Math.max(0, Math.floor((endTimeMsRef.current - Date.now()) / 1000));
      setRemainingSeconds(next);
      if (next > 0 && next <= 300 && !fiveMinWarnedRef.current) {
        fiveMinWarnedRef.current = true;
        setFiveMinWarningOpen(true);
        if (!mutedRef.current) playWarningBeep();
      }
      if (next === 0 && !timeUpWarnedRef.current) {
        timeUpWarnedRef.current = true;
        setFiveMinWarningOpen(false);
        setTimeUpModalOpen(true);
        if (!mutedRef.current) playWarningBeep();
      }
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [loading, finishedBanner, contestId]);

  // Sync browser fullscreen state & log proctoring exits
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsBrowserFullscreen(active);
      if (!active && !finishedBanner && !finishingRef.current) {
        setIsFullscreenEditor(false);
        recordProctorEvent('fullscreen_exit', 'Fullscreen exit');
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [contestId, finishedBanner]);

  // Load saved draft or starter code when problem/language changes
  useEffect(() => {
    if (!currentProblem) return;
    const draftKey = `arena_code_v4_${contestId}_${currentProblem.code}_${language}`;
    const saved = localStorage.getItem(draftKey);
    const starter = currentProblem.starterCode?.[language] || '';
    setCode(saved !== null ? saved : starter);
    setSampleResults(null);
    setOutputPayload(null);
    setSubmissionResult(null);
    setLeftTab('description');
    setCustomInput('');
  }, [contestId, currentProblem?.id, language]);

  // Persist code draft
  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    if (currentProblem) {
      localStorage.setItem(`arena_code_v4_${contestId}_${currentProblem.code}_${language}`, nextCode);
    }
  };

  // Proctoring listeners (tab switch & window blur)
  useEffect(() => {
    if (loading || finishedBanner) return;
    const onVisibility = () => {
      if (document.hidden) {
        recordProctorEvent('tab_switch', 'Tab switch');
      }
    };
    const onBlur = () => {
      recordProctorEvent('window_blur', 'Window focus lost');
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [contestId, loading, finishedBanner]);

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
    setIsFullscreenEditor(false);
    setRunning(true);
    setConsoleTab('sample');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          problemCode: currentProblem.code,
          language,
          code,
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

  const toggleFullscreenEditor = async () => {
    if (isFullscreenEditor) {
      setIsFullscreenEditor(false);
      return;
    }
    if (!document.fullscreenElement) await requestArenaFullscreen();
    setIsFullscreenEditor(true);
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
      const r = res.result;
      const isMatch = r.matched !== null && r.matched !== undefined ? Boolean(r.matched) : Boolean(r.ok);
      setOutputPayload({
        isCustom: true,
        title: !r.ok
          ? 'Runtime Error'
          : r.simulated
          ? 'Reference output'
          : r.matched === true
          ? `Output Matched (${r.runtimeMs}ms)`
          : r.matched === false
          ? `Output Mismatch (${r.runtimeMs}ms)`
          : `Custom Run (${r.runtimeMs}ms)`,
        text: r.stderr || r.stdout || '(no output)',
        input: r.input ?? customInput,
        expected: r.expected ?? null,
        matched: r.matched ?? null,
        runtimeMs: r.runtimeMs ?? 0,
        simulated: Boolean(r.simulated),
        usedSample: Boolean(r.usedSample),
        ok: isMatch,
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
      setLeftTab('result');
      const resultPayload = {
        title: sub.verdict,
        ok: sub.verdict === 'Accepted',
        simulated: Boolean(res.simulated),
        verdict: sub.verdict,
        passedTests: sub.passed_tests,
        totalTests: sub.total_tests,
        runtimeMs: sub.runtime_ms,
        pointsAwarded: res.pointsAwarded,
        testResults: res.testResults || [],
        text: sub.output_text || '',
      };
      setOutputPayload(resultPayload);
      setSubmissionResult(resultPayload);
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
      await apiFetch(`/api/contests/${contestId}/arena/finish`, { method: 'POST' });
      setFinishModalOpen(false);
      setFinishedBanner(true);
      finishingRef.current = true;
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      }
      navigate(`/contests/${contestId}?tab=overview`, { replace: true });
    } catch (err) {
      setFinishError(err.message);
    } finally {
      setFinishing(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1120] text-[#e3ebf6] flex items-center justify-center text-sm font-medium">
        Loading Arena workspace...
      </div>
    );
  }

  if (error || !contest || !currentProblem) {
    return (
      <div className="min-h-screen bg-[#0b1120] text-[#e3ebf6] flex flex-col items-center justify-center p-6 gap-3">
        <p className="text-sm text-red-400">{error || 'Unable to load contest arena.'}</p>
        <Link to="/contests" className="text-sm text-[#22a8e8] underline">
          Back to Contests
        </Link>
      </div>
    );
  }

  const currentIdx = problems.findIndex((p) => p.code === currentProblem.code);

  return (
    <div ref={arenaRootRef} className="arena-dark h-screen flex flex-col bg-[#0b1120] text-[#e3ebf6] overflow-hidden">
      {/* Top Arena Header (matches Screenshots 11-13 + CIE 3 A to K Section left top corner + 02:00:00 descending timer) */}
      <header aria-hidden={isFullscreenEditor || undefined} inert={isFullscreenEditor ? '' : undefined} className="h-arenaheader relative shrink-0 bg-[#0b1120] border-b border-[#26364b] px-3 sm:px-4 flex items-center justify-between gap-3">
        {/* Left top corner: CIE 3 A to K Section + problem tabs */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/contests/${contestId}`)}
            className="p-1.5 rounded-btn text-[#9baec4] hover:text-white hover:bg-[#172337] shrink-0"
            title="Back to contest details"
          >
            <ArrowLeft size={16} />
          </button>

          <span className="font-semibold text-xs sm:text-sm text-[#e3ebf6] truncate max-w-[190px] sm:max-w-xs">
            {contest.title || contest.arena_title || 'CIE 3 A to K Section'}
          </span>

          <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1">
            {problems.map((p) => {
              const active = p.code === currentProblem.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => navigate(`/contests/${contestId}/arena/${p.code}`)}
                  className={`relative w-8 h-7 rounded-chip text-xs font-bold transition-colors flex items-center justify-center ${
                    active
                      ? 'bg-[#22a8e8] text-slate-950'
                      : 'text-[#9baec4] hover:bg-[#172337] hover:text-white'
                  }`}
                >
                  {p.code}
                  {p.solved && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls: Participants, Descending 02:00:00 Timer, History, Leaderboard, Finish */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#9baec4]" title="Participants"><Users size={14} /><span>{contest.participant_count}</span></div>
          <div
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-mono font-semibold ${
              remainingSeconds <= 60
                ? 'border-[#dc2626] bg-[#301c24] text-[#fb8794] animate-pulse'
                : remainingSeconds <= 300
                ? 'border-[#d97706] bg-[#3b2d1c] text-[#fbd38d]'
                : 'border-[#1a6b4d] bg-[#102b26] text-[#54dba0]'
            }`}
            title="Contest time remaining"
          >
            {networkOnline ? <Wifi size={13} aria-label="Network online" /> : <WifiOff size={13} aria-label="Network offline" />}
            <Clock size={13} />
            <span>{formatCountdown(remainingSeconds)}</span>
            <button type="button" onClick={() => setMuted((m) => !m)} className="hover:text-white" aria-label={muted ? 'Unmute timer alert' : 'Mute timer alert'} title={muted ? 'Unmute timer alert' : 'Mute timer alert'}>
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>

          <button
            type="button"
            onClick={openHistory}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-btn border border-[#26364b] bg-[#121d2e] hover:bg-[#1d2b42] text-xs font-medium text-[#e3ebf6]"
          >
            <History size={13} />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={openLeaderboard}
            className="p-1.5 rounded-btn border border-[#26364b] bg-[#121d2e] hover:bg-[#1d2b42] text-[#e3ebf6]"
            title="Leaderboard"
          >
            <Trophy size={14} />
          </button>

          <button
            type="button"
            onClick={() => setFinishModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-btn border border-[#884354] bg-[#301c24] hover:bg-[#412430] text-xs font-semibold text-[#fb8794]"
          >
            <Send size={12} />
            <span>Finish</span>
          </button>
        </div>
      </header>

      {/* Mobile problem selector */}
      <div aria-hidden={isFullscreenEditor || undefined} inert={isFullscreenEditor ? '' : undefined} className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 bg-[#121d2e] border-b border-[#26364b]">
        {problems.map((p) => (
          <button
            key={p.code}
            type="button"
            onClick={() => navigate(`/contests/${contestId}/arena/${p.code}`)}
            className={`px-3 py-1 rounded-chip text-xs font-bold ${
              p.code === currentProblem.code
                ? 'bg-[#22a8e8] text-slate-950'
                : 'bg-[#0b1120] border border-[#26364b] text-[#e3ebf6]'
            }`}
          >
            {p.code}
          </button>
        ))}
      </div>

      {/* Exam 5-minute warning banner */}
      {remainingSeconds <= 300 && remainingSeconds > 0 && !finishedBanner && (
        <div role="alert" className="shrink-0 bg-[#3a1a22] border-b border-[#dc2626]/60 text-[#fca5a5] px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-[#f87171] shrink-0" />
            <span>
              Exam ending soon — only {formatCountdown(remainingSeconds)} left! Save and submit your solutions before the timer reaches 00:00:00.
            </span>
          </div>
        </div>
      )}

      {proctorWarning && (
        <div role="alert" className="fixed top-14 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-lg border border-amber-500/60 bg-[#291f14] px-4 py-2 text-xs font-semibold text-amber-200 shadow-xl">
          <AlertTriangle size={15} className="text-amber-400 shrink-0" />
          <span>{proctorWarning}</span>
        </div>
      )}

      {/* Main Resizable Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Pane: Problem Description */}
        {!isFullscreenEditor && (
          <section
            style={{ '--left-pane-w': `${leftWidthPct}%` }}
            className="flex flex-col bg-[#0b1120] border-b lg:border-b-0 lg:border-r border-[#26364b] min-h-0 w-full lg:w-[var(--left-pane-w)] lg:h-full max-h-[45vh] lg:max-h-none"
          >
            <div className="h-10 shrink-0 bg-[#121d2e] border-b border-[#26364b] px-4 flex items-center justify-between">
              <div className="flex h-full items-center gap-1">
                <button type="button" onClick={() => setLeftTab('description')} className={`h-full border-b-2 px-1 mr-4 text-xs font-semibold ${leftTab === 'description' ? 'border-[#22a8e8] text-white' : 'border-transparent text-[#9baec4] hover:text-white'}`}>Description</button>
                {submissionResult && <button type="button" onClick={() => setLeftTab('result')} className={`h-full border-b-2 px-1 text-xs font-semibold ${leftTab === 'result' ? 'border-[#22a8e8] text-white' : 'border-transparent text-[#9baec4] hover:text-white'}`}>Result <span className={submissionResult.ok ? 'text-emerald-400' : 'text-red-400'}>●</span></button>}
              </div>
            </div>

            {leftTab === 'description' ? (
            <div
              className="flex-1 overflow-y-auto p-5 space-y-5"
            >
              {/* Title & Prev/Next */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-[#e3ebf6]">
                    {currentProblem.code}. {currentProblem.title.replace(/^\d+\.\s*/, '')}
                  </h1>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={currentIdx <= 0}
                      onClick={() =>
                        navigate(`/contests/${contestId}/arena/${problems[currentIdx - 1].code}`)
                      }
                      className="p-1 rounded border border-[#26364b] text-[#9baec4] hover:text-white hover:bg-[#172337] disabled:opacity-40"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={currentIdx >= problems.length - 1}
                      onClick={() =>
                        navigate(`/contests/${contestId}/arena/${problems[currentIdx + 1].code}`)
                      }
                      className="p-1 rounded border border-[#26364b] text-[#9baec4] hover:text-white hover:bg-[#172337] disabled:opacity-40"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      currentProblem.difficulty === 'Intermediate'
                        ? 'bg-[#3b2d1c] text-[#fbd38d]'
                        : 'bg-[#14372d] text-[#71e3af]'
                    }`}
                  >
                    {currentProblem.difficulty}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#121d2e] border border-[#26364b] text-[#e3ebf6] font-semibold">
                    {currentProblem.points} pts
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#9baec4] ml-1">
                    <Clock size={12} /> {currentProblem.time_limit_sec}s
                  </span>
                  <span className="text-[#9baec4]">{currentProblem.memory_limit_mb}MB</span>
                </div>
              </div>

              {/* Description Prose */}
              <div className="text-[13.5px] text-[#e2e8f0] leading-relaxed space-y-3">
                {currentProblem.description
                  .split('\n\n')
                  .filter((para) => !para.trim().startsWith('```'))
                  .map((para, pIdx) => (
                    <p key={pIdx} className="whitespace-pre-line">
                      {renderInlineText(para)}
                    </p>
                  ))}
              </div>

              {/* Sample Visualization + Step-by-Step Diagram (matching reference UI) */}
              {currentProblem.format?.walkthrough && (
                <div className="space-y-3">
                  <h2 className="text-sm font-bold text-white">Sample Visualization</h2>
                  <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#1e293b] bg-[#0d1526] p-3.5 font-mono text-xs leading-relaxed text-[#e2e8f0]">
                    {currentProblem.format.walkthrough}
                  </pre>

                  {currentProblem.format?.vizCells?.length > 0 && (
                    <div className="rounded-lg border border-[#1e293b] bg-[#0d1526] p-3.5 space-y-2.5">
                      <div className="text-xs font-semibold text-white">{currentProblem.format.vizTitle}</div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {currentProblem.format.vizRowLabel && (
                          <span className="font-mono text-xs font-bold text-white pr-1">
                            {currentProblem.format.vizRowLabel}
                          </span>
                        )}
                        {currentProblem.format.vizCells.map((cell, cIdx) => (
                          <div key={cIdx} className="flex flex-col items-center">
                            <span className="text-[10px] font-mono text-[#64748b] mb-1">{cell.top}</span>
                            <div
                              className={`min-w-[54px] px-2.5 py-1.5 rounded border text-center font-mono text-xs font-semibold ${
                                cell.active
                                  ? 'border-[#22a8e8]/70 bg-[#10263b] text-white'
                                  : 'border-[#26364b] bg-[#121d2e] text-[#e2e8f0]'
                              }`}
                            >
                              {cell.value}
                            </div>
                            <span className="mt-1 text-[10px] font-mono text-[#38bdf8]">
                              ▲ {cell.sub}
                            </span>
                          </div>
                        ))}
                      </div>
                      {currentProblem.format.vizCaption && (
                        <p className="text-[11px] leading-relaxed text-[#94a3b8] pt-1 border-t border-[#1e293b]">
                          {currentProblem.format.vizCaption}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Description Explanation Note */}
              {currentProblem.format?.descriptionNote && (
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-white">Description</h2>
                  <p className="text-[13.5px] text-[#e2e8f0] leading-relaxed whitespace-pre-line">
                    {renderInlineText(currentProblem.format.descriptionNote)}
                  </p>
                </div>
              )}

              {/* Render-style Task */}
              {currentProblem.format?.task && (
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-white">Task</h2>
                  <p className="text-[13.5px] text-[#e2e8f0] leading-relaxed whitespace-pre-line">
                    {renderInlineText(currentProblem.format.task)}
                  </p>
                </div>
              )}

              {/* Render-style Input & Output Format */}
              {currentProblem.format?.inputFormat && (
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-[#e3ebf6]">Input Format</h2>
                  <div className="rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-xs leading-relaxed text-[#e3ebf6] whitespace-pre-line">
                    {renderInlineText(currentProblem.format.inputFormat)}
                  </div>
                </div>
              )}

              {currentProblem.format?.outputFormat && (
                <div className="space-y-1.5">
                  <h2 className="text-sm font-bold text-[#e3ebf6]">Output Format</h2>
                  <div className="rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-xs leading-relaxed text-[#e3ebf6] whitespace-pre-line">
                    {renderInlineText(currentProblem.format.outputFormat)}
                  </div>
                </div>
              )}

              {/* Constraints */}
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[#e3ebf6]">Constraints</h2>
                <div className="rounded-md border border-[#26364b] bg-[#121d2e] p-3">
                  <ul className="space-y-1 text-xs font-mono text-[#dce6f3]">
                    {currentProblem.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Render-style Side-by-Side Examples */}
              <div className="space-y-4 pb-4">
                {currentProblem.examples.map((ex, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#e3ebf6]">{ex.label}</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9baec4]">Input</div>
                        <pre className="min-h-14 whitespace-pre-wrap break-words rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-xs text-[#e3ebf6]">{ex.displayInput || ex.input}</pre>
                      </div>
                      <div>
                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9baec4]">Output</div>
                        <pre className="min-h-14 whitespace-pre-wrap break-words rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-xs text-[#e3ebf6]">{ex.displayOutput || ex.output}</pre>
                      </div>
                    </div>
                    {ex.explanation && <div className="rounded-md border border-[#26364b] bg-[#121d2e] p-3 text-xs leading-relaxed text-[#dce6f3]"><strong>Explanation: </strong>{ex.explanation}</div>}
                  </div>
                ))}
              </div>
            </div>
            ) : submissionResult && (
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="flex items-start gap-2">
                  {submissionResult.ok ? <CheckCircle2 size={20} className="text-emerald-400 shrink-0" /> : <XCircle size={20} className="text-red-400 shrink-0" />}
                  <div><h2 className={`text-lg font-bold ${submissionResult.ok ? 'text-[#54dba0]' : 'text-[#fb8794]'}`}>{submissionResult.verdict}</h2><p className="mt-1 text-xs text-[#9baec4]">{submissionResult.simulated ? 'Practice preview: code was not executed.' : submissionResult.ok ? 'Your code produced the expected output on every test.' : 'Review the test results and try again.'}</p></div>
                </div>
                <div className="text-xs font-semibold text-[#e3ebf6]">{submissionResult.passedTests} / {submissionResult.totalTests} tests passed</div>
                <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden"><div className={`h-full ${submissionResult.ok ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${submissionResult.totalTests ? (submissionResult.passedTests / submissionResult.totalTests) * 100 : 0}%` }} /></div>
                {!submissionResult.simulated && <div className="rounded-md border border-[#26364b] bg-[#121d2e] p-3"><div className="text-xs text-[#9baec4]">Runtime</div><div className="mt-1 text-lg font-bold text-[#e3ebf6]">{submissionResult.runtimeMs} ms</div></div>}
                {submissionResult.testResults?.map((test) => <div key={test.index} className="flex items-center gap-2 rounded-md border border-[#26364b] bg-[#121d2e] px-3 py-2 text-xs text-[#e3ebf6]">{test.passed ? <CheckCircle2 size={14} className="text-emerald-400" /> : <XCircle size={14} className="text-red-400" />}<span className="font-semibold">Test {test.index}</span><span className="rounded-full border border-[#26364b] px-2 py-0.5 text-[10px] text-[#9baec4]">{test.isSample ? 'sample' : 'hidden'}</span><span className="ml-auto text-[#9baec4]">{test.status}</span></div>)}
                {submissionResult.text && !submissionResult.ok && <pre className="whitespace-pre-wrap break-words rounded-md border border-[#26364b] bg-[#121d2e] p-3 text-xs text-[#e3ebf6]">{submissionResult.text}</pre>}
              </div>
            )}
          </section>
        )}

        {/* Vertical Drag Handle */}
        {!isFullscreenEditor && (
          <div
            onMouseDown={() => {
              draggingRef.current = true;
            }}
            className="hidden lg:flex w-1.5 bg-[#172337] hover:bg-sky-400 cursor-col-resize items-center justify-center shrink-0 transition-colors"
            title="Drag to resize panels"
          />
        )}

        {/* Right Pane: Code Editor + Bottom Test Console */}
        <section
          ref={editorPaneRef}
          className={
            isFullscreenEditor
              ? 'fixed inset-0 z-30 flex flex-col min-w-0 min-h-0 bg-[#0b1120]'
              : 'flex-1 flex flex-col min-w-0 min-h-0 bg-[#0b1120]'
          }
        >
          {/* Action Bar: Language + Run Sample Tests + Submit */}
          <div
            className="h-11 shrink-0 border-b px-3 sm:px-4 flex items-center justify-between gap-2 bg-[#121d2e] border-[#26364b]"
          >
            <div />

            <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={running || submitting}
                  onClick={handleRunSampleTests}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-[#172337] border border-[#304259] hover:bg-[#23334a] text-xs font-semibold text-[#e3ebf6] disabled:opacity-50"
                >
                  <Play size={13} />
                  <span>{running ? 'Running...' : 'Run sample tests'}</span>
                </button>

              <button
                type="button"
                disabled={running || submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-btn bg-[#22a8e8] hover:bg-[#0d94e8] text-xs font-semibold text-[#071423] disabled:opacity-50"
              >
                <Send size={13} />
                <span>{submitting ? 'Submitting...' : 'Submit'}</span>
              </button>
            </div>
          </div>

          {/* Editor Utility Strip */}
          <div
            className="h-10 shrink-0 border-b px-3 flex items-center justify-between gap-2 bg-[#0b1120] border-[#26364b] text-[#9baec4]"
          >
            <div className="flex items-center gap-2">
              <Code2 size={16} className="text-[#9baec4]" />
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-btn border text-xs font-medium bg-[#121d2e] border-[#26364b] text-[#e3ebf6]"
              >
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent focus:outline-none font-medium text-[#e3ebf6]"
                >
                  <option value="Python" className="bg-[#121d2e] text-[#e3ebf6]">Python</option>
                  <option value="JavaScript" className="bg-[#121d2e] text-[#e3ebf6]">JavaScript</option>
                  <option value="C++" className="bg-[#121d2e] text-[#e3ebf6]">C++</option>
                </select>
              </div>
            </div>
            <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCodeChange(currentProblem.starterCode?.[language] || '')}
              className="p-1 rounded hover:bg-[#172337] hover:text-white"
              title="Reset to starter template"
            >
              <RotateCcw size={13} />
            </button>
            <button type="button" className="p-1 rounded hover:bg-[#172337] hover:text-white" title="Editor settings" aria-label="Editor settings" aria-expanded={editorSettingsOpen} onClick={() => setEditorSettingsOpen((open) => !open)}><SlidersHorizontal size={14} /></button>
            {editorSettingsOpen && <div className="absolute right-7 top-8 z-30 w-48 rounded-md border border-[#26364b] bg-[#121d2e] p-3 shadow-lg text-xs text-[#e3ebf6]"><label htmlFor="editor-font-size" className="block mb-2">Font size: {editorFontSize}px</label><input id="editor-font-size" type="range" min="11" max="22" value={editorFontSize} onChange={(event) => setEditorFontSize(Number(event.target.value))} className="w-full" /></div>}
            <button
              type="button"
              onClick={toggleFullscreenEditor}
              className="p-1 rounded hover:bg-[#172337] hover:text-white"
              title={isFullscreenEditor ? 'Exit fullscreen editor' : 'Expand editor to full screen'}
              aria-label={isFullscreenEditor ? 'Exit fullscreen editor' : 'Expand editor to full screen'}
              aria-pressed={isFullscreenEditor}
            >
              {isFullscreenEditor ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
            </div>
          </div>

          {/* Syntax-highlighted editor with independent scrolling */}
          <div className="arena-editor flex-1 min-h-0 bg-[#1b212c] overflow-hidden"
            onPasteCapture={() => {
              recordProctorEvent('paste_attempt', 'Paste activity');
            }}
          >
            <CodeMirror
              value={code}
              height="100%"
              theme={lmsEditorTheme}
              extensions={[language === 'Python' ? python() : language === 'JavaScript' ? javascript() : cpp()]}
              onChange={handleCodeChange}
              style={{ fontSize: `${editorFontSize}px` }}
              className="h-full [&_.cm-editor]:h-full [&_.cm-scroller]:overflow-auto"
              basicSetup={{ lineNumbers: true, highlightActiveLine: true, foldGutter: false }}
            />
          </div>

          {!isFullscreenEditor && (
            <>
              {/* Drag or use the arrow keys to resize the test console. */}
              <div
                role="separator"
                aria-label="Resize test console"
                aria-orientation="horizontal"
                aria-valuenow={consoleHeight}
                tabIndex={0}
                className="arena-console-handle"
                onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); }}
                onPointerMove={(event) => {
                  if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  const bounds = editorPaneRef.current?.getBoundingClientRect();
                  if (bounds) setConsoleHeight(Math.max(100, Math.min(bounds.height * 0.65, bounds.bottom - event.clientY)));
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                    event.preventDefault();
                    const max = (editorPaneRef.current?.clientHeight || 500) * 0.65;
                    setConsoleHeight((height) => Math.max(100, Math.min(max, height + (event.key === 'ArrowUp' ? 20 : -20))));
                  }
                }}
              ><span /></div>
              <div style={{ height: consoleHeight }} className="max-h-[65%] min-h-0 shrink-0 bg-[#0b1120] border-t border-[#26364b] flex flex-col">
            <div className="h-9 shrink-0 bg-[#121d2e] border-b border-[#26364b] px-4 flex items-center justify-between gap-4 text-xs font-medium">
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
                        ? 'border-sky-400 text-white font-semibold'
                        : 'border-transparent text-[#9baec4] hover:text-white'
                    }`}
                  >
                    {t.label}{t.key === 'sample' && sampleResults && <span className={sampleResults.passedCount === sampleResults.totalCount ? 'text-emerald-400' : 'text-red-400'}> {sampleResults.passedCount}/{sampleResults.totalCount}</span>}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => { const next = !consoleExpanded; setConsoleExpanded(next); setConsoleHeight(next ? (editorPaneRef.current?.clientHeight || 500) * 0.6 : 224); }} className="shrink-0 text-[#9baec4] hover:text-white" aria-expanded={consoleExpanded}>{consoleExpanded ? '⌄ Collapse' : '⌃ Expand'}</button>
            </div>

            <div className="flex-1 min-h-0 overflow-auto p-3.5 text-xs">
              {consoleTab === 'sample' && (
                <div className="space-y-3">
                  {!sampleResults ? (
                    <p className="text-[#9baec4] leading-relaxed">Press <strong className="text-[#e3ebf6]">Run sample tests</strong> to check your code against the examples — no input to type.</p>
                  ) : (
                    <div className="space-y-3">
                      <p className={sampleResults.passedCount === sampleResults.totalCount ? 'text-emerald-400 text-sm' : 'text-red-400 text-sm'}>{sampleResults.passedCount}/{sampleResults.totalCount} sample tests passed <span className="text-slate-400">— {sampleResults.passedCount === sampleResults.totalCount ? 'ready to Submit' : 'review the results below'}</span></p>
                      {sampleResults.simulated && <p className="text-xs text-[#9baec4]">Practice preview: code was not executed.</p>}
                      {currentProblem.sampleTests.map((tc, idx) => {
                        const result = sampleResults.results?.find((item) => item.index === idx + 1);
                        if (!result) return null;
                        const expanded = expandedTest === idx;
                        return (
                          <div key={idx} className={`rounded-md border bg-[#0f1726] ${result.passed ? 'border-emerald-700/60' : 'border-red-700/60'}`}>
                            <button type="button" onClick={() => setExpandedTest(expanded ? -1 : idx)} aria-expanded={expanded} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-[#e3ebf6]">
                              {result.passed ? <CheckCircle2 size={16} className="text-emerald-400" /> : <XCircle size={16} className="text-red-400" />}
                              <span>Test {idx + 1}</span><span className="rounded-full border border-[#26364b] px-2 py-0.5 text-[10px] text-[#9baec4]">sample</span>
                              {!sampleResults.simulated && <span className="ml-auto text-xs text-[#9baec4]">{result.runtimeMs}ms</span>}<ChevronDown size={14} className={`${sampleResults.simulated ? 'ml-auto ' : ''}${expanded ? 'rotate-180' : ''}`} />
                            </button>
                            {expanded && <div className="space-y-3 border-t border-[#26364b] p-3">
                              <div><div className="mb-1 text-[10px] font-semibold uppercase text-[#9baec4]">Input</div><pre className="overflow-auto whitespace-pre-wrap rounded border border-[#26364b] bg-[#121d2e] p-2 font-mono text-xs text-[#e3ebf6]">{tc.input}</pre></div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div><div className="mb-1 text-[10px] font-semibold uppercase text-[#9baec4]">Expected</div><pre className="overflow-auto whitespace-pre-wrap rounded border border-[#26364b] bg-[#121d2e] p-2 font-mono text-xs text-[#e3ebf6]">{tc.expected}</pre></div>
                                <div><div className="mb-1 text-[10px] font-semibold uppercase text-[#9baec4]">Your output</div><pre className="overflow-auto whitespace-pre-wrap rounded border border-[#26364b] bg-[#121d2e] p-2 font-mono text-xs text-[#e3ebf6]">{sampleResults.simulated ? '(not executed)' : result.stderr || result.actual || '(empty)'}</pre></div>
                              </div>
                            </div>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {consoleTab === 'custom' && (
                <div className="space-y-3">
                  <textarea aria-label="Custom input" value={customInput} onChange={(e) => setCustomInput(e.target.value)} placeholder="Type custom input here..." className="w-full min-h-[76px] resize-y rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-xs text-[#e3ebf6] placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-sky-500" />
                  <button type="button" disabled={running} onClick={handleRunCustom} className="inline-flex items-center gap-1.5 rounded-md border border-[#304259] bg-[#172337] hover:bg-[#23334a] px-3 py-1.5 text-xs font-semibold text-[#e3ebf6] disabled:opacity-50">{running ? 'Running...' : 'Run with custom input'}</button>
                </div>
              )}

              {consoleTab === 'output' && (
                <div className="space-y-2.5">
                  {!outputPayload ? (
                    <p className="text-[#9baec4]">Run custom input or click Submit to see test case results and verdict here.</p>
                  ) : outputPayload.isCustom ? (
                    <div
                      className={`p-3.5 rounded-btn border space-y-3 ${
                        outputPayload.ok
                          ? 'bg-[#102b26] border-[#1a6b4d] text-[#54dba0]'
                          : 'bg-[#301c24] border-[#884354] text-[#fb8794]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          {outputPayload.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          {outputPayload.title}
                        </span>
                        <span className="text-[11px] font-mono text-[#9baec4]">
                          {currentProblem.code}. {currentProblem.title}
                        </span>
                      </div>

                      <div>
                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9baec4]">Input</div>
                        <pre className="whitespace-pre-wrap break-words rounded border border-[#26364b] bg-[#121d2e] p-2.5 font-mono text-xs text-[#e3ebf6]">
                          {outputPayload.input || '(empty)'}
                        </pre>
                      </div>

                      {outputPayload.usedSample && <p className="text-xs">Input could not be interpreted, so the example input was used.</p>}

                      <div className={`grid grid-cols-1 ${outputPayload.expected !== null && !outputPayload.simulated ? 'sm:grid-cols-2' : ''} gap-3`}>
                        <div>
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9baec4]">{outputPayload.simulated ? 'Reference Output' : 'Your Output'}</div>
                          <pre className="whitespace-pre-wrap break-words rounded border border-[#26364b] bg-[#121d2e] p-2.5 font-mono text-xs text-[#e3ebf6]">
                            {outputPayload.text}
                          </pre>
                        </div>
                        {outputPayload.expected !== null && !outputPayload.simulated && (
                          <div>
                            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9baec4]">Expected Output</div>
                            <pre className="whitespace-pre-wrap break-words rounded border border-[#26364b] bg-[#121d2e] p-2.5 font-mono text-xs text-[#54dba0]">
                              {outputPayload.expected}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : outputPayload.totalTests === undefined && outputPayload.ok && !outputPayload.simulated ? (
                    <pre className="rounded-md border border-[#26364b] bg-[#121d2e] p-3 font-mono text-sm whitespace-pre-wrap break-words text-[#e3ebf6]">{outputPayload.text}</pre>
                  ) : (
                    <div
                      className={`p-3.5 rounded-btn border space-y-2.5 ${
                        outputPayload.ok
                          ? 'bg-[#102b26] border-[#1a6b4d] text-[#54dba0]'
                          : 'bg-[#301c24] border-[#884354] text-[#fb8794]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          {outputPayload.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          {outputPayload.title}
                          {outputPayload.pointsAwarded > 0 && (
                            <span className="ml-1 px-2 py-0.5 rounded-full bg-[#14372d] border border-[#1a6b4d] text-[#71e3af] text-[11px] font-bold">
                              +{outputPayload.pointsAwarded} pts
                            </span>
                          )}
                        </span>
                        {outputPayload.totalTests !== undefined && (
                          <span className="text-xs font-mono">
                            {outputPayload.passedTests}/{outputPayload.totalTests} test cases passed{!outputPayload.simulated && ` · ${outputPayload.runtimeMs}ms`}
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
                                  ? 'bg-[#14372d] border-[#1a6b4d] text-[#71e3af]'
                                  : 'bg-[#3b2029] border-[#884354] text-[#fb8794]'
                              }`}
                            >
                              Test {tr.index} ({tr.isSample ? 'Sample' : 'Hidden'}): {tr.status}
                            </span>
                          ))}
                        </div>
                      )}

                      {outputPayload.text && (
                        <pre className="font-mono text-xs bg-[#172337] p-2 rounded border border-[#304259] text-[#e3ebf6] whitespace-pre-wrap">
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
            </>
          )}
        </section>
      </div>

      {integrityScore !== null && !isFullscreenEditor && <div className={`fixed bottom-2 left-3 z-20 flex items-center gap-1.5 rounded-full border bg-[#0a101c] px-2.5 py-1 text-[11px] font-semibold shadow-lg ${integrityScore < 60 ? 'border-red-600/70 text-red-400' : 'border-emerald-600/70 text-emerald-400'}`} aria-label={`Contest integrity: ${integrityScore} percent`}><Shield size={13} /><span>{integrityScore}%</span><Camera size={12} className="text-slate-400" /><AlertTriangle size={12} className="text-slate-400" /><Fingerprint size={12} className="text-slate-400" /></div>}

      {/* History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-card bg-[#0c1422] border border-[#26364b] p-5 shadow-xl text-[#e3ebf6]">
            <div className="flex items-center justify-between pb-3 border-b border-[#26364b]">
              <h3 className="font-bold text-base text-white">Submission History</h3>
              <button type="button" onClick={() => setHistoryOpen(false)} className="p-1 text-[#9baec4] hover:text-white">
                <X size={17} />
              </button>
            </div>
            <div className="mt-3 max-h-80 overflow-y-auto">
              {submissions.length === 0 ? (
                <p className="text-xs text-[#9baec4] py-8 text-center">No submissions yet in this contest.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#26364b] text-[#9baec4]">
                      <th className="py-2 pr-3">Problem</th>
                      <th className="py-2 pr-3">Language</th>
                      <th className="py-2 pr-3">Verdict</th>
                      <th className="py-2 pr-3">Tests</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1e293b]">
                    {submissions.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-3 font-semibold text-white">{s.problem_code}. {s.problem_title}</td>
                        <td className="py-2.5 pr-3 text-[#dce6f3]">{s.language}</td>
                        <td className="py-2.5 pr-3">
                          <span className={s.verdict === 'Accepted' ? 'text-[#54dba0] font-semibold' : 'text-[#fb8794] font-semibold'}>
                            {s.verdict}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-[#dce6f3]">{s.passed_tests}/{s.total_tests}</td>
                        <td className="py-2.5 text-[#9baec4]">{s.runtime_ms}ms</td>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-[#0c1422] border border-[#26364b] p-5 shadow-xl text-[#e3ebf6]">
            <div className="flex items-center justify-between pb-3 border-b border-[#26364b]">
              <h3 className="font-bold text-base text-white">Live Leaderboard</h3>
              <button type="button" onClick={() => setLeaderboardOpen(false)} className="p-1 text-[#9baec4] hover:text-white">
                <X size={17} />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {rankContestEntries(leaderboard, contestId, user?.id).map((row) => (
                <div key={row.user_id} className="flex items-center justify-between p-2.5 rounded-btn bg-[#121d2e] border border-[#26364b] text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-[#9baec4] w-4">#{row.displayRank}</span>
                    <span className="font-semibold text-white">{row.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#9baec4]">{row.solved_count} solved</span>
                    <span className="font-bold text-[#54dba0]">{row.total_points} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Finish Contest Confirmation Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-card bg-[#0c1422] border border-[#26364b] p-5 shadow-xl text-[#e3ebf6]">
            <h3 className="font-bold text-base text-white">Finish & submit contest?</h3>
            <p className="mt-1.5 text-xs text-[#9baec4] leading-relaxed">
              Review your progress before ending your contest session. The arena will be locked after you finish.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-btn bg-[#121d2e] border border-[#26364b]">
                <div className="text-sm font-bold text-white">
                  {problems.filter((p) => p.solved).length} / {problems.length}
                </div>
                <div className="text-[11px] text-[#9baec4]">Solved</div>
              </div>
              <div className="p-2.5 rounded-btn bg-[#121d2e] border border-[#26364b]">
                <div className="text-sm font-bold text-[#54dba0]">
                  {problems.reduce((acc, p) => acc + (p.solved ? p.points : 0), 0)} pts
                </div>
                <div className="text-[11px] text-[#9baec4]">Score</div>
              </div>
              <div className="p-2.5 rounded-btn bg-[#121d2e] border border-[#26364b]">
                <div className="text-sm font-bold font-mono text-white">
                  {formatCountdown(remainingSeconds)}
                </div>
                <div className="text-[11px] text-[#9baec4]">Remaining</div>
              </div>
            </div>

            {finishError && (
              <div className="mt-3 p-2.5 rounded-btn bg-[#301c24] border border-[#884354] text-xs text-[#fb8794]">
                {finishError}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={finishing}
                onClick={() => setFinishModalOpen(false)}
                className="px-4 py-1.5 rounded-btn border border-[#26364b] bg-[#121d2e] hover:bg-[#1d2b42] text-xs font-medium text-[#e3ebf6]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-card bg-[#0c1422] border border-[#26364b] p-6 shadow-xl text-[#e3ebf6] space-y-5">
            <div className="flex items-center justify-between border-b border-[#26364b] pb-3">
              <div>
                <h3 className="font-bold text-lg text-white">Contest Finished — Your Score</h3>
                <p className="text-xs text-[#9baec4] mt-0.5">{contest.title}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#14372d] text-[#71e3af] text-xs font-bold">
                Submitted
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-btn bg-[#102b26] border border-[#1a6b4d]">
                <div className="text-xl font-extrabold text-[#54dba0]">
                  {finalScoreSummary.codingScore} / {finalScoreSummary.maxCodingScore}
                </div>
                <div className="text-[11px] font-medium text-[#71e3af] mt-0.5">Coding Points</div>
              </div>
              <div className="p-3 rounded-btn bg-[#121d2e] border border-[#26364b]">
                <div className="text-xl font-extrabold text-white">
                  {finalScoreSummary.solvedCount} / {finalScoreSummary.totalProblems}
                </div>
                <div className="text-[11px] font-medium text-[#9baec4] mt-0.5">Problems Solved</div>
              </div>
              <div className="p-3 rounded-btn bg-[#0d2238] border border-[#1e4a73]">
                <div className="text-xl font-extrabold text-[#38bdf8]">
                  {finalScoreSummary.quizScore !== null
                    ? `${finalScoreSummary.quizScore} / ${finalScoreSummary.quizTotal}`
                    : `${finalScoreSummary.totalSubmissions}`}
                </div>
                <div className="text-[11px] font-medium text-[#93c5fd] mt-0.5">
                  {finalScoreSummary.quizScore !== null ? 'CIE 3 Quiz' : 'Submissions'}
                </div>
              </div>
            </div>

            <div className="border border-[#26364b] rounded-btn overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#121d2e] border-b border-[#26364b] text-[#9baec4]">
                  <tr>
                    <th className="py-2 px-3">Problem</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]">
                  {finalScoreSummary.problemBreakdown.map((pb) => (
                    <tr key={pb.code}>
                      <td className="py-2 px-3 font-medium text-white">
                        {pb.code}. {pb.title}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            pb.solved
                              ? 'bg-[#14372d] text-[#71e3af]'
                              : pb.attempts > 0
                              ? 'bg-[#3b2d1c] text-[#fbd38d]'
                              : 'bg-[#172337] text-[#9baec4]'
                          }`}
                        >
                          {pb.solved ? 'Accepted' : pb.attempts > 0 ? 'Attempted' : 'Not Attempted'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-white">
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
                className="px-5 py-2 rounded-btn bg-[#22a8e8] hover:bg-[#0d94e8] text-[#071423] text-xs sm:text-sm font-semibold"
              >
                Back to Contest Overview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen sharing bottom warning bar when fullscreen is active */}
      <ScreenShareWarningBar
        active={!finishedBanner && isBrowserFullscreen && !isFullscreenEditor}
        onStopSharing={() => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          }
          setProctorWarning('Fullscreen exited — return to fullscreen to continue.');
        }}
      />

      {/* Render-style Fullscreen Required Overlay */}
      {Boolean(contest.is_proctored) && !finishedBanner && !isBrowserFullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#26364b] bg-[#0c1422] p-6 text-center shadow-2xl space-y-4">
            <h2 className="text-xl font-bold text-white">Fullscreen required</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              This contest is proctored. Return to fullscreen to continue — exits are recorded.
            </p>
            <button
              type="button"
              onClick={requestArenaFullscreen}
              className="w-full rounded-lg bg-[#22a8e8] hover:bg-[#0d94e8] px-4 py-2.5 text-sm font-semibold text-[#071423] transition-colors"
            >
              Return to fullscreen
            </button>
          </div>
        </div>
      )}

      {/* 5-Minute Exam End Warning Modal */}
      {fiveMinWarningOpen && !finishedBanner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/60 bg-[#0c1422] p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <h2 className="text-lg font-bold text-white">5 Minutes Left!</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Only <strong className="text-amber-300 font-mono">{formatCountdown(remainingSeconds)}</strong> remaining before the exam ends. Save and submit your solutions before time expires.
            </p>
            <button
              type="button"
              onClick={() => setFiveMinWarningOpen(false)}
              className="w-full rounded-lg bg-[#22a8e8] hover:bg-[#0d94e8] px-4 py-2 text-xs font-semibold text-[#071423]"
            >
              Continue Coding
            </button>
          </div>
        </div>
      )}

      {/* Exam Time Ended Modal */}
      {timeUpModalOpen && !finishedBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/60 bg-[#0c1422] p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <AlertTriangle size={22} />
            </div>
            <h2 className="text-lg font-bold text-white">Exam Time Ended</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              The 00:00:00 timer has expired. Finish and submit your contest session now.
            </p>
            <button
              type="button"
              disabled={finishing}
              onClick={handleFinishContest}
              className="w-full rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {finishing ? 'Finishing...' : 'Finish & Submit Contest'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
