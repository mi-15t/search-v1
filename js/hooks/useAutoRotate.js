/* In kiosk mode, cycle through boards every N seconds (for a wall display or TV). */
(function (g) {
  "use strict";
  const { useEffect } = React;
  g.SEARCH.hooks.useAutoRotate = function useAutoRotate(active, seconds, pages, dispatch) {
    useEffect(() => {
      if (!active) return;
      const t = setInterval(() => dispatch({ type: "nextPage", pages }), seconds * 1000);
      return () => clearInterval(t);
    }, [active, seconds]);
  };
})(globalThis);
