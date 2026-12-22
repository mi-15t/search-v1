/* Which columns are shown in the table / searchable. Pure.
   cfg = { visible: string[], search: string[] }.  Rule: a searchable column must also be shown. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const add = (a, x) => (a.includes(x) ? a : [...a, x]);
  const del = (a, x) => a.filter((y) => y !== x);

  /** kind = "table" | "search" */
  function toggleColumn(cfg, kind, name, on) {
    let { visible, search } = cfg;
    if (kind === "search") {
      search = on ? add(search, name) : del(search, name);
      if (on) visible = add(visible, name);
    } else {
      visible = on ? add(visible, name) : del(visible, name);
      if (!on) search = del(search, name);
    }
    return { visible, search };
  }

  function bulkColumns(cfg, names, kind, on) {
    return kind === "search"
      ? { visible: on ? names : cfg.visible, search: on ? names : [] }
      : { visible: on ? names : [], search: on ? cfg.search : [] };
  }

  P.core.columns = { toggleColumn, bulkColumns };
})(globalThis);
