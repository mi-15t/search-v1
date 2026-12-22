/* Copy text. Falls back to execCommand when the async API is unavailable (e.g. file://). */
(function (g) {
  "use strict";
  async function copy(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    t.remove();
    return ok;
  }
  g.SEARCH.services.clipboard = { copy };
})(globalThis);
