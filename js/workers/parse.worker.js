/* Web Worker: reads the workbook and parses sheets off the main thread. */
importScripts(
  "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
  "../namespace.js",
  "../core/parse-sheet.js",
);
let wb = null;
self.onmessage = (e) => {
  const m = e.data;
  try {
    if (m.type === "open") {
      wb = XLSX.read(m.buf, { type: "array", cellDates: true });
      if (!wb.SheetNames.length) throw new Error("The workbook contains no worksheets.");
      self.postMessage({ id: m.id, ok: true, result: { sheetNames: wb.SheetNames } });
    } else if (m.type === "sheet") {
      self.postMessage({ id: m.id, ok: true, result: self.SEARCH.core.sheet.parseSheet(wb, m.name) });
    }
  } catch (err) {
    self.postMessage({ id: m.id, ok: false, error: err.message });
  }
};
