// DataTables for the Experiments page (pages/Experiments.md).
// DataTables has no built-in filter bar shared across tables, so this wires up our own.
// Resolution / Forcing / Components are real columns, hidden from view but still searchable,
// so the filter bar above the tables can filter on them.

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

  // The filter categories are the dropdowns in the filter bar: each filters, and hides, the column
  // named in its data-filter. To add a category, add a column and a dropdown to the page.
  const HIDDEN = [...bar.querySelectorAll('select[data-filter]')].map(s => s.dataset.filter);
  const dts = tables.map(table => {
    const heads = [...table.tHead.rows[0].cells].map(th => th.textContent.trim());
    const col = name => heads.findIndex(h => h.startsWith(name));
    const newest = col('Date') >= 0 ? col('Date') : col('Model build');
    return new DataTable(table, {
      paging: false,
      autoWidth: false,
      order: [[newest, 'desc']],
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
  // Each dropdown must match its hidden column exactly; the search box matches any column.
  function apply() {
    for (const dt of dts) {
      const heads = dt.columns().header().toArray().map(th => th.textContent.trim());
      dt.search(bar.querySelector('[data-filter="search"]').value);
      for (const name of HIDDEN) {
        const i = heads.indexOf(name);
        if (i < 0) continue;  // this table doesn't have the column
        const v = bar.querySelector(`[data-filter="${name}"]`).value;
        dt.column(i).search(v ? `^${escape(v)}$` : '', true, false);
      }
      dt.draw();
    }
  }
  // Keep the selected filters in the URL (?resolution=25+km&...), so a refresh keeps them
  // and a filtered view can be shared. The controls have autocomplete="off", so the URL is
  // the only source of state and the controls always match the table.
  const controls = [...bar.querySelectorAll('[data-filter]')];
  const key = el => el.dataset.filter.toLowerCase();
  const params = new URLSearchParams(location.search);
  for (const el of controls) {
    const v = params.get(key(el)) || '';
    const valid = el.tagName !== 'SELECT' || [...el.options].some(o => o.value === v);
    el.value = valid ? v : '';
  }
  bar.addEventListener('input', () => {
    const p = new URLSearchParams(location.search);
    for (const el of controls) el.value ? p.set(key(el), el.value) : p.delete(key(el));
    const q = p.toString();
    history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    apply();
  });
  apply();
});
