function isVercelSite() {
  return typeof window !== 'undefined' && window.location.hostname.endsWith('vercel.app');
}

function resolveApiBase() {
  // Vercel serves the API and the frontend from the same deployment.
  if (isVercelSite()) return '';
  let raw = (import.meta.env.VITE_API_URL || '').trim();
  if (raw && !/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  return raw.replace(/\/$/, '');
}

const API_BASE = resolveApiBase();
// Keep sessions for separate deployments and databases separate.
const TOKEN_KEY = isVercelSite() ? 'demo_portal_token_vercel' : 'demo_portal_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}
