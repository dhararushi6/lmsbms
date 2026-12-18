const PREFIX = 'bmslms_submissions_v1_';

function storageKey(user) {
  return user?.email ? `${PREFIX}${encodeURIComponent(user.email.trim().toLowerCase())}` : null;
}

export function submissionKey(submission) {
  return JSON.stringify([submission.contest_id, submission.id, submission.submitted_at]);
}

export function readSavedSubmissions(user) {
  const key = storageKey(user);
  if (!key) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item && item.contest_id && item.id != null) : [];
  } catch {
    return [];
  }
}

export function saveSubmissions(user, submissions) {
  const key = storageKey(user);
  if (!key) return;
  const combined = new Map();
  for (const submission of [...submissions, ...readSavedSubmissions(user)]) {
    if (submission?.id != null && submission.contest_id && typeof submission.source_code === 'string') {
      const id = submissionKey(submission);
      if (!combined.has(id)) combined.set(id, submission);
    }
  }
  const rows = [...combined.values()].slice(0, 500);
  while (rows.length) {
    try {
      localStorage.setItem(key, JSON.stringify(rows));
      return;
    } catch {
      rows.pop();
    }
  }
}

export function clearSavedSubmissions(user, contestId) {
  const key = storageKey(user);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(readSavedSubmissions(user).filter((row) => row.contest_id !== contestId)));
  } catch {
    // A blocked or full browser store does not prevent the server reset.
  }
}

export function mergeSavedSubmissions(serverRows, savedRows) {
  const liveKeys = new Set(serverRows.map(submissionKey));
  return [
    ...serverRows.map((row) => ({ ...row, localOnly: false })),
    ...savedRows.filter((row) => !liveKeys.has(submissionKey(row))).map((row) => ({ ...row, localOnly: true })),
  ].sort((a, b) => String(b.submitted_at || '').localeCompare(String(a.submitted_at || '')) || b.id - a.id);
}
