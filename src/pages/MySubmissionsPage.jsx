import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Code2, Search, X } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { apiFetch, fetchLegacySubmissions } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { mergeSavedSubmissions, readSavedSubmissions, saveSubmissions, submissionKey } from '../utils/submissionCache';

function submissionTime(value) {
  if (!value) return ['—', ''];
  const timestamp = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return [value, ''];
  return [
    date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' }),
    date.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }),
  ];
}

export default function MySubmissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [query, setQuery] = useState('');
  const [verdict, setVerdict] = useState('all');
  const [language, setLanguage] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const selectedIdRef = useRef(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const contestId = searchParams.get('contestId');

  useEffect(() => {
    let active = true;
    const saved = readSavedSubmissions(user);
    setSubmissions(mergeSavedSubmissions([], saved));
    fetchLegacySubmissions(user).then((legacyRows) => {
      if (!active || !legacyRows.length) return;
      saveSubmissions(user, legacyRows);
      setSubmissions((current) => mergeSavedSubmissions(current.filter((row) => !row.localOnly), readSavedSubmissions(user)));
    });
    apiFetch('/api/submissions')
      .then((res) => {
        if (!active) return;
        const serverRows = res.submissions || [];
        saveSubmissions(user, serverRows);
        setSubmissions(mergeSavedSubmissions(serverRows, readSavedSubmissions(user)));
      })
      .catch((err) => {
        if (!active) return;
        if (saved.length) setNotice('Showing submissions saved in this browser.');
        else setError(err.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.email]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return submissions.filter((submission) => {
      const matchesText = !search || `${submission.problem_title} ${submission.problem_code} ${submission.contest_title}`.toLowerCase().includes(search);
      return matchesText && (verdict === 'all' || submission.verdict === verdict)
        && (language === 'all' || submission.language === language)
        && (!contestId || submission.contest_id === contestId);
    });
  }, [submissions, query, verdict, language, contestId]);

  const openSubmission = async (submission) => {
    const key = submissionKey(submission);
    selectedIdRef.current = key;
    setSelected(submission);
    setDetailError('');
    if (typeof submission.source_code === 'string') {
      setDetailLoading(false);
      return;
    }
    setDetailLoading(true);
    try {
      const result = await apiFetch(`/api/submissions/${submission.id}`);
      if (selectedIdRef.current === key) setSelected(result.submission);
    } catch (err) {
      if (selectedIdRef.current === key) setDetailError(err.message);
    } finally {
      if (selectedIdRef.current === key) setDetailLoading(false);
    }
  };

  const closeSubmission = () => {
    selectedIdRef.current = null;
    setSelected(null);
  };

  const languages = [...new Set(submissions.map((row) => row.language))].sort();
  const verdicts = [...new Set(submissions.map((row) => row.verdict))].sort();

  return (
    <AppLayout initialSidebarExpanded>
      <div className="space-y-5">
        <div>
          <h1 className="text-page-title text-white">My Submissions</h1>
          <p className="mt-1 text-sm text-text-secondary">Review your coding submissions and results</p>
        </div>

        <div className="rounded-card border border-border-subtle bg-surface p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
            <label className="flex items-center gap-2 rounded-btn border border-border-subtle bg-canvas px-3 text-text-muted">
              <Search size={16} />
              <span className="sr-only">Search submissions</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search problems..." className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-text-muted" />
            </label>
            <label>
              <span className="sr-only">Filter by verdict</span>
              <select value={verdict} onChange={(event) => setVerdict(event.target.value)} className="w-full rounded-btn border border-border-subtle bg-canvas px-3 py-2 text-sm text-text-primary">
                <option value="all">All Verdicts</option>
                {verdicts.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by language</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value)} className="w-full rounded-btn border border-border-subtle bg-canvas px-3 py-2 text-sm text-text-primary">
                <option value="all">All Languages</option>
                {languages.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
            {contestId ? <button type="button" onClick={() => setSearchParams({})} className="text-brand-blue hover:underline">Showing this contest · Show all</button> : <span>All submissions</span>}
            <span>{filtered.length} {filtered.length === 1 ? 'submission' : 'submissions'} matching filters</span>
          </div>
        </div>

        {notice && <div role="status" className="rounded-card border border-border-subtle bg-surface px-4 py-3 text-xs text-text-secondary">{notice}</div>}
        {error ? (
          <div role="alert" className="rounded-card border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">{error}</div>
        ) : (
          <div className="overflow-x-auto rounded-card border border-border-subtle bg-surface">
            <table className="w-full min-w-[850px] text-left text-sm" aria-label="My submissions">
              <thead className="border-b border-border-subtle bg-[#101b2d] text-xs font-semibold text-text-secondary">
                <tr>{['Problem', 'Source', 'Verdict', 'Score', 'Language', 'Time', 'Submitted', 'Action'].map((heading) => <th key={heading} className="px-4 py-4">{heading}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? <tr><td colSpan={8} className="px-4 py-10 text-center text-text-secondary">Loading submissions...</td></tr>
                  : filtered.length === 0 ? <tr><td colSpan={8} className="px-4 py-10 text-center text-text-secondary">No submissions match these filters.</td></tr>
                  : filtered.map((submission) => {
                    const [date, time] = submissionTime(submission.submitted_at);
                    const accepted = submission.verdict === 'Accepted';
                    const simulated = submission.output_text?.startsWith('Practice preview:');
                    return (
                      <tr key={submissionKey(submission)} className="text-xs text-text-secondary hover:bg-elevated/40">
                        <td className="max-w-56 px-4 py-4"><div className="font-semibold text-white">{submission.problem_title}</div><div className="mt-1 break-words text-[11px] text-text-muted">{submission.contest_id} · {(submission.problem_code || '').replace(/^archive:.*:/, '')}</div>{submission.localOnly && <div className="mt-1 text-[10px] text-text-muted">Saved in this browser</div>}</td>
                        <td className="px-4 py-4"><span title={submission.contest_title} className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-canvas px-2 py-0.5 font-semibold text-text-primary"><Code2 size={12} /> {simulated ? 'Practice' : 'Contest'}</span></td>
                        <td className="px-4 py-4"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold ${accepted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>{accepted && <CheckCircle2 size={12} />}{submission.verdict}</span></td>
                        <td className="px-4 py-4 font-semibold text-white">{submission.passed_tests}/{submission.total_tests}</td>
                        <td className="px-4 py-4 font-semibold text-white">{submission.language.toUpperCase()}</td>
                        <td className="px-4 py-4">{simulated ? '—' : `${submission.runtime_ms}ms`}</td>
                        <td className="whitespace-nowrap px-4 py-4"><div>{date}</div><div className="mt-1 text-text-muted">{time}</div></td>
                        <td className="px-4 py-4"><button type="button" onClick={() => openSubmission(submission)} className="font-semibold text-white hover:text-brand-blue">View</button></td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={closeSubmission}>
          <div role="dialog" aria-modal="true" aria-labelledby="submission-title" className="w-full max-w-2xl rounded-card border border-border-subtle bg-surface p-5 shadow-auth-card" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3"><h2 id="submission-title" className="text-lg font-semibold text-white">{selected.problem_title || 'Submission details'}</h2><button type="button" onClick={closeSubmission} aria-label="Close submission details" className="p-1 text-text-secondary hover:text-white"><X size={18} /></button></div>
            {detailLoading ? <p className="mt-4 text-sm text-text-secondary">Loading submission...</p>
              : detailError ? <p role="alert" className="mt-4 text-sm text-red-400">{detailError}</p>
              : <><p className="mt-3 text-xs text-text-secondary">{selected.verdict} · {selected.passed_tests}/{selected.total_tests} tests · {selected.language}</p><pre className="mt-4 max-h-[55vh] overflow-auto whitespace-pre-wrap break-words rounded-btn border border-border-subtle bg-canvas p-4 font-mono text-xs leading-relaxed text-text-primary">{selected.source_code || '(No code submitted)'}</pre>{selected.output_text && <p className="mt-3 text-xs text-text-secondary">{selected.output_text}</p>}</>}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
