/* Parse one worksheet into a typed dataset. Pure; also runs inside the Web Worker. */
(function (g) {
  "use strict";
  const P = g.SEARCH;

  function parseSheet(wb, name) {
    const ws = wb.Sheets[name];
    const o = { header: 1, defval: null, blankrows: false };
    const S = XLSX.utils.sheet_to_json(ws, { ...o, raw: false, defval: "" });
    const V = XLSX.utils.sheet_to_json(ws, { ...o, raw: true });
    if (S.length < 2)
      throw new Error(
        'Sheet "' + name + '" needs a header row and at least one data row.',
      );
    const w = S.reduce((m, r) => Math.max(m, r.length), 0);
    const hd = S[0].map((x) => String(x).trim()),
      body = S.slice(1);
    const keep = [];
    for (let c = 0; c < w; c++)
      if (hd[c] || body.some((r) => r[c] !== "" && r[c] != null)) keep.push(c);
    const used = new Set();
    const names = keep.map((c) => {
      const base = hd[c] || "Column " + (c + 1);
      let nm = base,
        k = 2;
      while (used.has(nm.toLowerCase())) nm = base + " (" + k++ + ")";
      used.add(nm.toLowerCase());
      return nm;
    });
    const rows = body.map((r, i) => ({
      s: keep.map((c) => String(r[c] == null ? "" : r[c]).trim()),
      v: keep.map((c) => {
        const x = (V[i + 1] || [])[c];
        return x === undefined || x === "" ? null : x;
      }),
    }));
    const columns = names.map((nm, c) => {
      let n = 0,
        nums = 0,
        dates = 0;
      rows.forEach((r) => {
        const v = r.v[c];
        if (v === null) return;
        n++;
        if (typeof v === "number") nums++;
        else if (v instanceof Date) dates++;
      });
      return {
        name: nm,
        type:
          n && dates / n >= 0.9
            ? "date"
            : n && nums / n >= 0.9
              ? "number"
              : "text",
      };
    });
    return { columns, rows };
  }

  P.core.sheet = { parseSheet };
})(globalThis);
