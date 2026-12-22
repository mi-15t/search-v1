/* Excel loading. Parsing runs in a Web Worker (UI never freezes on big files).
   If workers are unavailable (e.g. opened from file://) it silently falls back to the main thread.
   API:  open(file) -> Promise<{ sheetNames }>     parse(sheetName) -> Promise<{ columns, rows }> */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  let worker = null,
    broken = false,
    mode = "main",
    localWb = null,
    seq = 0;
  const pending = new Map();

  function failWorker() {
    broken = true;
    pending.forEach((p) => p.rej(Object.assign(new Error("worker failed"), { fallback: true })));
    pending.clear();
    if (worker) worker.terminate();
    worker = null;
  }
  function ensureWorker() {
    if (broken || worker) return worker;
    try {
      worker = new Worker("js/workers/parse.worker.js");
      worker.onmessage = (e) => {
        const m = e.data,
          p = pending.get(m.id);
        if (!p) return;
        pending.delete(m.id);
        m.ok ? p.res(m.result) : p.rej(new Error(m.error));
      };
      worker.onerror = failWorker;
    } catch (e) {
      broken = true;
      worker = null;
    }
    return worker;
  }
  const call = (msg) =>
    new Promise((res, rej) => {
      const id = ++seq;
      pending.set(id, { res, rej });
      worker.postMessage({ ...msg, id });
    });

  async function open(file) {
    if (!/\.(xlsx|xlsm|xls)$/i.test(file.name))
      throw new Error("Please choose an Excel file (.xlsx, .xlsm or .xls).");
    const buf = await file.arrayBuffer();
    if (ensureWorker()) {
      try {
        const r = await call({ type: "open", buf });
        mode = "worker";
        return r;
      } catch (e) {
        if (!e.fallback) throw e;
      }
    }
    mode = "main";
    localWb = XLSX.read(buf, { type: "array", cellDates: true });
    if (!localWb.SheetNames.length) throw new Error("The workbook contains no worksheets.");
    return { sheetNames: localWb.SheetNames };
  }
  function parse(name) {
    if (mode === "worker") return call({ type: "sheet", name });
    return Promise.resolve().then(() => P.core.sheet.parseSheet(localWb, name));
  }
  P.services.excelLoader = { open, parse };
})(globalThis);
