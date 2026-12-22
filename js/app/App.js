/* Composition root: wires store + hooks + pages. Keep this file thin; logic belongs in hooks/core. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useRef } = React;
  const { PAGES, LIMITS } = P.config;
  const { Provider, useStore } = P.state.store;
  const { Sidebar, Topbar, DropZone } = P.app;
  const { Toast, Modal } = P.components;
  const F = P.features;
  const PAGE_IDS = PAGES.map((p) => p.id);


  function Help({ onClose }) {
    const rows = [
      ["/", "Search (opens Data View)"],
      ["1 – 2", "Data View · Analyze"],
      ["j / k", "Next / previous record while a record is open"],
      ["?", "This help"],
      ["Esc", "Close dialog or drawer"],
    ];
    return h`<${Modal} title="Keyboard shortcuts" onClose=${onClose}><dl className="fields">${rows.map((r) => h`<div key=${r[0]}><dt><kbd>${r[0]}</kbd></dt><dd>${r[1]}</dd></div>`)}</dl><//>`;
  }

  function Main() {
    const { state, dispatch, ci, list, } = useStore();
    const { data, file, sheet, err, busy, page, cfg, an, view, ui, msg } = state;
    const fileIn = useRef();
    const [over, setOver] = useState(false);
    const [help, setHelp] = useState(false);
    const [rotate, setRotate] = useState(false);

    P.hooks.useTheme(ui);
    const [kiosk, toggleKiosk] = P.hooks.useKiosk(dispatch);
    P.hooks.useAutoRotate(kiosk && rotate, LIMITS.kioskSeconds, ["data", "analyze"], dispatch);
    P.hooks.useShortcuts({
      enabled: !!data && !help,
      pages: PAGE_IDS,
      dispatch,
      onHelp: () => setHelp(true),
    });
    const { onFile, changeSheet } = P.hooks.useDataset(state, dispatch);

    const setView = (patch) => dispatch({ type: "view", patch });
    const goto = (p) => dispatch({ type: "page", page: p });
    // Analyze -> Data View: show exactly the records behind the clicked bar (set, never toggle off).
    const drill = (col, type, key) => {
      setView(
        type === "date"
          ? { mf: { ...view.mf, [col]: key }, page: 1 }
          : { vf: { ...view.vf, [col]: new Set([key === "(blank)" ? "" : key]) }, page: 1 },
      );
      goto("data");
    };
    return h`<div className=${"app" + (ui.side ? "" : " nosb")}
        onDragOver=${(e) => {
          e.preventDefault();
          setOver(true);
        }} onDragLeave=${() => setOver(false)}
        onDrop=${(e) => {
          e.preventDefault();
          setOver(false);
          onFile(e.dataTransfer.files[0]);
        }}>
      <${Sidebar} page=${page} setPage=${(p) => dispatch({ type: "page", page: p })} hasData=${!!data} onHelp=${() => setHelp(true)} />
      <main>
        <${Topbar} ui=${ui} setUi=${(patch) => dispatch({ type: "ui", patch })} file=${file} sheet=${sheet} changeSheet=${changeSheet}
          pickFile=${() => fileIn.current.click()} data=${data}
          toggleKiosk=${toggleKiosk} kiosk=${kiosk} />
        <input ref=${fileIn} type="file" accept=".xlsx,.xlsm,.xls" hidden onChange=${(e) => {
          onFile(e.target.files[0]);
          e.target.value = "";
        }} />
        ${err && h`<div className="card err" role="alert">${err}</div>`}
        ${(!data || busy) && h`<${DropZone} busy=${busy} over=${over} pick=${() => fileIn.current.click()} />`}
        ${data && !busy && page === "data" && h`<${F.DataView} data=${data} cfg=${cfg} setCfg=${(c) => dispatch({ type: "cfg", cfg: c })} ci=${ci} view=${view} setView=${setView} list=${list} fileName=${data.name} />`}
        ${data && !busy && page === "analyze" && h`<${F.Analyze} data=${data} ci=${ci} an=${an} setAn=${(a) => dispatch({ type: "an", an: a })} list=${list} theme=${ui.theme} view=${view} setView=${setView} onDrill=${drill} />`}
      </main>
      ${
        kiosk &&
        h`<div className="kiosk-controls">
        <button aria-pressed=${rotate} onClick=${() => setRotate(!rotate)}>${rotate ? "⏸ Auto-rotate on" : "▶ Auto-rotate off"}</button>
        <button onClick=${toggleKiosk}>Exit kiosk (Esc)</button></div>`
      }
      <${Toast} msg=${msg} onClose=${() => dispatch({ type: "msg", msg: "" })} />
      ${help && h`<${Help} onClose=${() => setHelp(false)} />`}
    </div>`;
  }
  P.app.App = () => h`<${Provider}><${Main} /><//>`;
})(globalThis);
