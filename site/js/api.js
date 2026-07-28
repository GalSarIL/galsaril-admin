import { siteQuery } from './site-state.js';

const API = location.hostname === 'localhost' ? 'http://localhost:8787' : 'https://api.galsaril.com';

let _accessToken = null;

export function setToken(token) { _accessToken = token; }
export function clearToken()    { _accessToken = null; }
export function hasToken()      { return !!_accessToken; }

export async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (_accessToken) headers['Authorization'] = `Bearer ${_accessToken}`;

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && path !== '/auth/refresh') {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${_accessToken}`;
      return fetch(`${API}${path}`, { ...options, headers, credentials: 'include' });
    }
    window.dispatchEvent(new Event('auth:expired'));
    throw new Error('Session expired');
  }

  return res;
}

export async function tryRefresh() {
  try {
    const res = await fetch(`${API}/auth/refresh`, { method: 'POST', credentials: 'include' });
    if (!res.ok) return false;
    const { accessToken } = await res.json();
    setToken(accessToken);
    return true;
  } catch { return false; }
}

export async function login(username, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = res.status === 429 ? 'Too many attempts. Try again later.' : (err.error || 'Login failed');
    throw new Error(msg);
  }
  const data = await res.json();
  setToken(data.accessToken);
  return data;
}

export async function logout() {
  await fetch(`${API}/auth/logout`, { method: 'DELETE', credentials: 'include', headers: { 'Authorization': `Bearer ${_accessToken}` } }).catch(() => {});
  clearToken();
}

export async function getJSON(path) {
  const res = await request(withSite(path));
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

// /analytics/* and /monitor/* are site-scoped; /analytics/sites is the registry itself.
function withSite(path) {
  if (path === '/analytics/sites') return path;
  if (!/^\/(analytics|monitor)\//.test(path)) return path;
  if (path.includes('site=')) return path;
  return path + (path.includes('?') ? '&' : '?') + siteQuery();
}

export async function postJSON(path, body) {
  const res = await request(path, { method: 'POST', body: JSON.stringify(body) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}
