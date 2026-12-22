/* Accessible dialogs: Modal. Esc / backdrop click closes. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useEffect, useRef } = React;

  const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])';

  const stack = []; // open dialogs, last = topmost: only that one reacts to Esc

  function Modal({ title, onClose, children, side }) {
    const box = useRef();
    useEffect(() => {
      stack.push(box);
      return () => void stack.splice(stack.indexOf(box), 1);
    }, []);
    useEffect(() => {
      const k = (e) => e.key === "Escape" && stack[stack.length - 1] === box && (e.stopImmediatePropagation(), onClose());
      document.addEventListener("keydown", k);
      return () => document.removeEventListener("keydown", k);
    }, [onClose]);
    // Focus management: move focus in, keep Tab inside, give focus back to what opened the dialog.
    useEffect(() => {
      const opener = document.activeElement;
      const el = box.current;
      if (!el.contains(document.activeElement)) (el.querySelector(FOCUSABLE) || el).focus();
      const trap = (e) => {
        if (e.key !== "Tab") return;
        const f = [...el.querySelectorAll(FOCUSABLE)];
        if (!f.length) return e.preventDefault();
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      };
      el.addEventListener("keydown", trap);
      return () => {
        el.removeEventListener("keydown", trap);
        opener && opener.focus && document.contains(opener) && opener.focus();
      };
    }, []);
    return h`<div className=${"overlay" + (side ? " side" : "")} onMouseDown=${(e) => e.target === e.currentTarget && onClose()}>
      <div ref=${box} tabIndex="-1" className=${side ? "drawer" : "modal"} role="dialog" aria-modal="true" aria-label=${title}>
        <div className="modal-head"><h2>${title}</h2><button className="ghost" aria-label="Close" onClick=${onClose}>×</button></div>
        ${children}
      </div>
    </div>`;
  }

  Object.assign(P.components, { Modal });
})(globalThis);
