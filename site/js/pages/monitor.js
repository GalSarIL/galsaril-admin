import { getJSON } from '../api.js';

export async function renderMonitor(el) {
  const data = await getJSON('/monitor/status');

  const last = data.lastCheck;
  const lastOk = last?.ok === 1;
  const lastTs = last ? new Date(last.ts).toLocaleString() : '—';
  const lastLatency = last ? `${last.latency_ms}ms` : '—';

  const ticks = data.recentChecks.slice(0, 50).reverse().map(c => `
    <div class="uptime-tick ${c.ok ? '' : 'fail'}" title="${new Date(c.ts).toLocaleString()} · ${c.latency_ms}ms · HTTP ${c.status_code}"></div>
  `).join('');

  const checksRows = data.recentChecks.slice(0, 20).map(c => `
    <tr>
      <td><span class="status-dot ${c.ok ? 'ok' : 'err'}"></span>${c.ok ? 'Up' : 'Down'}</td>
      <td>${new Date(c.ts).toLocaleString()}</td>
      <td style="font-family:var(--mono)">${c.latency_ms}ms</td>
      <td style="font-family:var(--mono)">HTTP ${c.status_code || '—'}</td>
    </tr>
  `).join('') || '<tr><td colspan="4" style="color:var(--text-muted)">No checks yet</td></tr>';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Monitor</h1>
      <p class="page-subtitle">Uptime checks every 15 minutes · <strong style="color:${lastOk ? 'var(--green)' : 'var(--red)'}">${lastOk ? 'Site is UP' : 'Site is DOWN'}</strong></p>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-card-label">Uptime (30d)</div>
        <div class="stat-card-value" style="color:${data.uptime30d >= 99 ? 'var(--green)' : 'var(--red)'}">${data.uptime30d}%</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">Last Check</div>
        <div class="stat-card-value" style="font-size:1.1rem">${lastTs}</div>
        <div class="stat-card-sub">${lastLatency}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">p95 Latency</div>
        <div class="stat-card-value">${data.p95Latency}ms</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Last 50 checks</div>
      <div class="uptime-grid">${ticks || '<span style="color:var(--text-muted)">No checks yet</span>'}</div>
    </div>

    <div class="panel">
      <div class="panel-title">Recent checks</div>
      <table class="data-table">
        <thead><tr><th>Status</th><th>Time</th><th>Latency</th><th>HTTP</th></tr></thead>
        <tbody>${checksRows}</tbody>
      </table>
    </div>
  `;
}
