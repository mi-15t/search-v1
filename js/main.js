/* Entry point: migrate stored settings, mount the app. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  P.services.storage.migrate();
  ReactDOM.createRoot(document.getElementById("root")).render(P.h`<${P.app.App} />`);
})(globalThis);
