/* Data View page: filter chips, sortable/searchable table, paging, row drawer, column menu, Excel export. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useCallback } = React;
  const { Highlight: Hl, Pager, Menu, DebouncedInput, Icon } = P.components;
  const { ValueFilter, FilterChips, RowDrawer } = P.features;
  const { exportRows } = P.core.exportXlsx;
  const { toggleColumn, bulkColumns } = P.core.columns;
  const SEARCH_ICON = "M21 21l-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z";

  function DataView({ data, cfg, setCfg, ci, view, setView, list, fileName }) {
    const [openPos, setOpenPos] = useState(null); // position inside `list` of the record shown in the drawer
    const [scope, setScope] = useState("visible");
    const [note, setNote] = useState("");
    const names = data.columns.map((c) => c.name);
    const vis = data.columns
      .map((c, i) => (cfg.visible.includes(c.name) ? i : -1))
      .filter((i) => i >= 0);
    const pages = Math.max(1, Math.ceil(list.length / view.pageSize));
    const page = Math.min(view.page, pages),
      start = (page - 1) * view.pageSize;
    const slice = list.slice(start, start + view.pageSize);
    const nFilters =
      cfg.search.filter((n) => (view.filters[n] || "").trim()).length +
      Object.keys(view.vf).length +
      Object.keys(view.mf || {}).length;
    const sortBy = (n) => {
      const s = view.sort;
      setView({
        sort:
          s.col !== n
            ? { col: n, dir: "asc" }
            : s.dir === "asc"
              ? { col: n, dir: "desc" }
              : { col: null, dir: "asc" },
        page: 1,
      });
    };
    const exportXlsx = () => {
      if (!list.length) return setNote("Nothing to export: no rows match.");
      const cols = scope === "all" ? data.columns.map((_, i) => i) : vis;
      setNote(exportRows(data, list, cols, fileName));
    };
    const nav = useCallback(
      (d) => setOpenPos((p) => (p === null ? p : Math.max(0, Math.min(list.length - 1, p + d)))),
      [list],
    );
    const columnsMenu = h`<${Menu} label=${h`<span>Columns <span className="status">${cfg.visible.length}/${names.length}</span></span>`} title="Choose which columns to show and search">
      <div className="menu-title">Show in table · searchable</div>
      <div className="toolbar" style=${{ margin: "0 0.65rem 0.4rem" }}>
        <button onClick=${() => setCfg(bulkColumns(cfg, names, "table", true))}>All</button>
        <button onClick=${() => setCfg(bulkColumns(cfg, names, "table", false))}>None</button>
      </div>
      ${data.columns.map((c) => h`<div className="colrow" key=${c.name}>
        <label><input type="checkbox" checked=${cfg.visible.includes(c.name)} onChange=${(e) => setCfg(toggleColumn(cfg, "table", c.name, e.target.checked))} /><span className="lb" title=${c.name}>${c.name}</span></label>
        <button className=${"icon" + (cfg.search.includes(c.name) ? " on" : "")} aria-pressed=${cfg.search.includes(c.name)} title=${"Make " + c.name + " searchable"} aria-label=${"Searchable: " + c.name}
          onClick=${() => setCfg(toggleColumn(cfg, "search", c.name, !cfg.search.includes(c.name)))}><${Icon} d=${SEARCH_ICON} size=${14} /></button>
      </div>`)}
    <//>`;
    return h`<section>
      <header className="page-head"><h1>Data View</h1><p className="status">Click a row to see every column. Press <kbd>/</kbd> to search.</p></header>
      <${FilterChips} cfg=${cfg} view=${view} setView=${setView} />
      <div className="result-bar">
        <strong>${list.length.toLocaleString()} matching of ${data.rows.length.toLocaleString()} records</strong>
        <span className="grow"></span>
        ${columnsMenu}
        <label>Rows per page <select value=${view.pageSize} onChange=${(e) => setView({ pageSize: +e.target.value, page: 1 })}>${[10, 25, 50, 100].map((n) => h`<option key=${n}>${n}</option>`)}</select></label>
        <label>Export <select value=${scope} onChange=${(e) => setScope(e.target.value)}><option value="visible">Table columns</option><option value="all">All columns</option></select></label>
        <button type="button" onClick=${exportXlsx}>Export filtered rows to Excel</button>
        <span className="status" role="status">${note}</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr>${vis.map((c) => {
            const n = data.columns[c].name,
              on = view.sort.col === n;
            return h`<th key=${c} className=${data.columns[c].type === "number" ? "num" : ""} aria-sort=${on ? (view.sort.dir === "asc" ? "ascending" : "descending") : "none"}>
              <button type="button" className="sort" onClick=${() => sortBy(n)}>${n}${on ? (view.sort.dir === "asc" ? " ▲" : " ▼") : ""}</button>
              <div className="thf">
                ${cfg.search.includes(n) && h`<${DebouncedInput} type="text" placeholder="Search" data-search aria-label=${"Search " + n} value=${view.filters[n] || ""} onCommit=${(v) => setView({ filters: { ...view.filters, [n]: v }, page: 1 })} />`}
                <${ValueFilter} data=${data} c=${c} set=${view.vf[n]} onChange=${(
                  s,
                ) => {
                  const vf = { ...view.vf };
                  s ? (vf[n] = s) : delete vf[n];
                  setView({ vf, page: 1 });
                }} />
              </div>
            </th>`;
          })}</tr></thead>
          <tbody>${slice.map(
            (i, k) =>
              h`<tr key=${i} className="clickable" tabIndex="0" aria-label=${"Open record " + (i + 1)}
                onClick=${() => setOpenPos(start + k)}
                onKeyDown=${(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpenPos(start + k))}>${vis.map((c) => {
                const n = data.columns[c].name;
                return h`<td key=${c} className=${data.columns[c].type === "number" ? "num" : ""}><div className="cell" title=${data.rows[i].s[c]}><${Hl} text=${data.rows[i].s[c]} q=${cfg.search.includes(n) ? view.filters[n] : ""} /></div></td>`;
              })}</tr>`,
          )}</tbody>
        </table>
      </div>
      ${!list.length && h`<div className="empty">${nFilters ? "No records match the current filters." : "The dataset has no records."}</div>`}
      <${Pager} page=${page} pages=${pages} total=${list.length} start=${start} count=${slice.length} onPage=${(p) => setView({ page: p })} />
      ${openPos !== null && list[openPos] !== undefined && h`<${RowDrawer} data=${data} i=${list[openPos]} pos=${openPos} total=${list.length} onNav=${nav} onClose=${() => setOpenPos(null)} />`}
    </section>`;
  }
  P.features.DataView = DataView;
})(globalThis);
