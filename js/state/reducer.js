/* App state: ONE reducer, plain-object actions. Pure (no React, no storage).
   Actions:
     busy {busy} | error {err} | msg {msg} | page {page} | nextPage {pages}
     loaded {data, file, sheet, cfg, an}   a file/sheet finished parsing (resets the table view)
     cfg {cfg} | an {an} | view {patch} | viewReset
     ui {patch} */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { K, defAn, defView, defUi } = P.config;
  const { jget } = P.services.storage;

  function init() {
    const saved = jget(K.set, {});
    return {
      data: null,
      file: null, // { name, sheetNames }
      sheet: "",
      err: "",
      busy: false,
      msg: "",
      page: "data",
      cfg: { visible: saved.visible || null, search: saved.search || null },
      an: { ...defAn(), ...(saved.analysis || {}) },
      view: defView(),
      ui: { ...defUi(), ...jget(K.ui, {}) },
    };
  }

  function reducer(s, a) {
    switch (a.type) {
      case "busy": return { ...s, busy: a.busy };
      case "error": return { ...s, err: a.err, busy: false };
      case "msg": return { ...s, msg: a.msg };
      case "page": return { ...s, page: a.page };
      case "nextPage": {
        const i = a.pages.indexOf(s.page);
        return { ...s, page: a.pages[(i + 1) % a.pages.length] };
      }
      case "loaded":
        return { ...s, data: a.data, file: a.file, sheet: a.sheet, cfg: a.cfg, an: a.an, view: defView(), err: "", busy: false };
      case "cfg": return { ...s, cfg: a.cfg };
      case "an": return { ...s, an: a.an };
      case "view": return { ...s, view: { ...s.view, ...a.patch } };
      case "viewReset": return { ...s, view: defView() };
      case "ui": return { ...s, ui: { ...s.ui, ...a.patch } };
      default: return s;
    }
  }
  P.state.reducer = { init, reducer };
})(globalThis);
