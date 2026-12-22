/* Right-hand drawer with every column of one row (including hidden ones) + copy.
   Previous / next walk through the CURRENT results (j / k or the arrow keys), so a long list can be reviewed
   record by record without closing the drawer. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useEffect } = React;
  function RowDrawer({ data, i, pos, total, onNav, onClose }) {
    const [note, setNote] = useState("");
    const row = data.rows[i];
    useEffect(() => {
      const key = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest && e.target.closest("input,textarea,select")) return;
        if (e.key === "j" || e.key === "ArrowDown") (e.preventDefault(), onNav(1));
        else if (e.key === "k" || e.key === "ArrowUp") (e.preventDefault(), onNav(-1));
      };
      document.addEventListener("keydown", key);
      return () => document.removeEventListener("keydown", key);
    }, [onNav]);
    useEffect(() => setNote(""), [i]);
    const copy = async () => {
      const text = data.columns.map((c, k) => c.name + "\t" + row.s[k]).join("\n");
      setNote((await P.services.clipboard.copy(text)) ? "Copied." : "Copy failed.");
    };
    return h`<${P.components.Modal} title=${"Record #" + (i + 1)} onClose=${onClose} side=${true}>
      <div className="toolbar">
        <button aria-label="Previous record" disabled=${pos <= 0} onClick=${() => onNav(-1)}>↑ Prev</button>
        <button aria-label="Next record" disabled=${pos >= total - 1} onClick=${() => onNav(1)}>Next ↓</button>
        <span className="status">${(pos + 1).toLocaleString()} of ${total.toLocaleString()} <kbd>j</kbd> <kbd>k</kbd></span>
      </div>
      <div className="toolbar"><button onClick=${copy}>Copy all fields</button><span className="status" role="status">${note}</span></div>
      <dl className="fields sel">${data.columns.map((c, k) => h`<div key=${c.name}><dt>${c.name}</dt><dd>${row.s[k] || "—"}</dd></div>`)}</dl>
    <//>`;
  }
  P.features.RowDrawer = RowDrawer;
})(globalThis);
