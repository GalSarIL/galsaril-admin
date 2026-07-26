import { getJSON } from './api.js';
import { currentSite, setCurrentSite } from './site-state.js';

let registry = null;

export async function loadRegistry() {
  if (!registry) registry = await getJSON('/analytics/sites');
  return registry;
}

// Injects the switcher into a .page-header element. Safe to call on every render.
export async function renderSiteFilter(headerEl) {
  let reg;
  try {
    reg = await loadRegistry();
  } catch {
    return; // never let the switcher break a page that otherwise loaded
  }

  const selected = currentSite();
  const grouped = {};
  for (const g of reg.groups) grouped[g.id] = [];
  const ungrouped = [];
  for (const s of reg.sites) {
    if (s.group && grouped[s.group]) grouped[s.group].push(s);
    else ungrouped.push(s);
  }

  const opt = (value, label, indent = false) =>
    `<option value="${value}"${value === selected ? ' selected' : ''}>${indent ? '  ' : ''}${label}</option>`;

  const options = [
    opt('all', 'All Sites'),
    ...ungrouped.map(s => opt(s.id, s.label)),
    ...reg.groups.flatMap(g => [
      opt(g.id, `${g.label} (all)`),
      ...grouped[g.id].map(s => opt(s.id, s.label, true)),
    ]),
  ].join('');

  const wrap = document.createElement('div');
  wrap.className = 'site-filter';
  wrap.innerHTML = `<label for="site-select">Site</label><select id="site-select">${options}</select>`;
  headerEl.appendChild(wrap);

  wrap.querySelector('select').addEventListener('change', (e) => setCurrentSite(e.target.value));
}
