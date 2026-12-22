/* Export filtered rows to an .xlsx download. Returns a status message. */
(function (g) {
  "use strict";
  function exportRows(data, list, cols, fileName) {
    const aoa = [cols.map((c) => data.columns[c].name)].concat(
      list.map((i) => cols.map((c) => data.rows[i].v[c])),
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa, { cellDates: true }), "Filtered");
    XLSX.writeFile(
      wb,
      fileName.replace(/\.[^.]+$/, "") + "_filtered_" + new Date().toISOString().slice(0, 10) + ".xlsx",
    );
    return "Exported " + list.length.toLocaleString() + " rows, " + cols.length + " columns.";
  }
  g.SEARCH.core.exportXlsx = { exportRows };
})(globalThis);
