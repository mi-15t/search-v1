/* Bottom-centre notification. Auto-cleared by the store after 6 s. */
(function (g) {
  "use strict";
  const h = g.SEARCH.h;
  g.SEARCH.components.Toast = ({ msg, onClose }) =>
    msg ? h`<div className="toast" role="status"><span>${msg}</span><button className="ghost" aria-label="Dismiss" onClick=${onClose}>×</button></div>` : null;
})(globalThis);
