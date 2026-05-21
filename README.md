# galsaril-admin — Admin Dashboard

Cloudflare Pages SPA at `admin.galsaril.com`. Displays portfolio analytics, uptime monitoring, and allows password management. Talks exclusively to `api.galsaril.com`.

## Pages

| Route | Page | Key content |
|-------|------|-------------|
| `/` or `/#overview` | Overview | 30-day sparkline (Chart.js), today vs yesterday, active sessions |
| `/#geo` | Geo & Devices | Top 15 countries, device breakdown, browser breakdown |
| `/#referrers` | Referrers | Traffic sources with bar chart |
| `/#engagement` | Engagement | Section scroll views, contact click counts |
| `/#monitor` | Monitor | Uptime %, last 50 uptime ticks, p95 latency, recent check log |
| `/#settings` | Settings | Change password (min 12 chars, current pw verification) |

## Auth Flow

1. On load: `tryRefresh()` — POST `/auth/refresh` with `credentials: 'include'` to exchange refresh cookie for access token
2. If refresh fails: show login form
3. All API calls include `Authorization: Bearer <accessToken>` header (in-memory only, never localStorage)
4. On 401: auto-retry after refresh, then dispatch `auth:expired` → redirect to login

## Tech

- Vanilla JS ES modules (no bundler, no framework)
- Chart.js loaded from CDN (lazy, loaded once per session)
- SPA routing via History API; `_redirects` catches all paths → `/index.html 200`
- Dark theme: `--bg-primary: #06060f`, `--cyan: #00d4ff`, `--purple: #7b2ff7`

## Dev

Open `site/index.html` in browser directly, or serve with any static server:

```bash
npx serve site/
```

The API base URL is hardcoded to `https://api.galsaril.com`. For local testing point your `/etc/hosts` or use `wrangler dev` for the Worker.

## Deploy

```bash
npx wrangler pages deploy site/ --project-name=galsaril-admin
```

Or via Jenkins `admin-deploy` job.
