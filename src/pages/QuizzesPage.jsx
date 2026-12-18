import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Play, ShieldCheck } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';
import { requestArenaFullscreen } from '../utils/fullscreen';

export default function QuizzesPage() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/api/quizzes')
      .then((res) => {
        if (active) setQuizzes(res.quizzes || []);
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

  const openQuiz = async (contestId) => {
    await requestArenaFullscreen();
    navigate(`/contests/${contestId}/quiz`);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-page-title text-white">Quizzes</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Complete proctored concept quizzes to unlock contest coding arenas
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="h-48 rounded-card bg-surface border border-border-subtle animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 rounded-card bg-red-500/10 border border-red-500/30 text-sm text-red-400">
            {error}
          </div>
        ) : quizzes.length === 0 ? (
          <div className="rounded-card bg-surface border border-border-subtle p-12 text-center">
            <ClipboardList size={32} className="mx-auto text-text-muted mb-3" />
            <div className="text-sm font-semibold text-white">No quizzes available</div>
            <p className="text-xs text-text-secondary mt-1">Check back when new contest qualifiers are scheduled.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {quizzes.map((q) => {
              const completed = Boolean(q.attempt);
              return (
                <div
                  key={q.id}
                  className="rounded-card bg-surface border border-border-subtle hover:border-border-hover p-5 flex flex-col justify-between gap-4 shadow-dark-card transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-btn bg-brand-blue/15 text-brand-blue flex items-center justify-center shrink-0">
                          <ClipboardList size={18} />
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-base font-bold text-white truncate">{q.title}</h2>
                          <p className="text-xs text-text-secondary mt-0.5">{q.category} · Contest Quiz</p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          completed
                            ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                            : 'bg-brand-blue/15 text-brand-blue border border-brand-blue/30'
                        }`}
                      >
                        {completed ? `Completed · ${q.attempt.score}/${q.attempt.total_questions}` : 'Ready'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <ClipboardList size={13} className="text-text-muted" />
                        {q.question_count} Questions
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-text-muted" />
                        20 min limit
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck size={13} className="text-accent-green" />
                        Proctored
                      </span>
                    </div>

                    {q.topics?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {q.topics.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-chip bg-canvas border border-border-subtle text-[11px] text-text-secondary"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => openQuiz(q.id)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 text-xs font-semibold transition-colors"
                    >
                      {completed ? <CheckCircle2 size={14} /> : <Play size={14} />}
                      <span>{completed ? 'View Quiz Result / Enter Arena' : 'Start Quiz'}</span>
                    </button>
                    <Link
                      to={`/contests/${q.id}`}
                      className="px-3.5 py-2 rounded-btn bg-canvas border border-border-subtle hover:border-border-hover text-xs font-semibold text-white transition-colors"
                    >
                      Contest
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
