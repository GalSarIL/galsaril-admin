import { getJSON } from '../api.js';
import { renderSiteFilter } from '../site-filter.js';

// API data is attacker-controllable: /track accepts free-form path and props
// from anyone who can set an Origin header. Never interpolate it raw.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export async function renderEngagement(el) {
  const data = await getJSON('/analytics/engagement?days=30');

  const sectionMax = Math.max(...(data.sections.map(s => s.views) || [1]), 1);
  const sectionBars = data.sections.map(s => `
    <div class="bar-row">
      <div class="bar-label">${esc(s.section || 'unknown')}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(s.views / sectionMax * 100)}%"></div></div>
      <div class="bar-count">${s.views}</div>
    </div>
  `).join('') || '<div style="color:var(--text-muted);font-size:0.84rem">No data yet</div>';

  const contactEntries = Object.entries(data.contactClicks || {});
  const contactRows = contactEntries.map(([target, count]) => `
    <tr><td>${esc(target)}</td><td>${count}</td></tr>
  `).join('') || '<tr><td colspan="2" style="color:var(--text-muted)">No clicks yet</td></tr>';

  const pathRows = (data.topPaths || []).map(p => `
    <tr><td style="font-family:var(--mono)">${esc(p.path)}</td><td>${p.views}</td></tr>
  `).join('') || '<tr><td colspan="2" style="color:var(--text-muted)">No page views yet</td></tr>';

  // Cross-tab: rows = sections, columns = characters, cells = view counts.
  // section_view fires per entry (every island open / section switch), so
  // these are times viewed, not unique viewers — the title says so.
  // Only rendered when at least one row carries a real character; the
  // portfolio site never sends props.character, and an all-null table
  // would just be noise.
  const byCharacter = data.sectionsByCharacter || [];
  const hasCharacterData = byCharacter.some(r => r.character != null);
  let crossTab = '';
  if (hasCharacterData) {
    const characters = [...new Set(byCharacter.map(r => r.character ?? 'unknown'))].sort();
    const sectionTotals = new Map();
    const bySection = new Map();
    for (const r of byCharacter) {
      const character = r.character ?? 'unknown';
      if (!bySection.has(r.section)) bySection.set(r.section, new Map());
      bySection.get(r.section).set(character, (bySection.get(r.section).get(character) || 0) + r.views);
      sectionTotals.set(r.section, (sectionTotals.get(r.section) || 0) + r.views);
    }
    const sections = [...bySection.keys()].sort((a, b) => sectionTotals.get(b) - sectionTotals.get(a));

    const grandTotals = characters.map(c =>
      sections.reduce((sum, s) => sum + (bySection.get(s).get(c) || 0), 0)
    );
    const grandTotal = sections.reduce((sum, s) => sum + sectionTotals.get(s), 0);

    const headerCells = characters.map(c => `<th>${esc(c)}</th>`).join('');
    const bodyRows = sections.map(s => {
      const cells = characters.map(c => `<td>${bySection.get(s).get(c) || 0}</td>`).join('');
      return `<tr><td>${esc(s)}</td>${cells}<td>${sectionTotals.get(s)}</td></tr>`;
    }).join('');
    const totalCells = grandTotals.map(t => `<td>${t}</td>`).join('');

    crossTab = `
      <div class="panel">
        <div class="panel-title">Sections &times; character &mdash; times viewed</div>
        <table class="data-table">
          <thead><tr><th>Section</th>${headerCells}<th>Total</th></tr></thead>
          <tbody>
            ${bodyRows}
            <tr><td>Total</td>${totalCells}<td>${grandTotal}</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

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

    ${crossTab}

    <div class="panel">
      <div class="panel-title">Top Paths</div>
      <table class="data-table">
        <thead><tr><th>Path</th><th>Views</th></tr></thead>
        <tbody>${pathRows}</tbody>
      </table>
    </div>
  `;

  await renderSiteFilter(el.querySelector('.page-header'));
}
