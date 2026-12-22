/* Active filters as removable chips, so users see and clear filters in one click.
   chipList() is the single definition of "what is filtered". */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { fmtMonth } = P.core.text;

  /** [{ k, label, clear() }] for every active text, value and month filter. */
  function chipList(cfg, view, setView) {
    const chips = [];
    (cfg.search || []).forEach((n) => {
      // cfg.search is null until a file is loaded
      const t = (view.filters[n] || "").trim();
      if (t) chips.push({ k: "t:" + n, label: n + ': "' + t + '"', clear: () => setView({ filters: { ...view.filters, [n]: "" }, page: 1 }) });
    });
    Object.keys(view.vf).forEach((n) => {
      const s = view.vf[n];
      if (!s || !s.size) return;
      chips.push({
        k: "v:" + n,
        label: n + ": " + (s.size === 1 ? [...s][0] || "(Blank)" : s.size + " values"),
        clear: () => { const vf = { ...view.vf }; delete vf[n]; setView({ vf, page: 1 }); },
      });
    });
    Object.keys(view.mf || {}).forEach((n) =>
      chips.push({
        k: "m:" + n,
        label: n + ": " + fmtMonth(view.mf[n]),
        clear: () => { const mf = { ...view.mf }; delete mf[n]; setView({ mf, page: 1 }); },
      }),
    );
    return chips;
  }
  const clearAll = (setView) => setView({ filters: {}, vf: {}, mf: {}, page: 1 });
  const Chip = (c) => h`<span className="fchip" key=${c.k}>${c.label}<button aria-label=${"Remove filter " + c.label} onClick=${c.clear}>×</button></span>`;

  function FilterChips({ cfg, view, setView }) {
    const chips = chipList(cfg, view, setView);
    if (!chips.length) return null;
    return h`<div className="chips" aria-label="Active filters">
      ${chips.map(Chip)}
      <button className="ghost" onClick=${() => clearAll(setView)}>Clear all</button>
    </div>`;
  }
  P.features.FilterChips = FilterChips;
  P.features.filterChips = { chipList, clearAll, Chip };
})(globalThis);
