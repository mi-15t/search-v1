/* Per-column value picker (popover with search + checkboxes). */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useEffect, useMemo, useRef } = React;
  const { norm } = P.core.text;
  const { distinct } = P.core.filter;

  function ValueFilter({ data, c, set, onChange }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState("");
    const [pos, setPos] = useState({ left: 0, top: 0 });
    const btn = useRef(),
      pop = useRef();
    const all = useMemo(() => (open ? distinct(data, c) : []), [open, data, c]);
    useEffect(() => {
      if (!open) return;
      const down = (e) => {
        if (!pop.current.contains(e.target) && !btn.current.contains(e.target))
          setOpen(false);
      };
      const key = (e) => e.key === "Escape" && setOpen(false);
      document.addEventListener("mousedown", down);
      document.addEventListener("keydown", key);
      return () => {
        document.removeEventListener("mousedown", down);
        document.removeEventListener("keydown", key);
      };
    }, [open]);
    const toggle = () => {
      if (!open) {
        const r = btn.current.getBoundingClientRect();
        setPos({
          left: Math.max(8, Math.min(r.left, innerWidth - 270)),
          top: Math.max(8, Math.min(r.bottom + 4, innerHeight - 340)),
        });
        setQ("");
      }
      setOpen(!open);
    };
    const nq = norm(q.trim());
    const match = all.filter(
      (e) => !nq || norm(e.key || "(blank)").includes(nq),
    );
    const sel = set || new Set();
    const flip = (k, on) => {
      const s = new Set(sel);
      on ? s.add(k) : s.delete(k);
      onChange(s.size ? s : null);
    };
    const pick = () => {
      const s = new Set(sel);
      match.forEach((e) => s.add(e.key));
      if (s.size) onChange(s);
    };
    return h`<span>
      <button ref=${btn} type="button" className=${"icon" + (sel.size ? " on" : "")} title="Pick values" onClick=${toggle}>▾${sel.size ? h`<b className="badge">${sel.size}</b>` : null}</button>
      ${
        open &&
        ReactDOM.createPortal(h`<div ref=${pop} className="vf" role="dialog" style=${{ left: pos.left, top: pos.top }}>
        <input type="search" autoFocus placeholder="Search values" value=${q} onChange=${(e) => setQ(e.target.value)} />
        <div className="toolbar" style=${{ margin: 0 }}>
          <button type="button" onClick=${pick}>Select all</button>
          <button type="button" onClick=${() => onChange(null)}>Clear all</button>
          <span className="status">${sel.size} of ${all.length}</span>
        </div>
        <ul>${match.slice(0, 300).map((e) => h`<li key=${e.key}><label><input type="checkbox" checked=${sel.has(e.key)} onChange=${(ev) => flip(e.key, ev.target.checked)} /><span className="lb" title=${e.key || "(Blank)"}>${e.key || "(Blank)"}</span><span className="n">${e.n}</span></label></li>`)}</ul>
        ${match.length > 300 && h`<p className="status">Showing first 300 of ${match.length}. Type to narrow.</p>`}
        ${!match.length && h`<p className="status">No values match.</p>`}
      </div>`, document.body)
      }
    </span>`;
  }
  P.features.ValueFilter = ValueFilter;
})(globalThis);
