/* Namespace bootstrap. MUST load first.
   Every module attaches itself to window.SEARCH (or self.SEARCH inside the worker).
   Layers (dependency direction ->):  features -> components/hooks/state -> services -> core -> config */
(function (g) {
  "use strict";
  const P = (g.SEARCH = g.SEARCH || {});
  ["config", "core", "services", "state", "hooks", "components", "features", "app"].forEach(
    (k) => (P[k] = P[k] || {}),
  );
  if (g.React && g.htm) P.h = g.htm.bind(g.React.createElement);
})(globalThis);
