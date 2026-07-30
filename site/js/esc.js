// API data is attacker-controllable: /track accepts free-form path and props
// from anyone who can set an Origin header. So is location.pathname, which the
// browser hands us verbatim. Never interpolate either raw into innerHTML.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
