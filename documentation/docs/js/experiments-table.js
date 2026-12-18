// DataTables for the Experiments page (pages/Experiments.md).
// DataTables has no built-in filter bar, so this wires up our own.
// Resolution / Forcing / Components / Type / Deleted are real columns, hidden from view but still searchable,
// so the filter bar above the table can filter on them.

// "Copy datastore path" / "Copy output path" buttons (class exp-copy, path in data-copy).
// One listener on the document, so it keeps working across Material's instant navigation.
document.addEventListener('click', e => {
  const btn = e.target.closest('button.exp-copy');
  if (!btn) return;
  const path = btn.dataset.copy;
  const done = () => {
    const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = label; }, 1500);
  };
  // The Clipboard API needs HTTPS or localhost; otherwise show the path to copy by hand.
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(path).then(done, () => window.prompt('Copy this path:', path));
  } else {
    window.prompt('Copy this path:', path);
  }
});

document$.subscribe(() => {
  const tables = [...document.querySelectorAll('.exp-table table')];
  const bar = document.querySelector('.exp-filter');
  if (!tables.length || !bar) return;

  // The controls in the filter bar define the filters. Each one names the column it filters, which is
  // then hidden. To add a filter, add a column and a control to the page:
  //   <select data-filter="Column">                         rows equal to the chosen value ('' for any)
  //   <input type="checkbox" data-filter="Column" value>    one per value: rows equal to any ticked value
  //   <input type="checkbox" data-show="Column">            unticked: hides rows with a value in the column
  const search = bar.querySelector('[data-filter="search"]');
  const selects = [...bar.querySelectorAll('select[data-filter]')];
  const ticks = {};
  for (const el of bar.querySelectorAll('input[type="checkbox"][data-filter]')) (ticks[el.dataset.filter] ||= []).push(el);
  const shows = [...bar.querySelectorAll('input[type="checkbox"][data-show]')];
  const HIDDEN = [...selects.map(s => s.dataset.filter), ...Object.keys(ticks), ...shows.map(s => s.dataset.show)];
  const dts = tables.map(table => {
    const heads = [...table.tHead.rows[0].cells].map(th => th.textContent.trim());
    const col = name => heads.findIndex(h => h.startsWith(name));
    const newest = col('Date') >= 0 ? col('Date') : col('Model build');
    return new DataTable(table, {
      paging: false,
      autoWidth: false,
      order: newest >= 0 ? [[newest, 'desc']] : [],  // a table without either column keeps its own order
      columnDefs: [
        { targets: HIDDEN.map(col).filter(i => i >= 0), visible: false },
        { targets: [col('Date'), col('Model build')].filter(i => i >= 0), className: 'exp-nowrap' },
        { targets: '_all', orderSequence: ['asc', 'desc'] },  // no third 'unsorted' state
      ],
      layout: { topStart: 'info', topEnd: null, bottomStart: null, bottomEnd: null },
      language: { info: 'Showing _TOTAL_ of _MAX_ experiments', infoFiltered: '', infoEmpty: 'Showing 0 of _MAX_ experiments', zeroRecords: 'No matching experiments' },
    });
  });

  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ticked = els => els.filter(el => el.checked).map(el => el.value);
  // The search (a regular expression) for each hidden column; '' matches every row.
  function patterns() {
    const p = {};
    for (const s of selects) p[s.dataset.filter] = s.value ? `^${escape(s.value)}$` : '';
    for (const [name, els] of Object.entries(ticks)) {
      const on = ticked(els);
      // With nothing ticked, (?!) matches no rows.
      p[name] = on.length === els.length ? '' : on.length ? `^(${on.map(escape).join('|')})$` : '(?!)';
    }
    for (const s of shows) p[s.dataset.show] = s.checked ? '' : '^$';
    return p;
  }
  function apply() {
    const p = patterns();
    for (const dt of dts) {
      const heads = dt.columns().header().toArray().map(th => th.textContent.trim());
      dt.search(search.value);
      for (const name of HIDDEN) {
        const i = heads.indexOf(name);
        if (i >= 0) dt.column(i).search(p[name], true, false);  // skip a table without the column
      }
      dt.draw();
    }
  }

  // Keep the filters in the URL (?resolution=25+km&type=Release,Dev&deleted=show), so a refresh
  // keeps them and a filtered view can be shared. Filters at their default are left out. The controls
  // have autocomplete="off", so the URL is the only source of state and they always match the table.
  const params = new URLSearchParams(location.search);
  search.value = params.get('search') || '';
  for (const s of selects) {
    const v = params.get(s.dataset.filter.toLowerCase()) || '';
    s.value = [...s.options].some(o => o.value === v) ? v : '';
  }
  for (const [name, els] of Object.entries(ticks)) {
    const v = params.get(name.toLowerCase());
    if (v !== null) for (const el of els) el.checked = v.split(',').includes(el.value);
  }
  for (const s of shows) s.checked = params.get(s.dataset.show.toLowerCase()) === 'show';

  bar.addEventListener('input', () => {
    const p = new URLSearchParams(location.search);
    const keep = (name, value) => value === null ? p.delete(name.toLowerCase()) : p.set(name.toLowerCase(), value);
    keep('search', search.value || null);
    for (const s of selects) keep(s.dataset.filter, s.value || null);
    for (const [name, els] of Object.entries(ticks)) keep(name, els.every(el => el.checked) ? null : ticked(els).join(','));
    for (const s of shows) keep(s.dataset.show, s.checked ? 'show' : null);
    const q = p.toString().replace(/%2C/g, ',');
    history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    apply();
  });
  apply();
});
