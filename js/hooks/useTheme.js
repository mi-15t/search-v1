/* Mirror ui.theme / ui.density onto <html>/<body>. Layout effect: runs BEFORE chart effects,
   so charts always read the new theme colours. */
(function (g) {
  "use strict";
  const { useLayoutEffect } = React;
  g.SEARCH.hooks.useTheme = function useTheme(ui) {
    useLayoutEffect(() => {
      document.documentElement.dataset.theme = ui.theme;
      document.documentElement.dataset.density = ui.density;
    }, [ui.theme, ui.density]);
  };
})(globalThis);
