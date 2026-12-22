/* Group-by aggregation (count / sum / average) over a set of row indexes. Pure (no React).
   Used by the Analyze feature. */
(function (g) {
  "use strict";
  const P = g.SEARCH;

  /** "YYYY-MM" for a Date. Rounds to the nearest minute first: SheetJS can return 23:59:59.9 of the
   *  previous day for a midnight cell, which would otherwise push the row into the wrong month. */
  function monthKey(d) {
    const x = new Date(Math.round(d.getTime() / 60000) * 60000);
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0");
  }
  const isDate = (v) => v instanceof Date && !isNaN(v);

  /** Group label part for one cell: dates collapse to "YYYY-MM", blanks to "(blank)". */
  function groupPart(data, row, c) {
    const raw = row.v[c];
    if (data.columns[c].type === "date" && isDate(raw)) return monthKey(raw);
    return row.s[c] || "(blank)";
  }

  /** Sum and count of the numeric values of column c over idx. */
  function columnStats(data, idx, c) {
    let sum = 0,
      cnt = 0;
    if (c >= 0)
      idx.forEach((i) => {
        const x = data.rows[i].v[c];
        if (typeof x === "number" && isFinite(x)) {
          sum += x;
          cnt++;
        }
      });
    return { sum, cnt };
  }

  /** an = { groups[], sep, agg, value, topN }.
   *  Returns { msg } when nothing can be shown, else
   *  { labels, vals, keys, total, rest, sum, cnt }  where keys[i] = the raw group parts, or null for "Other". */
  function aggregate(data, idx, an, ci) {
    const numeric = data.columns.filter((c) => c.type === "number");
    if (!an.groups.length) return { msg: "Choose a column to group by." };
    if (an.agg !== "count" && !an.value)
      return {
        msg: numeric.length
          ? "Choose a numeric value column for Sum or Average."
          : "This sheet has no numeric columns, so only Count is available.",
      };
    if (!idx.length)
      return {
        msg: 'No rows to analyse. Clear filters in Data View or turn off "Use Data View filters".',
      };
    const gc = an.groups.map((n) => ci[n]),
      vc = an.value ? ci[an.value] : -1,
      m = new Map();
    idx.forEach((i) => {
      const row = data.rows[i],
        parts = gc.map((c) => groupPart(data, row, c)),
        key = parts.join("\u0001");
      let gr = m.get(key);
      if (!gr) m.set(key, (gr = { key, parts, label: parts.join(an.sep), n: 0, sum: 0, cnt: 0 }));
      gr.n++;
      const x = vc >= 0 ? row.v[vc] : null;
      if (typeof x === "number" && isFinite(x)) {
        gr.sum += x;
        gr.cnt++;
      }
    });
    const val = (gr) =>
      an.agg === "count" ? gr.n : an.agg === "sum" ? (gr.cnt ? gr.sum : null) : gr.cnt ? gr.sum / gr.cnt : null;
    let gs = [...m.values()].filter((gr) => val(gr) !== null);
    if (!gs.length) return { msg: "The selected value column has no numeric values in these rows." };
    const total = gs.length;
    const firstIsDate = data.columns[gc[0]].type === "date";
    const byKey = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    gs.sort((a, b) => Math.abs(val(b)) - Math.abs(val(a)));
    let shown = gs.slice(0, an.topN);
    const rest = gs.slice(an.topN);
    if (firstIsDate) shown.sort(byKey);
    const keys = shown.map((gr) => gr.parts);
    if (rest.length) {
      shown = shown.concat(
        rest.reduce((o, gr) => ({ ...o, n: o.n + gr.n, sum: o.sum + gr.sum, cnt: o.cnt + gr.cnt }), {
          label: "Other (" + rest.length + " groups)",
          n: 0,
          sum: 0,
          cnt: 0,
        }),
      );
      keys.push(null);
    }
    const st = columnStats(data, idx, vc);
    return {
      labels: shown.map((gr) => gr.label),
      vals: shown.map(val),
      keys,
      total,
      rest: rest.length,
      sum: st.sum,
      cnt: st.cnt,
    };
  }

  P.core.aggregate = { aggregate, columnStats, groupPart, monthKey };
})(globalThis);
