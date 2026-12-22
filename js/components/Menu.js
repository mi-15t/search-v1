/* Dropdown menu. children: nodes, or (close) => nodes when an item should close the menu.
   Esc and click-outside close it. Items are plain <button className="item"> elements. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useEffect, useRef } = React;

  function Menu({ label, title, children, align }) {
    const [open, setOpen] = useState(false);
    const root = useRef();
    useEffect(() => {
      if (!open) return;
      const down = (e) => root.current && !root.current.contains(e.target) && setOpen(false);
      const key = (e) => e.key === "Escape" && (e.stopPropagation(), setOpen(false));
      document.addEventListener("mousedown", down);
      document.addEventListener("keydown", key);
      return () => {
        document.removeEventListener("mousedown", down);
        document.removeEventListener("keydown", key);
      };
    }, [open]);
    return h`<div className="menu" ref=${root}>
      <button type="button" aria-haspopup="true" aria-expanded=${open} title=${title} onClick=${() => setOpen(!open)}>${label}</button>
      ${open && h`<div className=${"menu-pop" + (align === "end" ? " end" : "")} role="menu">${typeof children === "function" ? children(() => setOpen(false)) : children}</div>`}
    </div>`;
  }
  P.components.Menu = Menu;
})(globalThis);
