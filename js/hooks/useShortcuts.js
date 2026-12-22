/* Global keyboard shortcuts. Ignored while typing in a field.
   /  focus first search box    1-4  switch page    ?  show help */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { useEffect } = React;
  P.hooks.useShortcuts = function useShortcuts({ enabled, pages, dispatch, onHelp }) {
    useEffect(() => {
      const onKey = (e) => {
        const t = e.target;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
        if (!enabled) return;
        if (e.key === "?") return onHelp();
        const n = +e.key;
        if (n >= 1 && n <= pages.length) return dispatch({ type: "page", page: pages[n - 1] });
        if (e.key === "/") {
          e.preventDefault();
          dispatch({ type: "page", page: "data" });
          setTimeout(() => {
            const el = document.querySelector("[data-search]");
            el && el.focus();
          }, 50);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [enabled, pages, onHelp]);
  };
})(globalThis);
