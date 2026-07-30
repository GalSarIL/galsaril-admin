import { showDashboard } from './auth.js';
import { renderOverview }   from './pages/overview.js';
import { renderGeo }        from './pages/geo.js';
import { renderReferrers }  from './pages/referrers.js';
import { renderEngagement } from './pages/engagement.js';
import { renderMonitor }    from './pages/monitor.js';
import { renderSettings }   from './pages/settings.js';
import { esc }              from './esc.js';

const pages = {
  overview:   renderOverview,
  geo:        renderGeo,
  referrers:  renderReferrers,
  engagement: renderEngagement,
  monitor:    renderMonitor,
  settings:   renderSettings,
};

const refreshIntervals = { overview: 30_000, monitor: 60_000 };
let refreshTimer = null;

const container = document.getElementById('page-container');
const navItems  = document.querySelectorAll('.nav-item[data-page]');

function pageFromPath(path) {
  const p = path.replace(/^\//, '') || 'overview';
  return pages[p] ? p : null;
}

function renderNotFound(path) {
  container.innerHTML = `
    <div style="padding:60px 40px;text-align:center">
      <div style="font-size:4rem;font-weight:700;color:var(--cyan);font-family:var(--mono)">404</div>
      <div style="margin-top:12px;font-size:1.1rem;color:var(--text-primary)">Page not found</div>
      <div style="margin-top:8px;font-size:0.85rem;color:var(--text-muted);font-family:var(--mono)">${esc(path)}</div>
      <a href="/overview" id="notfound-home" style="display:inline-block;margin-top:24px;color:var(--cyan);font-size:0.9rem">← Back to overview</a>
    </div>`;
  container.querySelector('#notfound-home').addEventListener('click', (e) => {
    e.preventDefault();
    navigate('/overview');
  });
}

async function navigate(path, pushState = true) {
  if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }

  const page = pageFromPath(path);

  if (!page) {
    if (pushState) history.pushState({}, '', path + location.search);
    navItems.forEach(el => el.classList.remove('active'));
    renderNotFound(path);
    return;
  }

  if (pushState) history.pushState({}, '', '/' + page + location.search);
  navItems.forEach(el => el.classList.toggle('active', el.dataset.page === page));
  container.innerHTML = '<div style="padding:40px;color:var(--text-muted);font-family:var(--mono)">Loading...</div>';

  try {
    await pages[page](container);
    const interval = refreshIntervals[page];
    if (interval) refreshTimer = setInterval(() => pages[page](container), interval);
  } catch (err) {
    container.innerHTML = `<div style="padding:40px;color:var(--red)">${esc(err.message)}</div>`;
  }
}

window.navigate = navigate;

// Intercept sidebar links
navItems.forEach(el => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('/' + el.dataset.page);
  });
});

// Browser back/forward
window.addEventListener('popstate', () => navigate(location.pathname, false));

// Init on login
window.addEventListener('auth:login', () => navigate(location.pathname, false));

// If already logged in when script runs, route immediately
document.addEventListener('DOMContentLoaded', () => {
  // Auth will fire auth:login event after refresh — router picks it up
  // But if user was already on a page, navigate on first load
  if (!document.getElementById('dashboard').classList.contains('hidden')) {
    navigate(location.pathname, false);
  }
});

// Re-init when dashboard becomes visible (after refresh-token auth)
const dashboardEl = document.getElementById('dashboard');
new MutationObserver(() => {
  if (!dashboardEl.classList.contains('hidden')) {
    navigate(location.pathname, false);
  }
}).observe(dashboardEl, { attributes: true, attributeFilter: ['class'] });

// Re-render the current page when the site selection changes
window.addEventListener('site:change', () => navigate(location.pathname, false));
