# galsaril-admin — Admin Dashboard

Cloudflare Pages SPA at `admin.galsaril.com`. Vanilla JS ES modules, no build step. Talks exclusively to `api.galsaril.com`. Protected by JWT auth with httpOnly refresh cookie. Charts via Chart.js (CDN, loaded once per session).

## Pages

| Route | File | Key widgets / data source |
|-------|------|--------------------------|
| `/overview` | `pages/overview.js` | 30-day sparkline (Chart.js), today vs yesterday PV + sessions, active now (last 5 min), all-time total — `GET /analytics/overview` |
| `/geo` | `pages/geo.js` | Top 15 countries table, device/browser breakdown — `GET /analytics/geo` |
| `/referrers` | `pages/referrers.js` | Traffic sources with bar chart — `GET /analytics/referrers` |
| `/engagement` | `pages/engagement.js` | Section scroll view counts, contact click breakdown — `GET /analytics/engagement` |
| `/monitor` | `pages/monitor.js` | Uptime % (30d), last 50 uptime ticks, p95 latency, recent check table — `GET /monitor/status` |
| `/settings` | `pages/settings.js` | Change password (min 12 chars, requires current password) — `POST /auth/settings/password` |

Overview auto-refreshes every 30s. Monitor auto-refreshes every 60s.

## Auth Flow (client-side)

1. On load: `tryRefresh()` — POST `/auth/refresh` with `credentials: 'include'` to exchange httpOnly cookie for access token (stored in JS memory, never localStorage)
2. If refresh fails: show login form → POST `/auth/login` → store access token in memory
3. All API calls inject `Authorization: Bearer <accessToken>` header via `api.js` fetch wrapper
4. On 401 response: auto-retry after one refresh attempt; on second failure dispatch `auth:expired` → show login

## API Dependencies

| Endpoint | Used by | Notes |
|----------|---------|-------|
| `POST /auth/login` | `auth.js` | Returns `{ accessToken, username }`, sets refresh cookie |
| `POST /auth/refresh` | `auth.js` | Called on load and on 401 retry |
| `DELETE /auth/logout` | `auth.js` | Clears cookie server-side |
| `GET /analytics/overview` | overview.js | Accepts `?days=30` query param |
| `GET /analytics/geo` | geo.js | Accepts `?days=N` |
| `GET /analytics/referrers` | referrers.js | Accepts `?days=N` |
| `GET /analytics/engagement` | engagement.js | Accepts `?days=N` |
| `GET /monitor/status` | monitor.js | Returns last 50 checks, 30d uptime %, p95 |
| `POST /auth/settings/password` | settings.js | Requires JWT + current password |
