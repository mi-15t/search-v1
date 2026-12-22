(function (g) {
  "use strict";
  const h = g.SEARCH.h;
  /** page/pages are 1-based. start = index of the first shown row, count = rows on this page. */
  g.SEARCH.components.Pager = ({ page, pages, total, start, count, onPage }) => h`<div className="pager">
    <button disabled=${page <= 1} onClick=${() => onPage(1)}>First</button>
    <button disabled=${page <= 1} onClick=${() => onPage(page - 1)}>Previous</button>
    <span>${total ? "Rows " + (start + 1).toLocaleString() + "–" + (start + count).toLocaleString() + " (page " + page + " of " + pages + ")" : "No rows"}</span>
    <button disabled=${page >= pages} onClick=${() => onPage(page + 1)}>Next</button>
    <button disabled=${page >= pages} onClick=${() => onPage(pages)}>Last</button>
  </div>`;
})(globalThis);
