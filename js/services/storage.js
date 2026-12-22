/* localStorage wrapper. Settings only: Excel data is NEVER persisted.
   Add a migration here whenever the saved shape changes (and bump SCHEMA_VERSION). */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { K, LEGACY_KEYS, SCHEMA_VERSION } = P.config;
  const jget = (k, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  };
  const jset = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
  // MIGRATIONS[n] upgrades stored data from version n-1 to n. Example:
  //   2: () => { const s = jget(K.set, {}); s.search = s.search || null; jset(K.set, s); }
  const MIGRATIONS = {};
  /** One-time copy of settings saved under the old key names. Never overwrites newer data. */
  function importLegacy() {
    try {
      Object.keys(LEGACY_KEYS).forEach((oldKey) => {
        const val = localStorage.getItem(oldKey);
        if (val !== null && localStorage.getItem(LEGACY_KEYS[oldKey]) === null)
          localStorage.setItem(LEGACY_KEYS[oldKey], val);
      });
    } catch (e) {}
  }
  function migrate() {
    importLegacy();
    let v = jget(K.schema, null);
    if (v === null) return jset(K.schema, SCHEMA_VERSION);
    while (v < SCHEMA_VERSION && MIGRATIONS[v + 1]) {
      try {
        MIGRATIONS[v + 1]();
      } catch (e) {
        break;
      }
      jset(K.schema, ++v);
    }
  }
  P.services.storage = { jget, jset, migrate, importLegacy };
})(globalThis);
