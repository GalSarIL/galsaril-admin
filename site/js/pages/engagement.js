import { getJSON } from '../api.js';

export async function renderEngagement(el) {
  const data = await getJSON('/analytics/engagement?days=30');

  const sectionMax = Math.max(...(data.sections.map(s => s.views) || [1]), 1);
  const sectionBars = data.sections.map(s => `
    <div class="bar-row">
      <div class="bar-label">${s.section || 'unknown'}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(s.views / sectionMax * 100)}%"></div></div>
      <div class="bar-count">${s.views}</div>
    </div>
  `).join('') || '<div style="color:var(--text-muted);font-size:0.84rem">No data yet</div>';

  const contactEntries = Object.entries(data.contactClicks || {});
  const contactRows = contactEntries.map(([target, count]) => `
    <tr><td>${target}</td><td>${count}</td></tr>
  `).join('') || '<tr><td colspan="2" style="color:var(--text-muted)">No clicks yet</td></tr>';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Engagement</h1>
      <p class="page-subtitle">Section views &amp; contact interactions — last 30 days</p>
    </div>

    <div class="two-col">
      <div class="panel">
        <div class="panel-title">Section Views</div>
        ${sectionBars}
      </div>
      <div class="panel">
        <div class="panel-title">Contact Clicks</div>
        <table class="data-table">
          <thead><tr><th>Target</th><th>Clicks</th></tr></thead>
          <tbody>${contactRows}</tbody>
        </table>
      </div>
    </div>
  `;
}
