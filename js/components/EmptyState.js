(function (g) {
  "use strict";
  const h = g.SEARCH.h;
  g.SEARCH.components.EmptyState = ({ title, text, children }) =>
    h`<div className="empty"><strong>${title}</strong>${text && h`<p>${text}</p>`}${children}</div>`;
})(globalThis);
