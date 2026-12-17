import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Play,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function PreContestQuizPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [contest, setContest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempt, setAttempt] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/api/contests/${contestId}/quiz`)
      .then((res) => {
        if (!active) return;
        setContest(res.contest);
        setQuestions(res.questions || []);
        setAttempt(res.attempt);
        if (res.attempt && res.questions?.length) {
          const initialAnswers = {};
          const rev = res.questions.map((q) => {
            initialAnswers[String(q.question_number)] = q.selected_index;
            return {
              ...q,
              is_correct: q.selected_index === q.correct_index,
            };
          });
          setAnswers(initialAnswers);
          setReview(rev);
        }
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

  const currentQuestion = questions[currentIdx] || null;
  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] !== undefined && answers[k] !== null
  ).length;

  const handleSelectOption = (qNum, optionIndex) => {
    if (attempt) return;
    setError('');
    setAnswers((prev) => ({ ...prev, [String(qNum)]: optionIndex }));
  };

  const handleSubmitQuiz = async () => {
    setError('');
    if (answeredCount < questions.length) {
      const firstMissingIdx = questions.findIndex(
        (q) => answers[String(q.question_number)] === undefined || answers[String(q.question_number)] === null
      );
      if (firstMissingIdx >= 0) setCurrentIdx(firstMissingIdx);
      setError(`Please answer all ${questions.length} questions before submitting (${questions.length - answeredCount} remaining).`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/contests/${contestId}/quiz/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setAttempt(res.attempt);
      setReview(res.review);
      refreshUser();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex items-center justify-center text-sm font-medium">
        Loading Pre-CIE 3 Hard MCQ Quiz...
      </div>
    );
  }

  if (!contest || questions.length === 0) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center p-6 gap-3">
        <p className="text-sm text-red-600">{error || 'No pre-contest MCQ quiz configured for this contest.'}</p>
        <Link to={`/contests/${contestId}`} className="text-sm text-blue-600 underline">
          Back to Contest
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-arena-bg text-slate-900">
      {/* Light Top Bar matching Code Arena page */}
      <header className="h-arenaheader sticky top-0 z-20 bg-arena-bg border-b border-arena-border px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/contests/${contestId}`)}
            className="p-1.5 rounded-btn text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0"
            title="Back to contest details"
          >
            <ArrowLeft size={16} />
          </button>
          <span className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
            {contest.arena_title || contest.title} — Pre-CIE 3 MCQ Qualifier
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold shrink-0">
            <Flame size={11} />
            Hard · {questions.length} MCQs
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3 py-1 rounded-btn bg-[#D1FAE5] border border-emerald-300 text-[#15803D] font-mono text-xs font-bold">
            {answeredCount}/{questions.length} answered
          </div>

          {attempt ? (
            <button
              type="button"
              onClick={() => navigate(`/contests/${contestId}/arena/A`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-btn bg-brand-submit hover:bg-blue-800 text-xs font-semibold text-white"
            >
              <Play size={12} />
              <span>Enter Arena</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-btn bg-brand-submit hover:bg-blue-800 text-xs font-semibold text-white disabled:opacity-50"
            >
              <ClipboardCheck size={13} />
              <span>{submitting ? 'Grading...' : 'Submit Quiz'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Amber Info Banner matching Code Arena page */}
      <div className="shrink-0 bg-warn-bg border-b border-warn-border text-warn-text px-4 py-1.5 text-xs flex items-center gap-2">
        <AlertTriangle size={14} className="shrink-0" />
        <span>
          Complete all {questions.length} Hard MCQs (Arrays & Hashing, Stacks & Parsing, Greedy & Stock DP, Math & Overflow Traps) to unlock the CIE 3 Coding Arena.
        </span>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Completion Summary Banner */}
        {attempt && (
          <div className="rounded-btn bg-emerald-50 border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 size={22} className="text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-base font-bold text-emerald-950">
                  Qualifier Completed — Score: {attempt.score} / {attempt.total_questions}
                </div>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Your CIE 3 Arena is now unlocked (+50 XP awarded). Review explanations below or enter the Arena.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/contests/${contestId}/arena/A`)}
              className="px-4 py-2 rounded-btn bg-brand-submit hover:bg-blue-800 text-white font-semibold text-xs sm:text-sm shrink-0"
            >
              Enter CIE 3 Arena →
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-btn bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-center gap-2">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!attempt ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left/Main Question Card (Light Code-Page Workspace Style) */}
            <div className="lg:col-span-8 rounded-card bg-white border border-arena-border shadow-arena-panel overflow-hidden">
              <div className="h-10 bg-arena-subtle border-b border-arena-border px-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-chip bg-white border border-arena-border text-xs font-semibold text-slate-900">
                    Question {currentQuestion.question_number} of {questions.length}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-chip bg-slate-100 text-[11px] font-medium text-slate-700">
                    {currentQuestion.topic}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold">
                  {currentQuestion.difficulty}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  {currentQuestion.question_text}
                </h2>

                {currentQuestion.code_snippet && (
                  <pre className="p-4 rounded-btn bg-editor-bg text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                    {currentQuestion.code_snippet}
                  </pre>
                )}

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = answers[String(currentQuestion.question_number)] === idx;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.question_number, idx)}
                        className={`w-full text-left p-3.5 rounded-btn border transition-colors flex items-start gap-3 ${
                          selected
                            ? 'bg-blue-50 border-brand-submit text-slate-950'
                            : 'bg-arena-subtle border-arena-border hover:border-slate-400 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-chip text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? 'bg-brand-submit text-white'
                              : 'bg-white border border-arena-border text-slate-700'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-arena-border flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn border border-arena-border bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
                  >
                    <ArrowLeft size={14} />
                    Previous
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
                    >
                      Next
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-btn bg-brand-submit hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold disabled:opacity-60"
                    >
                      <ClipboardCheck size={15} />
                      <span>{submitting ? 'Grading...' : `Submit Quiz (${answeredCount}/${questions.length})`}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Question Navigator */}
            <div className="lg:col-span-4 rounded-card bg-white border border-arena-border shadow-arena-panel overflow-hidden">
              <div className="h-10 bg-arena-subtle border-b border-arena-border px-4 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">Question Navigator</h3>
                <span className="text-xs font-bold text-brand-submit">
                  {answeredCount}/{questions.length}
                </span>
              </div>

              <div className="p-4 space-y-4">
                <div className="w-full h-2 rounded-full bg-arena-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-submit transition-all"
                    style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }}
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const isAnswered =
                      answers[String(q.question_number)] !== undefined &&
                      answers[String(q.question_number)] !== null;
                    const isActive = idx === currentIdx;
                    return (
                      <button
                        key={q.question_number}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-9 rounded-btn text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-slate-900 text-white ring-2 ring-blue-500 ring-offset-1'
                            : isAnswered
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-arena-subtle border border-arena-border text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {q.question_number}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitQuiz}
                  className="w-full py-2.5 rounded-btn bg-brand-submit hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : `Submit Quiz (${answeredCount}/${questions.length})`}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Post-submission Detailed Review in matching light Code-Page theme */
          <div className="space-y-4">
            {review?.map((item) => (
              <div
                key={item.question_number}
                className="rounded-card bg-white border border-arena-border p-5 space-y-3 shadow-arena-panel"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Q{item.question_number}</span>
                    <span className="px-2 py-0.5 rounded-chip bg-slate-100 text-[11px] font-medium text-slate-700">
                      {item.topic}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold">
                      {item.difficulty}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      item.is_correct ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {item.is_correct ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {item.is_correct ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900">{item.question_text}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {item.options.map((opt, idx) => {
                    const isCorrectOpt = idx === item.correct_index;
                    const isSelectedOpt = idx === item.selected_index;
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-btn border ${
                          isCorrectOpt
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                            : isSelectedOpt
                            ? 'bg-red-50 border-red-300 text-red-800'
                            : 'bg-arena-subtle border-arena-border text-slate-700'
                        }`}
                      >
                        <strong className="mr-1.5">{String.fromCharCode(65 + idx)}.</strong>
                        {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 rounded-btn bg-arena-muted border border-arena-border text-xs text-slate-700">
                  <strong className="text-slate-900">Explanation:</strong> {item.explanation}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
