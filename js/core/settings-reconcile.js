/* Make saved settings valid for the dataset that is actually loaded. Pure. */
(function (g) {
  "use strict";
  const P = g.SEARCH;

  function reconcile(cfg, an, data) {
    const names = data.columns.map((c) => c.name),
      ok = (n) => names.includes(n);
    let vis = (cfg.visible || []).filter(ok);
    if (!vis.length) vis = names;
    const search = cfg.search ? cfg.search.filter((n) => vis.includes(n)) : vis;
    let groups = an.groups ? an.groups.filter(ok) : null;
    if (groups === null) {
      const c = data.columns.findIndex((col, i) => {
        if (col.type !== "text") return false;
        const n = new Set(data.rows.map((r) => r.s[i])).size;
        return n >= 2 && n <= 30;
      });
      groups = c >= 0 ? [names[c]] : [];
    }
    const vc = data.columns.find((c) => c.name === an.value);
    return {
      cfg: { visible: vis, search },
      an: { ...an, groups, value: vc && vc.type === "number" ? an.value : "" },
    };
  }

  P.core.settings = { reconcile };
})(globalThis);
