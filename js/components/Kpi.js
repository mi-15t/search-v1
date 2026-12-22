/* KPI card: label and big value. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  function Kpi({ value, label }) {
    return h`<div className="kpi">
      <span className="kpi-label">${label}</span>
      <strong>${value}</strong>
    </div>`;
  }
  Object.assign(P.components, { Kpi });
})(globalThis);
