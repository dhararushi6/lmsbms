import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Play,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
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

  return (
    <AppLayout>
      {loading ? (
        <div className="h-96 rounded-card bg-surface animate-pulse" />
      ) : !contest || questions.length === 0 ? (
        <div className="p-6 rounded-card bg-surface border border-border-subtle text-sm text-text-secondary">
          {error || 'No pre-contest MCQ quiz configured for this contest.'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <Link
                to={`/contests/${contestId}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-white mb-2"
              >
                <ArrowLeft size={14} />
                Back to {contest.title}
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Pre-CIE 3 Hard MCQ Qualifier
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold">
                  <Flame size={12} />
                  Hard · {questions.length} MCQs
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                Topics: Arrays & Hashing (Two Sum), Stacks & Parsing, Greedy & Stock DP, Math & Overflow Traps.
                Complete all {questions.length} questions to unlock the CIE 3 Arena.
              </p>
            </div>

            {attempt && (
              <button
                type="button"
                onClick={() => navigate(`/contests/${contestId}/arena/A`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 font-semibold text-sm shrink-0"
              >
                <Play size={15} />
                <span>Enter CIE 3 Arena</span>
              </button>
            )}
          </div>

          {/* Completion Summary Banner */}
          {attempt && (
            <div className="rounded-card bg-[#0A2218] border border-[#166534] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={22} className="text-accent-green shrink-0 mt-0.5" />
                <div>
                  <div className="text-base font-bold text-white">
                    Qualifier Completed — Score: {attempt.score} / {attempt.total_questions}
                  </div>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Your CIE 3 Arena is now unlocked (+50 XP awarded). Review explanations below or launch the Arena.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/contests/${contestId}/arena/A`)}
                className="px-4 py-2 rounded-btn bg-accent-green hover:brightness-110 text-slate-950 font-bold text-xs sm:text-sm shrink-0"
              >
                Enter Arena →
              </button>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-card bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-red-400 flex items-center gap-2">
              <ShieldAlert size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!attempt ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Main Question Card */}
              <div className="lg:col-span-8 rounded-card bg-surface border border-border-subtle p-6 space-y-5 shadow-dark-card">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-blue">
                      Question {currentQuestion.question_number} of {questions.length}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-chip bg-elevated border border-border-subtle text-[11px] font-medium text-text-secondary">
                      {currentQuestion.topic}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[11px] font-semibold">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {currentQuestion.question_text}
                </h2>

                {currentQuestion.code_snippet && (
                  <pre className="p-4 rounded-btn bg-editor-bg border border-border-subtle font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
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
                        className={`w-full text-left p-4 rounded-btn border transition-colors flex items-start gap-3 ${
                          selected
                            ? 'bg-brand-blue/15 border-brand-blue text-white'
                            : 'bg-canvas/70 border-border-subtle hover:border-border-hover text-text-primary'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-chip text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? 'bg-brand-blue text-slate-950'
                              : 'bg-elevated text-text-secondary'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn border border-border-subtle text-xs font-semibold text-text-secondary hover:text-white disabled:opacity-40"
                  >
                    <ArrowLeft size={14} />
                    Previous
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-elevated hover:bg-border-hover text-xs font-semibold text-white"
                    >
                      Next
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs sm:text-sm font-bold disabled:opacity-60"
                    >
                      <ClipboardCheck size={15} />
                      <span>{submitting ? 'Grading...' : `Submit Quiz (${answeredCount}/${questions.length})`}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Sidebar: Question Navigator */}
              <div className="lg:col-span-4 rounded-card bg-surface border border-border-subtle p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Question Navigator</h3>
                  <span className="text-xs font-semibold text-brand-blue">
                    {answeredCount}/{questions.length} answered
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-elevated overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-blue transition-all"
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
                            ? 'ring-2 ring-white bg-brand-blue text-slate-950'
                            : isAnswered
                            ? 'bg-brand-blue/25 text-brand-blue border border-brand-blue/40'
                            : 'bg-canvas border border-border-subtle text-text-secondary hover:text-white'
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
                  className="w-full py-2.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs sm:text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : `Submit Quiz (${answeredCount}/${questions.length})`}
                </button>
              </div>
            </div>
          ) : (
            /* Post-submission Detailed Review of all 20 Hard MCQs */
            <div className="space-y-4">
              {review?.map((item) => (
                <div
                  key={item.question_number}
                  className="rounded-card bg-surface border border-border-subtle p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-text-secondary">
                        Q{item.question_number}
                      </span>
                      <span className="px-2 py-0.5 rounded-chip bg-elevated text-[11px] text-text-secondary">
                        {item.topic}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[11px] font-semibold">
                        {item.difficulty}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        item.is_correct ? 'text-accent-green' : 'text-red-400'
                      }`}
                    >
                      {item.is_correct ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      {item.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-white">{item.question_text}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {item.options.map((opt, idx) => {
                      const isCorrectOpt = idx === item.correct_index;
                      const isSelectedOpt = idx === item.selected_index;
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-btn border ${
                            isCorrectOpt
                              ? 'bg-accent-green/10 border-accent-green/40 text-accent-green'
                              : isSelectedOpt
                              ? 'bg-red-500/10 border-red-500/40 text-red-300'
                              : 'bg-canvas/50 border-border-subtle text-text-secondary'
                          }`}
                        >
                          <strong className="mr-1.5">{String.fromCharCode(65 + idx)}.</strong>
                          {opt}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-3 rounded-btn bg-canvas border border-border-subtle text-xs text-text-secondary">
                    <strong className="text-white">Explanation:</strong> {item.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
