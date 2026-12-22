/* Inline SVG icon from a 24x24 stroke path. */
(function (g) {
  "use strict";
  const h = g.SEARCH.h;
  g.SEARCH.components.Icon = ({ d, size = 18 }) =>
    h`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${d} /></svg>`;
})(globalThis);
