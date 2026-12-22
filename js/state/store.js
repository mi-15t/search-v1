/* React binding for the reducer: Provider + useStore().
   Also owns persistence (column choices, ui -> localStorage) and the derived values
   every page needs (ci = column index, list = filtered/sorted row indexes). */
(function (g) {
  "use strict";
  const P = g.SEARCH;
  const { useReducer, useEffect, useMemo, useContext, createContext } = React;
  const h = P.h;
  const { K } = P.config;
  const { jset } = P.services.storage;
  const { init, reducer } = P.state.reducer;
  const { columnIndex, queryRows } = P.core.filter;
  const Ctx = createContext(null);

  function Provider({ children }) {
    const [state, dispatch] = useReducer(reducer, null, init);
    const { data, cfg, an, view, ui, msg } = state;

    useEffect(() => jset(K.ui, ui), [ui]);
    useEffect(() => {
      if (data) jset(K.set, { ...cfg, analysis: an });
    }, [cfg, an, data]);
    useEffect(() => {
      if (!msg) return;
      const t = setTimeout(() => dispatch({ type: "msg", msg: "" }), 6000);
      return () => clearTimeout(t);
    }, [msg]);

    const ci = useMemo(() => (data ? columnIndex(data) : {}), [data]);
    const list = useMemo(
      () => (data ? queryRows(data, cfg, view, ci) : []),
      [data, ci, cfg, view.filters, view.vf, view.mf, view.sort],
    );
    const value = useMemo(
      () => ({ state, dispatch, ci, list }),
      [state, ci, list],
    );
    return h`<${Ctx.Provider} value=${value}>${children}<//>`;
  }
  const useStore = () => useContext(Ctx);
  P.state.store = { Provider, useStore };
})(globalThis);
