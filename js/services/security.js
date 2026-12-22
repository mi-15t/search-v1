/* Level-1 deterrent only: blocks casual right-click / DevTools shortcuts / view-source.
   NOT real protection (anyone can open DevTools from the browser menu). Real protection =
   data never leaves the browser + strict CSP + SRI on libraries.
   The right-click block is intentional and kept on purpose (it is still allowed inside text fields).
   Reload (F5) and Save (Ctrl+S) are intentionally NOT blocked: they only hurt legitimate users. */
(function () {
  "use strict";
  var editable = function (t) {
    return t && t.closest && t.closest("input,textarea,select,[contenteditable]");
  };
  document.addEventListener("contextmenu", function (e) {
    if (!editable(e.target)) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });
  document.addEventListener(
    "keydown",
    function (e) {
      var k = (e.key || "").toLowerCase(),
        c = e.ctrlKey || e.metaKey;
      var devtools =
        e.key === "F12" ||
        (c && e.shiftKey && "ijc".indexOf(k) >= 0 && k.length === 1) ||
        (e.metaKey && e.altKey && "ijcu".indexOf(k) >= 0 && k.length === 1);
      var source = c && k === "u";
      if (devtools || source) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  /* Excel data is never stored, so a reload loses the loaded file: ask first, but only when data is shown. */
  window.addEventListener("beforeunload", function (e) {
    if (!window.SEARCH || !document.querySelector(".table-wrap, .kpis")) return;
    e.preventDefault();
    e.returnValue = ""; // the browser shows its own dialog; the text cannot be changed
  });
})();
