import { getJSON } from '../api.js';
import { renderSiteFilter } from '../site-filter.js';

export async function renderMonitor(el) {
  const data = await getJSON('/monitor/status');
  const sites = data.sites || [];

  const allUp = sites.length > 0 && sites.every(s => s.lastCheck?.ok === 1);
  const downCount = sites.filter(s => s.lastCheck && s.lastCheck.ok !== 1).length;

  const cards = sites.map(s => {
    const last = s.lastCheck;
    const ok = last?.ok === 1;
    const ticks = (s.recentChecks || []).slice(0, 50).reverse().map(c => `
      <div class="uptime-tick ${c.ok ? '' : 'fail'}" title="${new Date(c.ts).toLocaleString()} · ${c.latency_ms}ms · HTTP ${c.status_code}"></div>
    `).join('') || '<span style="color:var(--text-muted)">No checks yet</span>';

    return `
      <div class="panel">
        <div class="panel-title">
          <span class="status-dot ${ok ? 'ok' : 'err'}"></span>${s.label}
          <span style="color:var(--text-muted);font-family:var(--mono);font-size:0.78rem;font-weight:400"> ${s.url.replace('https://', '')}</span>
        </div>
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-card-label">Uptime (30d)</div>
            <div class="stat-card-value" style="color:${s.uptime30d >= 99 ? 'var(--green)' : 'var(--red)'}">${s.uptime30d}%</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-label">Last Check</div>
            <div class="stat-card-value" style="font-size:1.1rem">${last ? new Date(last.ts).toLocaleString() : '—'}</div>
            <div class="stat-card-sub">${last ? last.latency_ms + 'ms · HTTP ' + (last.status_code || '—') : '—'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-label">p95 Latency</div>
            <div class="stat-card-value">${s.p95Latency}ms</div>
          </div>
        </div>
        <div class="uptime-grid">${ticks}</div>
      </div>
    `;
  }).join('') || '<div class="panel"><div style="color:var(--text-muted)">No monitored sites</div></div>';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Monitor</h1>
      <p class="page-subtitle">Uptime checks every 15 minutes · <strong style="color:${allUp ? 'var(--green)' : 'var(--red)'}">${allUp ? 'All sites UP' : downCount + ' site(s) DOWN'}</strong></p>
    </div>
    ${cards}
  `;

  await renderSiteFilter(el.querySelector('.page-header'));
}
