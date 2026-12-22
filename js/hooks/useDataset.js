/* File + sheet loading. Talks to services/excel-loader and dispatches results to the store. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { useRef } = React;
  P.hooks.useDataset = function useDataset(state, dispatch) {
    const latest = useRef(state);
    latest.current = state;
    const apply = async (sheetNames, name, fileName) => {
      const t = await P.services.excelLoader.parse(name);
      const d = { name: fileName, columns: t.columns, rows: t.rows };
      const s = latest.current;
      const r = P.core.settings.reconcile(s.cfg, s.an, d);
      dispatch({ type: "loaded", data: d, file: { name: fileName, sheetNames }, sheet: name, cfg: r.cfg, an: r.an });
    };
    const onFile = async (f) => {
      if (!f) return;
      dispatch({ type: "error", err: "" });
      dispatch({ type: "busy", busy: true });
      try {
        const { sheetNames } = await P.services.excelLoader.open(f);
        await apply(sheetNames, sheetNames[0], f.name);
      } catch (e) {
        dispatch({ type: "error", err: e.message });
      }
    };
    const changeSheet = async (n) => {
      const f = latest.current.file;
      try {
        await apply(f.sheetNames, n, f.name);
      } catch (e) {
        dispatch({ type: "error", err: e.message });
      }
    };
    return { onFile, changeSheet };
  };
})(globalThis);
