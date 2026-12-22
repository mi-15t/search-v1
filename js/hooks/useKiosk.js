/* Kiosk = fullscreen presentation mode. Returns [kiosk, toggle]. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { useState, useEffect } = React;
  P.hooks.useKiosk = function useKiosk(dispatch) {
    const [kiosk, setKiosk] = useState(false);
    useEffect(() => {
      const f = () => {
        const on = P.services.fullscreen.isFull();
        setKiosk(on);
        document.body.classList.toggle("kiosk", on);
      };
      document.addEventListener("fullscreenchange", f);
      document.addEventListener("webkitfullscreenchange", f);
      return () => {
        document.removeEventListener("fullscreenchange", f);
        document.removeEventListener("webkitfullscreenchange", f);
      };
    }, []);
    const toggle = async () => {
      const err = await P.services.fullscreen.toggle();
      if (err) dispatch({ type: "msg", msg: err });
    };
    return [kiosk, toggle];
  };
})(globalThis);
