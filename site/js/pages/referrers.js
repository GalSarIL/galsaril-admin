import { getJSON } from '../api.js';
import { renderSiteFilter } from '../site-filter.js';

const SOURCE_ICONS = { 'Direct':'→','linkedin.com':'in','github.com':'gh','google.com':'G','twitter.com':'tw','youtube.com':'yt' };

export async function renderReferrers(el) {
  const data = await getJSON('/analytics/referrers?days=30');
  const sources = data.sources;
  const max = Math.max(...sources.map(s => s.count), 1);

  const rows = sources.map(s => `
    <div class="bar-row">
      <div class="bar-label" style="min-width:140px;display:flex;align-items:center;gap:8px">
        <span style="font-family:var(--mono);font-size:0.7rem;padding:2px 6px;background:rgba(0,212,255,0.07);border:1px solid rgba(0,212,255,0.12);border-radius:5px;color:var(--cyan)">${SOURCE_ICONS[s.source] || '·'}</span>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.source}</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(s.count / max * 100)}%"></div></div>
      <div class="bar-count">${s.count} <span style="color:var(--text-muted)">(${s.pct}%)</span></div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Referrers</h1>
      <p class="page-subtitle">Traffic sources — last 30 days</p>
    </div>

    <div class="panel">
      <div class="panel-title">Traffic Sources</div>
      ${rows || '<div style="color:var(--text-muted);font-size:0.84rem">No data yet</div>'}
    </div>
  `;

  await renderSiteFilter(el.querySelector('.page-header'));
}
