import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Fingerprint,
  Lock,
  Shield,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { requestArenaFullscreen } from '../utils/fullscreen';
import ScreenShareWarningBar from '../components/ScreenShareWarningBar';

function formatQuizTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PreContestQuizPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [contest, setContest] = useState(null);
  const [integrityScore, setIntegrityScore] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempt, setAttempt] = useState(null);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [proctorWarning, setProctorWarning] = useState('');
  const [fiveMinModalOpen, setFiveMinModalOpen] = useState(false);
  const fiveMinShownRef = useRef(false);
  const finishingQuizRef = useRef(false);
  const [quizRemaining, setQuizRemaining] = useState(1200);
  const quizEndMsRef = useRef(Date.now() + 1200 * 1000);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));

  const showWarningToast = (msg) => {
    setProctorWarning(msg);
  };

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
        showWarningToast(`${label} recorded${score !== null ? ` (Integrity: ${score}%)` : ''}.`);
      })
      .catch(() => {
        showWarningToast(`${label} detected.`);
      });
  };

  useEffect(() => {
    const syncFullscreen = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active && started && !attempt && !finishingQuizRef.current) {
        recordProctorEvent('fullscreen_exit', 'Fullscreen exit');
      }
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, [started, attempt, contestId]);

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch(`/api/contests/${contestId}/quiz`), apiFetch(`/api/contests/${contestId}`).catch(() => null)])
      .then(([res, detail]) => {
        if (!active) return;
        setContest(res.contest);
        setIntegrityScore(detail?.registration?.integrity_score ?? 100);
        setQuestions(res.questions || []);
        setAttempt(res.contest?.requires_quiz ? (res.attempt || null) : null);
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
  }, [contestId]);

  // Quiz lockdown: tab switch, window blur, browser back block, beforeunload
  useEffect(() => {
    if (!started || attempt) return;

    window.history.pushState({ quizLock: true }, '', window.location.href);
    const onPopState = () => {
      window.history.pushState({ quizLock: true }, '', window.location.href);
      recordProctorEvent('tab_switch', 'Navigation attempt during lockdown');
    };
    const onVisibility = () => {
      if (document.hidden) {
        recordProctorEvent('tab_switch', 'Tab switch');
      }
    };
    const onBlur = () => {
      recordProctorEvent('window_blur', 'Window focus lost');
    };
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('popstate', onPopState);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [started, attempt, contestId]);

  // 20-minute quiz timer & 5-minute warning
  useEffect(() => {
    if (!started || attempt) return;
    const tick = () => {
      const rem = Math.max(0, Math.floor((quizEndMsRef.current - Date.now()) / 1000));
      setQuizRemaining(rem);
      if (rem > 0 && rem <= 300 && !fiveMinShownRef.current) {
        fiveMinShownRef.current = true;
        setFiveMinModalOpen(true);
      }
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [started, attempt]);

  const enterFullscreen = async () => {
    if (document.fullscreenElement) {
      setIsFullscreen(true);
      return;
    }
    if (!document.documentElement.requestFullscreen) {
      setError('Your browser does not support fullscreen. Open the quiz in a browser that supports fullscreen.');
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
      setError('');
    } catch {
      setError('The browser could not enter fullscreen. Use Return to fullscreen to continue.');
    }
  };

  const startQuiz = () => {
    quizEndMsRef.current = Date.now() + 1200 * 1000;
    setQuizRemaining(1200);
    fiveMinShownRef.current = false;
    setStarted(true);
    setError('');
    enterFullscreen();
  };

  const answeredCount = questions.filter((q) => answers[q.question_number] != null).length;
  const question = questions[currentIdx];

  const submitQuiz = async () => {
    if (answeredCount < questions.length) {
      setCurrentIdx(questions.findIndex((q) => answers[q.question_number] == null));
      setError(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch(`/api/contests/${contestId}/quiz/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      finishingQuizRef.current = true;
      setAttempt(res.attempt);
      refreshUser();
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // The browser may already have exited fullscreen.
        }
      }
      navigate(`/contests/${contestId}?tab=overview`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#080e19] text-white grid place-items-center">Loading quiz...</div>;
  if (!contest || !questions.length) {
    return (
      <div className="min-h-screen bg-[#080e19] text-white grid place-items-center p-6">
        <div className="text-center space-y-2">
          <p>{error || 'No quiz is available for this contest.'}</p>
          <Link className="text-brand-blue underline text-sm" to={`/contests/${contestId}`}>
            Back to contest
          </Link>
        </div>
      </div>
    );
  }

  const panel = 'bg-[#0c1422] border border-[#203047] rounded-lg';
  const showFullscreenGate = Boolean(contest.is_proctored) && started && !attempt && !isFullscreen;
  const fiveMinLeft = started && !attempt && quizRemaining <= 300 && quizRemaining > 0;

  return (
    <div className="min-h-screen bg-[#080e19] text-slate-100 px-4 py-6 sm:py-10">
      {started && !attempt && integrityScore !== null && (
        <div
          className={`fixed bottom-4 left-4 z-20 flex items-center gap-1.5 rounded-full border bg-[#0a101c] px-2.5 py-1 text-xs font-semibold shadow-lg ${
            integrityScore < 60
              ? 'border-red-600/70 text-red-400'
              : integrityScore < 85
              ? 'border-amber-500/70 text-amber-300'
              : 'border-green-600/70 text-green-400'
          }`}
          aria-label={`Contest integrity: ${integrityScore} percent`}
        >
          <Shield size={14} />
          <span>{integrityScore}%</span>
          <Camera size={13} className="text-slate-400" />
          <TriangleAlert size={13} className="text-slate-400" />
          <Fingerprint size={13} className="text-slate-400" />
        </div>
      )}

      {proctorWarning && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-lg border border-amber-500/60 bg-[#291f14] px-4 py-2 text-xs font-semibold text-amber-200 shadow-xl"
        >
          <AlertTriangle size={15} className="text-amber-400 shrink-0" />
          <span>{proctorWarning}</span>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#203047] pb-4">
          <div className="flex items-center gap-3">
            {(!started || attempt) && (
              <Link to={`/contests/${contestId}`} aria-label="Back to contest" className="text-slate-400 hover:text-white">
                <ArrowLeft size={18} />
              </Link>
            )}
            <div>
              <h1 className="text-sm font-semibold">{contest.arena_title || contest.title}</h1>
              <p className="text-xs text-slate-400 mt-1">
                Competitive Coding · {contest.requires_quiz ? 'Contest Quiz' : 'Optional Quiz'}
              </p>
            </div>
          </div>
          {started && !attempt && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <ShieldCheck size={14} /> Monitored
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${
                  quizRemaining <= 60
                    ? 'border-red-600/60 bg-red-950/50 text-red-300 animate-pulse'
                    : quizRemaining <= 300
                    ? 'border-amber-500/60 bg-amber-950/40 text-amber-300'
                    : 'border-[#203047] bg-[#0c1422] text-slate-200'
                }`}
              >
                <Clock size={13} />
                {formatQuizTimer(quizRemaining)}
              </span>
            </div>
          )}
        </div>

        {started && !attempt && (
          <div className="mb-3 flex items-start gap-2.5 rounded-lg border border-amber-700/60 bg-[#241a0d] px-4 py-3 text-xs text-amber-200">
            <AlertTriangle size={15} className="text-amber-400 shrink-0 mt-0.5" />
            <Lock size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <span>
              Quiz lockdown active. Browser back, sidebar links, and the logo are disabled until you submit. Every attempt to leave is recorded.
            </span>
          </div>
        )}

        {fiveMinLeft && (
          <div role="alert" className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/50 bg-[#2e161d] px-4 py-2.5 text-xs font-semibold text-red-200">
            <Clock size={14} className="text-red-400 shrink-0" />
            <span>Less than 5 minutes remaining ({formatQuizTimer(quizRemaining)}). Please complete and submit your quiz before time expires.</span>
          </div>
        )}

        {started && !attempt && quizRemaining === 0 && (
          <div role="alert" className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/70 bg-[#3a1620] px-4 py-2.5 text-xs font-semibold text-red-200">
            <AlertTriangle size={14} className="text-red-400 shrink-0" />
            <span>Quiz time has ended. Please submit your answers now to proceed to the coding arena.</span>
          </div>
        )}

        {error && <div role="alert" className="mb-3 rounded-lg border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-200">{error}</div>}

        {attempt ? (
          <div className={`${panel} p-6 space-y-4`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">Quiz completed</h2>
              <span className="rounded-full border border-emerald-600/50 bg-emerald-950/40 px-3 py-1 text-xs font-semibold text-emerald-300">
                Arena Unlocked
              </span>
            </div>
            <p className="text-sm text-slate-300">
              Your score: <strong className="text-white">{attempt.score} / {attempt.total_questions}</strong>
            </p>
            {!contest.requires_quiz && (
              <button
                onClick={() => {
                  setAttempt(null);
                  setAnswers({});
                  setCurrentIdx(0);
                  setStarted(false);
                  setError('');
                }}
                className="w-full rounded-md border border-[#26384d] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Retake Quiz
              </button>
            )}
            <button
              onClick={async () => {
                await requestArenaFullscreen();
                navigate(`/contests/${contestId}/arena/A`);
              }}
              className="w-full rounded-md bg-[#20a9e8] px-4 py-2.5 text-sm font-semibold text-[#07101c] hover:bg-sky-400"
            >
              Enter Arena →
            </button>
          </div>
        ) : !started ? (
          <div className={`${panel} p-5 space-y-5`}>
            <h2 className="text-lg font-semibold">Competitive Coding Quiz</h2>
            <span className="inline-block rounded-full border border-[#26384d] px-2 py-1 text-xs font-semibold">
              {questions.length} Questions · 20 Minutes
            </span>
            <p className="border-t border-[#203047] pt-4 text-sm text-slate-400">
              {contest.requires_quiz
                ? 'Complete this proctored quiz first to unlock the coding arena. Fullscreen mode is required while taking the quiz.'
                : 'This quiz is optional. You can enter the coding arena at any time.'}
            </p>
            <button
              onClick={startQuiz}
              className="w-full rounded-md bg-[#20a9e8] px-4 py-2.5 text-sm font-semibold text-[#07101c] hover:bg-sky-400"
            >
              Start Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className={`${panel} p-4`}>
              <div className="flex justify-between text-xs font-semibold">
                <span>Question {currentIdx + 1} of {questions.length}</span>
                <span className="text-slate-400">{answeredCount} answered</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-700">
                <div className="h-full rounded-full bg-[#20a9e8]" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 size={13} /> All answers saved — submitted when you finish the quiz.
              </p>
            </div>
            <div className={`${panel} p-5 sm:p-7`}>
              <span className="rounded-full border border-[#26384d] px-2 py-0.5 text-[11px] font-semibold">1 point</span>
              <h2 className="mt-4 text-base sm:text-lg font-semibold leading-7">{question.question_text}</h2>
              {question.code_snippet && (
                <pre className="mt-3 max-w-full overflow-auto rounded border border-[#203047] bg-[#080d17] p-3 font-mono text-xs leading-relaxed text-[#e3ebf6]">
                  <code>{question.code_snippet}</code>
                </pre>
              )}
              <div role="radiogroup" aria-label="Answer options" className="mt-6 space-y-3">
                {question.options.map((option, index) => {
                  const selected = answers[question.question_number] === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setAnswers((a) => ({ ...a, [question.question_number]: index }));
                        setError('');
                      }}
                      className={`flex w-full items-start gap-3 rounded-md border p-4 text-left text-sm sm:text-base leading-6 font-medium ${
                        selected ? 'border-sky-500 bg-sky-950/40' : 'border-[#203047] hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected ? 'border-sky-400 bg-sky-400 text-white' : 'border-slate-400'
                        }`}
                      >
                        {selected && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex justify-between gap-3">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => i - 1)}
                  className="rounded-md border border-[#26384d] px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  ‹ &nbsp; Previous
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="rounded-md bg-[#20a9e8] px-4 py-2 text-xs font-semibold text-[#07101c]"
                  >
                    Next &nbsp; ›
                  </button>
                ) : (
                  <button
                    disabled={submitting}
                    onClick={submitQuiz}
                    className="inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <CheckCircle2 size={14} />
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                )}
              </div>
            </div>
            <div className={`${panel} grid grid-cols-5 sm:grid-cols-10 gap-2 p-4`} aria-label="Question navigator">
              {questions.map((q, i) => (
                <button
                  key={q.question_number}
                  onClick={() => setCurrentIdx(i)}
                  aria-label={`Question ${i + 1}`}
                  aria-current={i === currentIdx ? 'step' : undefined}
                  className={`h-12 w-full rounded-md text-sm font-semibold ${
                    i === currentIdx
                      ? 'bg-[#20a9e8] text-[#07101c]'
                      : answers[q.question_number] != null
                      ? 'bg-green-900 text-green-200'
                      : 'bg-[#192536] text-white hover:bg-slate-700'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Screen sharing bottom warning bar when fullscreen is active */}
      <ScreenShareWarningBar
        active={started && !attempt && isFullscreen}
        onStopSharing={() => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          }
          showWarningToast('Fullscreen exited — return to fullscreen to continue.');
        }}
      />

      {/* Render-style Fullscreen Required Overlay */}
      {showFullscreenGate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#26364b] bg-[#0c1422] p-6 text-center shadow-2xl space-y-4">
            <h2 className="text-xl font-bold text-white">Fullscreen required</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              This quiz is proctored. Return to fullscreen to continue — exits are recorded.
            </p>
            <button
              type="button"
              onClick={enterFullscreen}
              className="w-full rounded-lg bg-[#20a9e8] hover:bg-sky-400 px-4 py-2.5 text-sm font-semibold text-[#07101c] transition-colors"
            >
              Return to fullscreen
            </button>
          </div>
        </div>
      )}

      {/* 5-Minute Quiz Warning Modal */}
      {fiveMinModalOpen && !attempt && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/60 bg-[#0c1422] p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <h2 className="text-lg font-bold text-white">5 Minutes Left!</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Only {formatQuizTimer(quizRemaining)} remaining for the quiz. Review your answers and submit before time runs out.
            </p>
            <button
              type="button"
              onClick={() => setFiveMinModalOpen(false)}
              className="w-full rounded-lg bg-[#20a9e8] hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-[#07101c]"
            >
              Continue Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
