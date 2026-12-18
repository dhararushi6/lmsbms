function resolveApiBase() {
  let raw = (import.meta.env.VITE_API_URL || '').trim();
  if (raw && !/^https?:\/\//i.test(raw)) {
    raw = `https://${raw}`;
  }
  if ((!raw || raw.includes('vercel.app')) && typeof window !== 'undefined' && window.location.hostname.endsWith('vercel.app')) {
    return 'https://lmsbmsce.onrender.com';
  }
  return raw.replace(/\/$/, '');
}

const API_BASE = resolveApiBase();
// A token from the previous backend must not be reused for a different server.
const TOKEN_KEY = API_BASE === 'https://lmsbmsce.onrender.com'
  ? 'demo_portal_token_lmsbmsce'
  : 'demo_portal_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Keep previously saved submissions available when the Vercel site moves
// from the older practice server to the current one.
export async function fetchLegacySubmissions(user) {
  if (API_BASE !== 'https://lmsbmsce.onrender.com' || !user?.email) return [];
  const token = localStorage.getItem('demo_portal_token');
  if (!token) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  const options = { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal };
  try {
    const response = await fetch('https://bmslms.onrender.com/api/auth/me', options);
    if (!response.ok) return [];
    const data = await response.json();
    if (data.user?.email?.toLowerCase() !== user.email.toLowerCase()) return [];

    const contests = [
      ['cie-3-a-to-k', 'CIE 3 A to K Section December 2026'],
      ['cie-3-c-section', 'CIE 3 for C Section'],
      ['cie-2-a-to-k', 'CIE 2 A to K Section December 2026'],
    ];
    const results = await Promise.allSettled(contests.map(async ([id, title]) => {
      const result = await fetch(`https://bmslms.onrender.com/api/contests/${id}/submissions`, options);
      if (!result.ok) return [];
      const payload = await result.json();
      return (payload.submissions || []).map((submission) => ({
        ...submission,
        contest_id: submission.contest_id || id,
        contest_title: submission.contest_title || title,
      }));
    }));
    return results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}
