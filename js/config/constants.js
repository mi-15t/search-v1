/* Constants and factory defaults. No logic, no React. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const K = {
    set: "search:settings:v1",
    ui: "search:ui:v1",
    schema: "search:schema",
  };
  // Keys written by earlier builds. storage.migrate() copies them once so nobody loses saved settings.
  // Safe to delete this block (and importLegacy in services/storage.js) once old installs are gone.
  const LEGACY_KEYS = {
    "prpo2026:settings:v1": K.set,
    "prpo2026:ui:v1": K.ui,
  };
  const SCHEMA_VERSION = 1; // bump together with a migration in services/storage.js
  const SEPS = [" | ", " - ", " / ", " \u2192 ", " "];
  const LIMITS = { groupCols: 4, kioskSeconds: 30 };
  // icon = SVG path (24x24, stroke). Order here = order in the sidebar.
  const PAGES = [
    { id: "data", label: "Data View", icon: "M3 5h18v14H3zM3 10h18M9 5v14" },
    { id: "analyze", label: "Analyze", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
  ];
  const defAn = () => ({ groups: null, sep: " | ", agg: "count", value: "", topN: 10, useFilters: true });
  // filters = text per column; vf = picked values per column; mf = picked month ("YYYY-MM") per date column
  const defView = () => ({ filters: {}, vf: {}, mf: {}, sort: { col: null, dir: "asc" }, page: 1, pageSize: 25 });
  const systemTheme = () =>
    typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  // first visit follows the operating system; the choice the user makes afterwards is saved and wins
  const defUi = () => ({ side: true, theme: systemTheme(), density: "comfortable" });
  P.config = { K, LEGACY_KEYS, SCHEMA_VERSION, SEPS, LIMITS, PAGES, defAn, defView, defUi };
})(globalThis);
