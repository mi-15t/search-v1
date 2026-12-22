/* Row querying: column filters, value filters, month filters, sorting. Pure (no React).
   All query functions return arrays of row INDEXES into dataset.rows. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { norm, coll } = P.core.text;

  const distinctCache = new WeakMap(); // dataset -> Map(colIndex -> result)
  /** Distinct values of column c with counts, sorted (blank last). Cached per dataset: the picker
   *  re-opens often and a full scan of a big sheet should happen only once per column. */
  function distinct(data, c) {
    let cache = distinctCache.get(data);
    if (!cache) distinctCache.set(data, (cache = new Map()));
    if (cache.has(c)) return cache.get(c);
    const m = new Map();
    data.rows.forEach((r) => {
      const k = r.s[c],
        e = m.get(k);
      if (e) e.n++;
      else m.set(k, { key: k, n: 1, v: r.v[c] });
    });
    const rank = (e) => (e.key === "" ? 3 : typeof e.v === "number" ? 0 : e.v instanceof Date ? 1 : 2);
    const out = [...m.values()].sort((a, b) => {
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      return ra < 2 ? a.v - b.v : coll.compare(a.key, b.key);
    });
    cache.set(c, out);
    return out;
  }

  /** column name -> column index */
  function columnIndex(data) {
    const m = {};
    data.columns.forEach((c, i) => (m[c.name] = i));
    return m;
  }

  const normCache = new WeakMap(); // dataset -> Map(colIndex -> normalised strings)
  function normColumn(data, c) {
    let m = normCache.get(data);
    if (!m) normCache.set(data, (m = new Map()));
    let col = m.get(c);
    if (!col) m.set(c, (col = data.rows.map((r) => norm(r.s[c]))));
    return col;
  }

  /** Apply text filters (AND across columns), value filters (OR within a column),
   *  month filters, then sort. view = { filters, vf, mf, sort }. */
  function queryRows(data, cfg, view, ci) {
    const all = () => data.rows.map((_, i) => i);
    const { monthKey } = P.core.aggregate;
    let idx = null;
    cfg.search.forEach((n) => {
      const c = ci[n],
        q = norm((view.filters[n] || "").trim());
      if (c === undefined || !q || !cfg.visible.includes(n)) return;
      const col = normColumn(data, c);
      idx = (idx || all()).filter((i) => col[i].includes(q));
    });
    // value / month filters apply to any column, shown or not: a chart click may pick a hidden one
    Object.keys(view.vf || {}).forEach((n) => {
      const set = view.vf[n],
        c = ci[n];
      if (set && set.size && c !== undefined) idx = (idx || all()).filter((i) => set.has(data.rows[i].s[c]));
    });
    Object.keys(view.mf || {}).forEach((n) => {
      const key = view.mf[n],
        c = ci[n];
      if (!key || c === undefined) return;
      idx = (idx || all()).filter((i) => {
        const v = data.rows[i].v[c];
        return v instanceof Date && !isNaN(v) && monthKey(v) === key;
      });
    });
    idx = idx || all();
    const c = view.sort.col === null ? undefined : ci[view.sort.col];
    if (c !== undefined) {
      const f = view.sort.dir === "asc" ? 1 : -1;
      idx = idx.slice().sort((a, b) => {
        const A = data.rows[a],
          B = data.rows[b],
          x = A.v[c],
          y = B.v[c];
        if (x == null || y == null) return x == y ? 0 : x == null ? 1 : -1;
        const d =
          typeof x === "number" && typeof y === "number"
            ? x - y
            : x instanceof Date && y instanceof Date
              ? x - y
              : coll.compare(A.s[c], B.s[c]);
        return f * d;
      });
    }
    return idx;
  }

  P.core.filter = { distinct, columnIndex, queryRows };
})(globalThis);
