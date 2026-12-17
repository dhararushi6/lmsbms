import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Code,
  Lock,
  Search,
  Shield,
  SlidersHorizontal,
  Trophy,
  Users,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch } from '../api/client';

function formatDuration(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function ContestsPage() {
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [access, setAccess] = useState('all');
  const [mine, setMine] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [contests, setContests] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      tab,
      q: query,
      status,
      type,
      access,
      mine,
      sort,
      page: String(page),
      limit: '6',
    });

    const t = setTimeout(() => {
      apiFetch(`/api/contests?${params.toString()}`)
        .then((res) => {
          if (!active) return;
          setContests(res.contests);
          setTotal(res.total);
          setTotalPages(res.totalPages);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 120);

    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [tab, query, status, type, access, mine, sort, page]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-page-title text-white">Contests</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Compete in coding contests in real-time with leaderboards
          </p>
        </div>

        {/* Status Tabs (matches Screenshot 6) */}
        <div className="inline-flex items-center p-1 rounded-btn bg-surface border border-border-subtle">
          {[
            { key: 'all', label: 'All' },
            { key: 'live', label: 'Live now' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'past', label: 'Past' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-chip text-xs font-semibold transition-colors ${
                tab === t.key
                  ? 'bg-brand-blue text-slate-950'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search + Results Count + Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search contests..."
              className="w-full pl-10 pr-4 py-2 rounded-btn bg-surface border border-border-subtle text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-blue"
            />
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-xs text-text-secondary">{total} results</span>
            <select
              value={sort}
              onChange={handleFilterChange(setSort)}
              className="px-3.5 py-2 rounded-btn bg-surface border border-border-subtle text-sm text-white focus:outline-none focus:border-brand-blue"
            >
              <option value="newest">Sort by: Newest</option>
              <option value="participants">Sort by: Participants</option>
            </select>
          </div>
        </div>

        {/* Dropdown Filter Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="p-2 rounded-btn text-text-muted">
            <SlidersHorizontal size={15} />
          </span>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="px-3 py-1.5 rounded-btn bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-brand-blue"
          >
            <option value="all">Status: All</option>
            <option value="live">Live Now</option>
            <option value="ended">Ended</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={type}
            onChange={handleFilterChange(setType)}
            className="px-3 py-1.5 rounded-btn bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-brand-blue"
          >
            <option value="all">Type: All</option>
            <option value="icpc">ICPC</option>
          </select>

          <select
            value={access}
            onChange={handleFilterChange(setAccess)}
            className="px-3 py-1.5 rounded-btn bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-brand-blue"
          >
            <option value="all">Access: All</option>
            <option value="course">Course</option>
          </select>

          <select
            value={mine}
            onChange={handleFilterChange(setMine)}
            className="px-3 py-1.5 rounded-btn bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-brand-blue"
          >
            <option value="all">My Contests: All</option>
            <option value="registered">Registered</option>
          </select>
        </div>

        {/* Contest Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-card bg-surface border border-border-subtle animate-pulse" />
            ))}
          </div>
        ) : contests.length === 0 ? (
          <div className="rounded-card bg-surface border border-border-subtle p-12 text-center">
            <Trophy size={32} className="mx-auto text-text-muted mb-3" />
            <div className="text-sm font-semibold text-white">No contests match these filters</div>
            <p className="text-xs text-text-secondary mt-1">Clear filters or search terms to view all contests.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {contests.map((contest) => (
              <div
                key={contest.id}
                className="rounded-card bg-surface border border-border-subtle hover:border-border-hover p-5 flex flex-col justify-between shadow-dark-card transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-white leading-snug line-clamp-1">
                      {contest.title}
                    </h2>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        contest.status === 'live'
                          ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                          : 'bg-elevated text-text-secondary border border-border-subtle'
                      }`}
                    >
                      {contest.status === 'live'
                        ? 'Live Now'
                        : contest.status === 'archived'
                        ? 'Archived'
                        : 'Ended'}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-text-muted">
                    Competitive · {contest.category}
                  </p>
                  <p className="mt-2.5 text-xs text-text-secondary line-clamp-1">{contest.subtitle}</p>

                  {/* Metrics */}
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={13} className="text-text-muted" />
                      {contest.participant_count}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Trophy size={13} className="text-text-muted" />
                      {contest.problem_count} problems
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={13} className="text-text-muted" />
                      {formatDuration(contest.duration_seconds)}
                    </span>
                  </div>

                  {/* Feature Chips */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-chip bg-canvas border border-border-subtle text-[11px] text-text-secondary">
                      <Lock size={11} />
                      {contest.access_type}
                    </span>
                    {Boolean(contest.has_code_tag) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-chip bg-canvas border border-border-subtle text-[11px] text-text-secondary">
                        <Code size={11} />
                        Code
                      </span>
                    )}
                    {Boolean(contest.is_proctored) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-chip bg-canvas border border-border-subtle text-[11px] text-text-secondary">
                        <Shield size={11} />
                        Proctored
                      </span>
                    )}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-chip bg-canvas border border-border-subtle text-[11px] text-text-secondary">
                      {contest.scoring_type}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-xs text-text-muted">
                    <Calendar size={13} />
                    <span>{contest.display_date}</span>
                  </div>
                </div>

                <Link
                  to={`/contests/${contest.id}`}
                  className="mt-5 w-full py-2 rounded-btn bg-canvas border border-border-subtle hover:border-brand-blue hover:text-brand-blue text-center text-xs font-semibold text-white transition-colors"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Bottom-right Pagination (matches Screenshot 6) */}
        <div className="flex justify-end items-center gap-1.5 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(1)}
            className="w-8 h-8 rounded-btn bg-surface border border-border-subtle flex items-center justify-center text-text-secondary hover:text-white disabled:opacity-40"
          >
            <ChevronsLeft size={14} />
          </button>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-btn bg-surface border border-border-subtle flex items-center justify-center text-text-secondary hover:text-white disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-btn text-xs font-semibold flex items-center justify-center transition-colors ${
                page === p
                  ? 'bg-brand-blue text-slate-950'
                  : 'bg-surface border border-border-subtle text-text-secondary hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-btn bg-surface border border-border-subtle flex items-center justify-center text-text-secondary hover:text-white disabled:opacity-40"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(totalPages)}
            className="w-8 h-8 rounded-btn bg-surface border border-border-subtle flex items-center justify-center text-text-secondary hover:text-white disabled:opacity-40"
          >
            <ChevronsRight size={14} />
          </button>
        </div>
      </div>
    </AppLayout>
  );
}

