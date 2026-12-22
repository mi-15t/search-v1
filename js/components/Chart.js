/* ECharts wrappers. EChart = generic host; Chart (ranked bars) = ready-made option.
   Colours come from CSS variables at draw time, so charts follow light/dark automatically.
   The chart can be clickable: onSelect(index) opens the matching records. */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const h = P.h;
  const { useEffect, useMemo, useRef } = React;
  const { fmt, fmtCompact } = P.core.text;

  function colors() {
    const cs = getComputedStyle(document.documentElement),
      v = (n) => cs.getPropertyValue(n).trim();
    return {
      ink: v("--ink"), muted: v("--muted"), line: v("--line"), accent: v("--accent"), card: v("--card"), other: v("--other"),
      palette: [1, 2, 3, 4, 5, 6].map((i) => v("--c" + i)),
    };
  }
  /** Tooltips are HTML, and labels come from the user's Excel file: always escape them. */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /** build(colors) -> ECharts option. Keep `build` memoised so the chart only redraws on real changes.
   *  setup(chart) -> optional cleanup; runs once, right after the chart is created (attach events there). */
  function EChart({ build, theme, height, setup, clickable }) {
    const el = useRef(),
      ch = useRef(),
      setupRef = useRef(setup);
    setupRef.current = setup;
    useEffect(() => {
      ch.current = echarts.init(el.current);
      const off = setupRef.current ? setupRef.current(ch.current) : null;
      const ro = new ResizeObserver(() => ch.current && ch.current.resize());
      ro.observe(el.current);
      return () => {
        ro.disconnect();
        off && off();
        ch.current.dispose();
      };
    }, []);
    useEffect(() => {
      ch.current.setOption(build(colors()), true);
      ch.current.resize();
    }, [build, theme]);
    return h`<div ref=${el} className="echart" style=${{ height, cursor: clickable ? "pointer" : "default" }}></div>`;
  }

  /** Ranked horizontal bars. onSelect(index): click a bar or its label; "Other (…)" is never selectable. */
  function Chart({ labels, vals, theme, onSelect }) {
    const ref = useRef({});
    ref.current = { labels, onSelect };
    const isOther = (l) => /^Other \(/.test(l);
    const build = useMemo(
      () => (c) => ({
        aria: { enabled: true },
        animationDuration: 350,
        grid: { left: 4, right: 70, top: 4, bottom: 4, containLabel: true },
        tooltip: {
          trigger: "axis", axisPointer: { type: "shadow" },
          formatter: (ps) => {
            const p = ps[0];
            return esc(p.name) + "<br/><b>" + fmt(p.value) + "</b>" +
              (onSelect && !isOther(p.name) ? '<br/><span style="opacity:.65">Click to filter</span>' : "");
          },
        },
        xAxis: { type: "value", axisLabel: { color: c.muted, formatter: fmtCompact }, splitLine: { lineStyle: { color: c.line } } },
        yAxis: { type: "category", inverse: true, data: labels, triggerEvent: !!onSelect, axisLine: { show: false }, axisTick: { show: false },
          axisLabel: { color: c.ink, width: 220, overflow: "truncate" } },
        series: [{
          type: "bar", barMaxWidth: 20, cursor: onSelect ? "pointer" : "default",
          data: vals.map((v, i) => ({
            value: v,
            itemStyle: {
              color: isOther(labels[i]) ? c.other : c.accent,
              borderRadius: [0, 5, 5, 0],
            },
          })),
          label: {
            show: true, position: "right", color: c.muted, fontSize: 12,
            formatter: (p) => fmt(p.value),
          },
        }],
      }),
      [labels, vals, !!onSelect],
    );
    const setup = (chart) => {
      const click = (p) => {
        const { labels: L, onSelect: cb } = ref.current;
        if (!cb) return;
        const i = p.componentType === "yAxis" ? L.indexOf(p.value) : p.dataIndex;
        if (i >= 0 && !isOther(L[i])) cb(i);
      };
      chart.on("click", click);
      return () => chart.off("click", click);
    };
    return h`<${EChart} build=${build} theme=${theme} setup=${setup} clickable=${!!onSelect} height=${Math.max(240, labels.length * 34 + 30)} />`;
  }

  Object.assign(P.components, { EChart, Chart });
})(globalThis);
