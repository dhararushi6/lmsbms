import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  FileText,
  GraduationCap,
  Home,
  Star,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [course, setCourse] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  const loadCourse = async () => {
    try {
      const data = await apiFetch(`/api/courses/${courseId}`);
      setCourse(data.course);
      setItems(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadCourse();
  }, [courseId]);

  const switchTab = (tabKey) => {
    setActiveTab(tabKey);
    setMoreOpen(false);
    setSearchParams(tabKey === 'overview' ? {} : { tab: tabKey });
  };

  const handleToggleItem = async (itemId) => {
    await apiFetch(`/api/courses/${courseId}/items/${itemId}/toggle`, { method: 'POST' });
    await loadCourse();
  };

  const handleEnroll = async () => {
    await apiFetch(`/api/courses/${courseId}/enroll`, { method: 'POST' });
    await loadCourse();
  };

  return (
    <AppLayout>
      {loading ? (
        <div className="h-80 rounded-card bg-surface animate-pulse" />
      ) : error || !course ? (
        <div className="p-6 rounded-card bg-red-500/10 border border-red-500/30 text-sm text-red-400">
          {error || 'Course not found.'}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Course Workspace Top Bar + Tabs (matches Screenshot 5) */}
          <div className="border-b border-border-subtle">
            <div className="flex items-center gap-3 pb-4">
              <button
                type="button"
                onClick={() => navigate('/courses')}
                className="p-1.5 rounded-btn text-text-secondary hover:text-white hover:bg-elevated"
                aria-label="Back to courses"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-white leading-tight">{course.title}</h1>
                <p className="text-xs text-text-secondary">Student course workspace</p>
              </div>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto -mb-px">
              {[
                { key: 'overview', label: 'Overview', icon: Home },
                { key: 'content', label: 'Content', icon: BookOpen },
                { key: 'assignments', label: 'Assignments', icon: FileText },
                { key: 'contests', label: course.title, icon: Trophy },
                { key: 'grades', label: 'My Grades', icon: GraduationCap },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      if (t.key === 'contests') {
                        navigate('/contests/cie-3-a-to-k');
                      } else {
                        switchTab(t.key);
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'border-brand-blue text-brand-blue bg-brand-blue/5'
                        : 'border-transparent text-text-secondary hover:text-white'
                    }`}
                  >
                    <Icon size={15} />
                    <span>{t.label}</span>
                  </button>
                );
              })}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((m) => !m)}
                  className="inline-flex items-center gap-1 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-text-secondary hover:text-white whitespace-nowrap"
                >
                  <span>More</span>
                  <ChevronDown size={14} />
                </button>
                {moreOpen && (
                  <div className="absolute left-0 mt-1 w-44 rounded-card bg-surface border border-border-subtle shadow-auth-card p-1.5 z-30">
                    <Link
                      to="/contests"
                      className="block px-3 py-2 rounded-btn text-xs text-text-secondary hover:text-white hover:bg-elevated"
                    >
                      Course Contests
                    </Link>
                    <button
                      type="button"
                      onClick={() => switchTab('overview')}
                      className="w-full text-left px-3 py-2 rounded-btn text-xs text-text-secondary hover:text-white hover:bg-elevated"
                    >
                      Syllabus Overview
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-8">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-white"
              >
                <ArrowLeft size={14} />
                <span>Back to courses</span>
              </Link>

              {/* Hero Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-block px-3 py-1 rounded-chip bg-surface border border-border-subtle text-xs font-medium text-text-secondary">
                    {course.category}
                  </span>

                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {course.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen size={14} />
                      {course.lesson_count} lessons
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} />
                      {course.duration_minutes}m
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={14} />
                      {course.enrolled_count} enrolled
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-accent-gold font-semibold">
                      <Star size={14} className="fill-accent-gold" />
                      {course.xp_reward} XP
                    </span>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-xs font-bold flex items-center justify-center">
                      {course.instructor_initials}
                    </div>
                    <div>
                      <div className="text-[11px] text-text-muted">Instructor</div>
                      <div className="text-sm font-semibold text-white">{course.instructor_name}</div>
                    </div>
                  </div>

                  {!course.enrollment_status && (
                    <button
                      type="button"
                      onClick={handleEnroll}
                      className="mt-2 px-5 py-2.5 rounded-btn bg-brand-blue hover:bg-brand-blue-hover text-slate-950 font-semibold text-sm"
                    >
                      Enroll in Course
                    </button>
                  )}
                </div>

                <div className="lg:col-span-6">
                  <div className="h-60 sm:h-72 rounded-feature bg-thumb border border-border-subtle flex items-center justify-center">
                    <BookOpen size={56} strokeWidth={1.6} className="text-brand-blue/60" />
                  </div>
                </div>
              </div>

              {/* About + XP Summary Card */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
                <div className="lg:col-span-8 space-y-2">
                  <h3 className="text-lg font-bold text-white">About this course</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{course.description}</p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-card bg-[#1B1610] border border-accent-gold/25 p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent-gold/20 text-accent-gold flex items-center justify-center">
                        <Zap size={18} />
                      </div>
                      <div>
                        <div className="text-xs text-text-secondary">XP Earned</div>
                        <div className="text-xl font-bold text-accent-gold">{course.xp_earned ?? 0}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-text-muted">Course Total</div>
                      <div className="text-sm font-bold text-white">{course.xp_reward} XP</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'content' || activeTab === 'assignments') && (
            <div className="rounded-card bg-surface border border-border-subtle p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <h2 className="text-base font-semibold text-white">
                  {activeTab === 'assignments' ? 'Course Assignments' : 'Course Modules & Lessons'}
                </h2>
                <span className="text-xs text-text-secondary">
                  Progress: <strong className="text-white">{course.progress_pct ?? 0}%</strong>
                </span>
              </div>

              {items
                .filter((it) => (activeTab === 'assignments' ? it.item_type === 'assignment' : true))
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-3.5 rounded-btn bg-canvas/70 border border-border-subtle"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item.id)}
                        className="text-text-secondary hover:text-accent-green transition-colors shrink-0"
                        title="Toggle completion"
                      >
                        {item.is_completed ? (
                          <CheckCircle2 size={20} className="text-accent-green" />
                        ) : (
                          <Circle size={20} />
                        )}
                      </button>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">{item.title}</div>
                        <div className="text-xs text-text-muted capitalize">
                          {item.item_type} · {item.duration_minutes}m · {item.points} XP
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleItem(item.id)}
                      className={`px-3 py-1.5 rounded-btn text-xs font-semibold ${
                        item.is_completed
                          ? 'bg-accent-green/15 text-accent-green border border-accent-green/30'
                          : 'bg-elevated text-white hover:bg-brand-blue hover:text-slate-950'
                      }`}
                    >
                      {item.is_completed ? 'Completed' : 'Mark Done'}
                    </button>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'grades' && (
            <div className="rounded-card bg-surface border border-border-subtle p-6">
              <h2 className="text-base font-semibold text-white mb-4">My Grades</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-xs text-text-muted">
                      <th className="py-2.5 pr-4">Item</th>
                      <th className="py-2.5 pr-4">Type</th>
                      <th className="py-2.5 pr-4">Points</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/60">
                    {items.map((it) => (
                      <tr key={it.id}>
                        <td className="py-3 pr-4 text-white font-medium">{it.title}</td>
                        <td className="py-3 pr-4 text-text-secondary capitalize">{it.item_type}</td>
                        <td className="py-3 pr-4 text-accent-gold font-semibold">
                          {it.is_completed ? it.points : 0} / {it.points}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              it.is_completed
                                ? 'bg-accent-green/15 text-accent-green'
                                : 'bg-elevated text-text-secondary'
                            }`}
                          >
                            {it.is_completed ? 'Graded' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}

