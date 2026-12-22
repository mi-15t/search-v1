/* Text input that reports its value 200 ms after the user stops typing (or on Enter), so a 100k-row
   table is not re-filtered on every keystroke. `value` is the committed value; clearing it from
   outside (e.g. a filter chip) resets the box. Extra props go to the <input>. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useState, useEffect } = React;

  function DebouncedInput({ value, onCommit, delay = 200, ...rest }) {
    const [v, setV] = useState(value);
    useEffect(() => setV(value), [value]);
    useEffect(() => {
      if (v === value) return;
      const t = setTimeout(() => onCommit(v), delay);
      return () => clearTimeout(t);
    }, [v]);
    return h`<input ...${rest} value=${v} onChange=${(e) => setV(e.target.value)} onKeyDown=${(e) => e.key === "Enter" && v !== value && onCommit(v)} />`;
  }
  P.components.DebouncedInput = DebouncedInput;
})(globalThis);
