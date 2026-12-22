/* Highlights the search text inside a cell (accent-insensitive). */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { norm } = P.core.text;

  function Highlight({ text, q }) {
    const n = q ? norm(q.trim()) : "";
    if (!n || norm(text).length !== text.length) return text;
    const t = norm(text),
      out = [];
    let p = 0,
      i,
      k = 0;
    while ((i = t.indexOf(n, p)) !== -1) {
      if (i > p) out.push(text.slice(p, i));
      out.push(h`<mark key=${k++}>${text.slice(i, i + n.length)}</mark>`);
      p = i + n.length;
    }
    out.push(text.slice(p));
    return out;
  }
  P.components.Highlight = Highlight;
})(globalThis);
