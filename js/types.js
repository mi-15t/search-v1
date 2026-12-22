/* DOCUMENTATION ONLY (not loaded by index.html): shared data shapes.
   Point your editor at jsconfig.json and these typedefs give you autocompletion/type hints.

   @typedef {{ name: string, type: "text"|"number"|"date" }} Column
   @typedef {{ s: string[], v: (string|number|Date|null)[] }} Row   s = display strings, v = typed values
   @typedef {{ name: string, columns: Column[], rows: Row[] }} Dataset
   @typedef {{ visible: string[], search: string[] }} ColumnConfig
   @typedef {{ groups: string[], sep: string, agg: "count"|"sum"|"avg", value: string, topN: number, useFilters: boolean }} AnalyzeConfig
   @typedef {{ filters: Object<string,string>, vf: Object<string,Set<string>>, sort: {col:string|null, dir:"asc"|"desc"}, page: number, pageSize: number }} ViewState
*/
