/* Analyze page: group-by builder + bar chart. Computation lives in core/aggregate.js. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useMemo } = React;
  const { aggregate } = P.core.aggregate;
  const { fmt } = P.core.text;
  const { SEPS } = P.config;
  const { Chart, Kpi } = P.components;

  function Analyze({ data, ci, an, setAn, list, theme, view, setView, onDrill }) {
    const numeric = data.columns.filter((c) => c.type === "number");
    // memoised so the aggregation below really is cached (the original rebuilt this array every render)
    const idx = useMemo(() => (an.useFilters ? list : data.rows.map((_, i) => i)), [an.useFilters, list, data]);
    const res = useMemo(() => aggregate(data, idx, an, ci), [data, ci, an, idx]);
    const move = (k, d) => {
      const g = an.groups.slice();
      [g[k], g[k + d]] = [g[k + d], g[k]];
      setAn({ ...an, groups: g });
    };
    // One group column -> a bar/month can be clicked to open the matching records in Data View.
    const gcol = an.groups.length === 1 ? data.columns[ci[an.groups[0]]] : null;
    const drill = gcol && !res.msg && onDrill ? (i) => res.keys[i] && onDrill(gcol.name, gcol.type, res.keys[i][0]) : undefined;
    const aggName = {
      count: "Count of rows",
      sum: "Sum of " + an.value,
      avg: "Average of " + an.value,
    }[an.agg];
    return h`<section>
      <header className="page-head"><h1>Analyze</h1><p className="status">Group any columns, then count, sum or average a value.</p></header>
      <div className="kpis">
        <${Kpi} label="Total records" value=${data.rows.length.toLocaleString()} />
        <${Kpi} label="Matching Data View filters" value=${list.length.toLocaleString()} />
        <${Kpi} label="Rows analysed" value=${idx.length.toLocaleString()} />
        ${an.value && res.cnt ? h`<${Kpi} label=${"Sum of " + an.value} value=${fmt(res.sum)} /><${Kpi} label=${"Average of " + an.value} value=${fmt(res.sum / res.cnt)} />` : null}
      </div>
      <div className="card">
        <h2>Group by (combine headers)</h2>
        <p className="status">Add several columns to merge them into one label, e.g. Department | Supplier. Order matters.</p>
        ${an.groups.map(
          (n, k) => h`<div className="grp" key=${n}>
          <span>${k + 1}</span>
          <select value=${n} onChange=${(e) => setAn({ ...an, groups: an.groups.map((x, j) => (j === k ? e.target.value : x)) })}>${data.columns.map((c) => h`<option key=${c.name} value=${c.name} disabled=${an.groups.includes(c.name) && c.name !== n}>${c.name}${c.type === "date" ? " (by month)" : ""}</option>`)}</select>
          <button className="icon" disabled=${k === 0} aria-label="Move up" onClick=${() => move(k, -1)}>↑</button>
          <button className="icon" disabled=${k === an.groups.length - 1} aria-label="Move down" onClick=${() => move(k, 1)}>↓</button>
          <button className="icon" aria-label="Remove" onClick=${() => setAn({ ...an, groups: an.groups.filter((_, j) => j !== k) })}>×</button>
        </div>`,
        )}
        <div className="controls">
          <button disabled=${an.groups.length >= 4 || an.groups.length >= data.columns.length} onClick=${() => {
            const c =
              data.columns.find(
                (x) => !an.groups.includes(x.name) && x.type !== "number",
              ) || data.columns.find((x) => !an.groups.includes(x.name));
            c && setAn({ ...an, groups: [...an.groups, c.name] });
          }}>+ Add column</button>
          <label>Separator <select value=${an.sep} onChange=${(e) => setAn({ ...an, sep: e.target.value })}>${SEPS.map((s) => h`<option key=${s} value=${s}>${JSON.stringify(s.trim() || "space").replace(/"/g, "")}</option>`)}</select></label>
          <label>Aggregation <select value=${an.agg} onChange=${(e) => setAn({ ...an, agg: e.target.value })}><option value="count">Count</option><option value="sum" disabled=${!numeric.length}>Sum</option><option value="avg" disabled=${!numeric.length}>Average</option></select></label>
          <label>Value column <select value=${an.value} disabled=${an.agg === "count"} onChange=${(e) => setAn({ ...an, value: e.target.value })}><option value="">None</option>${numeric.map((c) => h`<option key=${c.name} value=${c.name}>${c.name}</option>`)}</select></label>
          <label>Show top <select value=${an.topN} onChange=${(e) => setAn({ ...an, topN: +e.target.value })}>${[5, 10, 20, 50].map((n) => h`<option key=${n}>${n}</option>`)}</select></label>
          <label><input type="checkbox" checked=${an.useFilters} onChange=${(e) => setAn({ ...an, useFilters: e.target.checked })} /> Use Data View filters</label>
        </div>
        ${res.msg ? h`<p className="status">${res.msg}</p>` : h`<h2>${aggName} by ${an.groups.join(" + ")}</h2><p className="status">${res.rest ? "Showing top " + an.topN + " of " + res.total + " groups; the rest are combined as Other." : res.total + " groups."}</p><${Chart} labels=${res.labels} vals=${res.vals} theme=${theme} onSelect=${drill} />${drill && h`<p className="status">Click a bar to open those records in Data View.</p>`}`}
      </div>
    </section>`;
  }
  P.features.Analyze = Analyze;
})(globalThis);
