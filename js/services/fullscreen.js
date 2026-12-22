/* Fullscreen API wrapper (kiosk mode). */
(function (g) {
  "use strict";
  const d = document;
  const isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  /** Toggle fullscreen. Resolves to an error message string, or null on success. */
  async function toggle() {
    if (isFull()) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      return null;
    }
    const r = d.documentElement;
    const fn = r.requestFullscreen || r.webkitRequestFullscreen;
    if (!fn) return "Kiosk mode needs fullscreen, which this browser does not support.";
    try {
      await fn.call(r);
      return null;
    } catch (e) {
      return "Fullscreen was blocked by the browser.";
    }
  }
  g.SEARCH.services.fullscreen = { isFull, toggle };
})(globalThis);
