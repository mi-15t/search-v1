/* App chrome: Sidebar, Topbar, DropZone. Presentational only (all state arrives via props). */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { PAGES } = P.config;
  const { Icon, Menu } = P.components;

  function Sidebar({ page, setPage, hasData, onHelp }) {
    return h`<nav className="sidebar" aria-label="Main navigation">
      <div className="brand"><span className="logo">S</span><div>Search<small>Your Excel stays on this computer.</small></div></div>
      ${PAGES.map(
        (
          p,
          i,
        ) => h`<button key=${p.id} className=${"nav" + (page === p.id ? " cur" : "")} disabled=${!hasData} onClick=${() => setPage(p.id)} aria-current=${page === p.id ? "page" : undefined}>
        <${Icon} d=${p.icon} /><span>${p.label}</span><kbd>${i + 1}</kbd></button>`,
      )}
      <div className="side-foot"><button className="nav" onClick=${onHelp}><span className="q">?</span><span>Shortcuts</span></button></div>
    </nav>`;
  }

  /* Top bar: file and sheet on the left, View menu on the right.
     Theme, density and kiosk live in the View menu so the bar stays calm. */
  function Topbar(p) {
    const {
      ui, setUi, file, sheet, changeSheet, pickFile, data,
      toggleKiosk, kiosk,
    } = p;
    const radio = (on, label, run) =>
      h`<button type="button" role="menuitemradio" aria-checked=${on} className="item" onClick=${run}><span className="grow">${label}</span></button>`;
    return h`<div className="topbar" role="toolbar">
      <button onClick=${() => setUi({ side: !ui.side })} aria-expanded=${ui.side} aria-label="Show or hide the sidebar" title="Show or hide the sidebar">☰</button>
      <div className="chip">
        <span className="status">File</span><span className="fname" title=${data ? data.name : ""}>${data ? data.name : "none"}</span>
        ${file && file.sheetNames.length > 1 && h`<select aria-label="Worksheet" value=${sheet} onChange=${(e) => changeSheet(e.target.value)}>${file.sheetNames.map((n) => h`<option key=${n}>${n}</option>`)}</select>`}
        <button onClick=${pickFile}>${data ? "Change…" : "Choose…"}</button>
      </div>
      <span className="grow"></span>
      <${Menu} label="View ▾" title="Theme, density, kiosk" align="end">${(close) => h`
        <div className="menu-title">Theme</div>
        ${radio(ui.theme !== "dark", "Light", () => (setUi({ theme: "light" }), close()))}
        ${radio(ui.theme === "dark", "Dark", () => (setUi({ theme: "dark" }), close()))}
        <div className="menu-sep"></div>
        <div className="menu-title">Table density</div>
        ${radio(ui.density !== "compact", "Comfortable", () => (setUi({ density: "comfortable" }), close()))}
        ${radio(ui.density === "compact", "Compact", () => (setUi({ density: "compact" }), close()))}
        <div className="menu-sep"></div>
        <button type="button" role="menuitem" className="item" aria-pressed=${kiosk} onClick=${() => (toggleKiosk(), close())}><span className="grow">⛶ Kiosk (fullscreen)</span></button>
      `}<//>
    </div>`;
  }

  function DropZone({ busy, over, pick }) {
    if (busy)
      return h`<div className="drop" aria-busy="true"><h1>Reading workbook…</h1>
        <div className="skeleton" style=${{ height: 14, width: "60%", margin: "14px auto" }}></div>
        <div className="skeleton" style=${{ height: 14, width: "45%", margin: "10px auto" }}></div></div>`;
    return h`<div className=${"drop" + (over ? " over" : "")}>
      <h1>Open your Excel file</h1>
      <p>Drag and drop a .xlsx file here, or choose it from your computer.</p>
      <p className="status">First row = headers · one table per sheet · date, number and text columns are detected automatically. The file is read in this browser only and never uploaded.</p>
      <button className="primary" onClick=${pick}>Choose Excel file</button>
    </div>`;
  }
  Object.assign(P.app, { Sidebar, Topbar, DropZone });
})(globalThis);
