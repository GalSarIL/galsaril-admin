import { getJSON } from '../api.js';
import { renderSiteFilter } from '../site-filter.js';

const COUNTRY_NAMES = { IL:'Israel',US:'United States',GB:'United Kingdom',DE:'Germany',FR:'France',NL:'Netherlands',CA:'Canada',AU:'Australia',IN:'India',BR:'Brazil',SG:'Singapore',JP:'Japan',KR:'South Korea',RU:'Russia',PL:'Poland',UA:'Ukraine',SE:'Sweden',NO:'Norway',DK:'Denmark',FI:'Finland',CH:'Switzerland',AT:'Austria',BE:'Belgium',ES:'Spain',IT:'Italy',PT:'Portugal',CZ:'Czech Republic',HU:'Hungary',RO:'Romania',TR:'Turkey',AE:'UAE',SA:'Saudi Arabia',ZA:'South Africa',NG:'Nigeria',EG:'Egypt',MX:'Mexico',AR:'Argentina',CL:'Chile',CO:'Colombia',ID:'Indonesia',TH:'Thailand',VN:'Vietnam',PH:'Philippines',MY:'Malaysia',HK:'Hong Kong',TW:'Taiwan' };

export async function renderGeo(el) {
  const data = await getJSON('/analytics/geo?days=30');

  const countryRows = data.countries.map(c => `
    <tr>
      <td>${COUNTRY_NAMES[c.country] || c.country}</td>
      <td><code>${c.country}</code></td>
      <td>${c.count.toLocaleString()}</td>
      <td>${c.pct}%</td>
    </tr>
  `).join('');

  const deviceBars = bars(data.devices, 'device');
  const browserBars = bars(data.browsers, 'browser');

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Geo &amp; Devices</h1>
      <p class="page-subtitle">Last 30 days</p>
    </div>

    <div class="two-col">
      <div class="panel">
        <div class="panel-title">Devices</div>
        ${deviceBars}
      </div>
      <div class="panel">
        <div class="panel-title">Browsers</div>
        ${browserBars}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Top Countries</div>
      <table class="data-table">
        <thead><tr><th>Country</th><th>Code</th><th>Visits</th><th>Share</th></tr></thead>
        <tbody>${countryRows || '<tr><td colspan="4" style="color:var(--text-muted)">No data yet</td></tr>'}</tbody>
      </table>
    </div>
  `;

  await renderSiteFilter(el.querySelector('.page-header'));
}

function bars(rows, key) {
  const max = Math.max(...rows.map(r => r.count), 1);
  return rows.map(r => `
    <div class="bar-row">
      <div class="bar-label">${r[key]}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round(r.count / max * 100)}%"></div></div>
      <div class="bar-count">${r.count}</div>
    </div>
  `).join('') || '<div style="color:var(--text-muted);font-size:0.84rem">No data yet</div>';
}
