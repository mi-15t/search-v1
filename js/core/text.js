/* Text and number helpers. Pure functions. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  /** Lower-case, strip Vietnamese/Latin diacritics, map đ -> d (accent-insensitive search). */
  const norm = (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const fmtCompact = (n) =>
    Math.abs(n) >= 1000
      ? n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })
      : fmt(n);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  /** "2024-03" -> "Mar 2024". Anything else is returned unchanged (so it is safe on any label). */
  const fmtMonth = (key) => {
    const m = /^(\d{4})-(\d{2})$/.exec(key);
    return m && MONTHS[+m[2] - 1] ? MONTHS[+m[2] - 1] + " " + m[1] : key;
  };
  /** 12.345 -> "12.3%" */
  const fmtPct = (n, digits = 1) => n.toFixed(digits) + "%";
  P.core.text = { norm, coll, fmt, fmtCompact, fmtMonth, fmtPct };
})(globalThis);
