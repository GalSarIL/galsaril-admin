# galsaril-admin — Admin Dashboard

Cloudflare Pages SPA at `admin.galsaril.com`. Vanilla JS ES modules, no build step. Talks exclusively to `api.galsaril.com`. Protected by JWT auth with httpOnly refresh cookie. Charts via Chart.js (CDN, loaded once per session).

Every page has a site switcher (`site-filter.js`) rendered into its `.page-header`, populated from `GET
/analytics/sites`. The selection lives in the URL as `?site=<site-id|group-id|all>` (`site-state.js`),
survives reload/copy-paste, and fires a `site:change` event that re-renders the current page. The router
preserves `?site=` across navigation, and `api.js` auto-appends it to every `/analytics/*` and
`/monitor/*` request.

`site/_headers` ships the response headers CF Pages serves: a CSP plus `X-Content-Type-Options`,
`Referrer-Policy` and `Permissions-Policy`. The CSP allows exactly four external origins —
`cdn.jsdelivr.net` (Chart.js), `fonts.googleapis.com`, `fonts.gstatic.com`, `api.galsaril.com` — and
grants `script-src` neither `'unsafe-inline'` nor `'unsafe-eval'`: no inline `<script>`, no `onclick=`
attributes, no `eval`. `style-src` keeps `'unsafe-inline'` because the pages build `style="..."` attrs in
JS. Anything interpolated into `innerHTML` runs through `esc()` from `js/esc.js` — `/track` accepts
free-form `path` and `props` from any client that can set an `Origin` header, so analytics data is
untrusted input.

## Pages

| Route | File | Key widgets / data source |
|-------|------|--------------------------|
| `/overview` | `pages/overview.js` | 30-day sparkline (Chart.js), today vs yesterday PV + sessions, active now (last 5 min), all-time total, "By site" bar panel (`bySite`, shown when more than one site is in scope) — `GET /analytics/overview` |
| `/geo` | `pages/geo.js` | Top 15 countries table, device/browser breakdown — `GET /analytics/geo` |
| `/referrers` | `pages/referrers.js` | Traffic sources with bar chart — `GET /analytics/referrers` |
| `/engagement` | `pages/engagement.js` | Section scroll view counts, contact click breakdown, "Top Paths" table (`topPaths`) — `GET /analytics/engagement` |
| `/monitor` | `pages/monitor.js` | One card per tracked site: uptime % (30d), last 50 uptime ticks, p95 latency, last check — `GET /monitor/status` |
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
| `GET /analytics/sites` | `site-filter.js` | Site + group registry for the dropdown; not site-scoped itself |
| `GET /analytics/overview` | overview.js | Accepts `?days=30`; `api.js` auto-appends `?site=` |
| `GET /analytics/geo` | geo.js | Accepts `?days=N`; `api.js` auto-appends `?site=` |
| `GET /analytics/referrers` | referrers.js | Accepts `?days=N`; `api.js` auto-appends `?site=` |
| `GET /analytics/engagement` | engagement.js | Accepts `?days=N`; `api.js` auto-appends `?site=` |
| `GET /monitor/status` | monitor.js | Returns `{ sites: [...] }` — last 50 checks, 30d uptime %, p95 per site; `api.js` auto-appends `?site=` |
| `POST /auth/settings/password` | settings.js | Requires JWT + current password |
