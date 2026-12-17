import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, GraduationCap, Play, Search, Star, Users } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'my' ? 'my' : 'all';

  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    const paramTab = searchParams.get('tab') === 'my' ? 'my' : 'all';
    setTab(paramTab);
  }, [searchParams]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(
        `/api/courses?filter=${tab}&q=${encodeURIComponent(query)}&sort=${sort}`
      );
      setCourses(data.courses);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadCourses, 150);
    return () => clearTimeout(t);
  }, [tab, query, sort]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setSearchParams(nextTab === 'my' ? { tab: 'my' } : {});
  };

  const handleEnroll = async (e, courseId) => {
    e.preventDefault();
    e.stopPropagation();
    setEnrollingId(courseId);
    try {
      await apiFetch(`/api/courses/${courseId}/enroll`, { method: 'POST' });
      await loadCourses();
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-page-title text-white">Courses</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Browse and enroll in courses to start learning
          </p>
        </div>

        {/* Segmented Tab Switcher (matches Screenshot 4) */}
        <div className="inline-flex items-center p-1 rounded-btn bg-surface border border-border-subtle">
          <button
            type="button"
            onClick={() => handleTabChange('all')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-chip text-xs font-semibold transition-colors ${
              tab === 'all' ? 'bg-elevated text-white shadow-sm' : 'text-text-secondary hover:text-white'
            }`}
          >
            <BookOpen size={14} />
            <span>All Courses</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('my')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-chip text-xs font-semibold transition-colors ${
              tab === 'my' ? 'bg-elevated text-white shadow-sm' : 'text-text-secondary hover:text-white'
            }`}
          >
            <GraduationCap size={14} />
            <span>My Courses</span>
          </button>
        </div>

        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 rounded-btn bg-surface border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3.5 py-2 rounded-btn bg-surface border border-border-subtle text-sm text-white focus:outline-none focus:border-brand-blue"
          >
            <option value="newest">Newest First</option>
            <option value="xp">Highest XP</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-card bg-surface border border-border-subtle animate-pulse" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-card bg-surface border border-border-subtle p-12 text-center">
            <BookOpen size={32} className="mx-auto text-text-muted mb-3" />
            <div className="text-sm font-semibold text-white">No courses found</div>
            <p className="text-xs text-text-secondary mt-1">
              Try adjusting your search or switch tabs to browse all available courses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {courses.map((course) => {
              const isCompleted = course.enrollment_status === 'completed';
              const isEnrolled = Boolean(course.enrollment_status);

              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="group rounded-card bg-surface border border-border-subtle hover:border-border-hover overflow-hidden flex flex-col shadow-dark-card transition-colors"
                >
                  {/* Thumbnail Area */}
                  <div className="relative h-40 bg-thumb flex items-center justify-center">
                    <BookOpen
                      size={44}
                      strokeWidth={1.6}
                      className="text-brand-blue/50 group-hover:scale-105 transition-transform"
                    />

                    {/* Top-left Status Badge */}
                    <div className="absolute top-3 left-3">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-green text-slate-950 text-xs font-bold">
                          <CheckCircle2 size={12} />
                          Completed
                        </span>
                      ) : isEnrolled ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-canvas/85 border border-white/10 text-white text-xs font-medium">
                          <Play size={11} />
                          In Progress
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={enrollingId === course.id}
                          onClick={(e) => handleEnroll(e, course.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-blue text-slate-950 text-xs font-bold hover:bg-brand-blue-hover"
                        >
                          {enrollingId === course.id ? 'Enrolling...' : '+ Enroll'}
                        </button>
                      )}
                    </div>

                    {/* Top-right XP Pill */}
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-gold-bright text-slate-950 text-xs font-bold">
                        <Star size={11} className="fill-slate-950" />
                        {course.xp_reward} XP
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="self-start px-2.5 py-1 rounded-chip bg-elevated border border-border-subtle text-[11px] font-medium text-text-secondary">
                      {course.category}
                    </span>

                    <h2 className="mt-3 text-base font-bold text-white leading-snug group-hover:text-brand-blue transition-colors">
                      {course.title}
                    </h2>

                    <p className="mt-1.5 text-xs text-text-secondary line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    {isEnrolled && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-text-secondary">Progress</span>
                          <span className="font-semibold text-white">{course.progress_pct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-elevated overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-blue transition-all duration-300"
                            style={{ width: `${course.progress_pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Footer Meta */}
                    <div className="mt-auto pt-4 flex items-center justify-between text-xs text-text-secondary">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                          {course.instructor_initials}
                        </span>
                        <span className="truncate">{course.instructor_name}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen size={13} />
                          {course.lesson_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={13} />
                          {course.enrolled_count}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

