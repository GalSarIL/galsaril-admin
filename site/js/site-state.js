// Selected site lives in the URL query string so it survives navigation,
// reload, and copy-paste of a link. No imports — see site-filter.js.

export function currentSite() {
  return new URLSearchParams(location.search).get('site') || 'all';
}

export function setCurrentSite(id) {
  const params = new URLSearchParams(location.search);
  if (id === 'all') params.delete('site');
  else params.set('site', id);
  const qs = params.toString();
  history.replaceState({}, '', location.pathname + (qs ? '?' + qs : ''));
  window.dispatchEvent(new Event('site:change'));
}

export function siteQuery() {
  return `site=${encodeURIComponent(currentSite())}`;
}
