// Shared helpers for every demo page:
//  - injects the top bar (back link, prev/next)
//  - turns <script type="text/plain" class="code"> blocks into readable code
//  - ← / → keys move through the talk (handy while presenting):
//    index.html (title) → demos.html (demo list) → demo 1 → … → demo 13
//  - renders the demo list on demos.html

(() => {
  const DEMOS = [
    { id: 'invoker',   group: 'HTML', file: 'html/invoker-commands.html',   title: 'Invoker Commands API',
      blurb: 'Buttons that open dialogs, toggle popovers or fire custom commands, declared in HTML.' },
    { id: 'dialog',    group: 'HTML', file: 'html/dialog.html',             title: 'Native <dialog>',
      blurb: 'Accessible modals: focus trap, Esc, backdrop and top layer for free.' },
    { id: 'popover',   group: 'HTML', file: 'html/popover.html',            title: 'Popover API',
      blurb: 'Menus, drawers and toasts in the top layer, with light-dismiss built in.' },
    { id: 'details',   group: 'HTML', file: 'html/details-summary.html',    title: '<details> & <summary>',
      blurb: 'Disclosure widgets and exclusive accordions without JavaScript.' },
    { id: 'progress',  group: 'HTML', file: 'html/progress-meter.html',     title: '<progress> & <meter>',
      blurb: 'Semantic, accessible bars for task progress and measured values.' },

    { id: 'container', group: 'CSS', file: 'css/container-queries.html',    title: 'Container Queries',
      blurb: 'Components that respond to the size of their container, not the viewport.' },
    { id: 'has',       group: 'CSS', file: 'css/has-selector.html',         title: ':has() selector',
      blurb: 'The "parent selector": style an element based on what it contains.' },
    { id: 'anchor',    group: 'CSS', file: 'css/anchor-positioning.html',   title: 'CSS Anchor Positioning',
      blurb: 'Tether tooltips and menus to another element, with automatic flipping.' },
    { id: 'starting',  group: 'CSS', file: 'css/starting-style.html',       title: '@starting-style',
      blurb: 'Entry animations for elements that appear from display: none.' },
    { id: 'vt',        group: 'CSS', file: 'css/view-transitions.html',     title: 'View Transitions',
      blurb: 'Animate between two DOM states, including shared-element morphs.' },
    { id: 'sda',       group: 'CSS', file: 'css/scroll-driven-animations.html', title: 'Scroll-driven Animations',
      blurb: 'Link animation progress to scroll position, with no scroll listeners.' },
    { id: 'subgrid',   group: 'CSS', file: 'css/subgrid.html',              title: 'Subgrid',
      blurb: 'Nested grids that share the tracks of their parent grid.' },
    { id: 'lightdark', group: 'CSS', file: 'css/light-dark.html',           title: 'light-dark()',
      blurb: 'One declaration for light and dark colors, driven by color-scheme.' },
  ];

  // Order of the talk for the ← / → keys: the title page, the demo list, then the demos.
  const TALK = [{ id: 'title', file: 'index.html' }, { id: 'demos', file: 'demos.html' }, ...DEMOS];

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Theme chosen on the light-dark() page applies to every page.
  // Light is the default until someone picks System or Dark there.
  const theme = localStorage.getItem('demo-theme') || 'light';
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;

  // ---------- Code blocks ----------
  const dedent = (text) => {
    const lines = text.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join('\n');
  };
  document.querySelectorAll('script[type="text/plain"].code').forEach((src) => {
    const pre = document.createElement('pre');
    pre.className = 'code';
    if (src.dataset.lang) pre.dataset.lang = src.dataset.lang;
    const code = document.createElement('code');
    code.textContent = dedent(src.textContent);
    pre.append(code);
    src.replaceWith(pre);
  });

  const body = document.body;
  const base = body.dataset.base ?? '';

  // ---------- Demo pages: top bar ----------
  const index = DEMOS.findIndex((d) => d.id === body.dataset.demo);
  if (index >= 0) {
    const demo = DEMOS[index];
    const prev = DEMOS[index - 1];
    const next = DEMOS[index + 1];

    const bar = document.createElement('nav');
    bar.className = 'topbar';
    bar.innerHTML = `
      <a href="${base}demos.html">← All demos</a>
      <span class="crumb">${demo.group} · ${index + 1} / ${DEMOS.length}</span>
      <span class="spacer"></span>
      ${prev ? `<a href="${base}${prev.file}" title="Previous (←)">‹ ${esc(prev.title)}</a>` : ''}
      ${next ? `<a href="${base}${next.file}" title="Next (→)">${esc(next.title)} ›</a>` : ''}`;
    body.prepend(bar);
  }

  // ---------- Every page of the talk: ← / → keys ----------
  const step = TALK.findIndex((d) => d.id === body.dataset.demo);
  if (step >= 0) {
    const prev = TALK[step - 1];
    const next = TALK[step + 1];
    const somethingOpen = () => {
      try { return !!document.querySelector('dialog[open], :popover-open'); }
      catch { return !!document.querySelector('dialog[open]'); }
    };
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (somethingOpen()) return;
      if (e.key === 'ArrowRight' && next) location.href = base + next.file;
      if (e.key === 'ArrowLeft' && prev) location.href = base + prev.file;
    });
  }

  // ---------- Index page: demo list ----------
  const list = document.getElementById('demo-list');
  if (list) {
    for (const group of ['HTML', 'CSS']) {
      const items = DEMOS.map((d, i) => ({ ...d, n: i + 1 })).filter((d) => d.group === group);
      const section = document.createElement('section');
      section.innerHTML = `
        <h2>${group}</h2>
        <div class="cards">
          ${items.map((d) => `
            <a class="card" href="${d.file}">
              <span class="num">${String(d.n).padStart(2, '0')}</span>
              <strong>${esc(d.title)}</strong>
              <span class="muted">${esc(d.blurb)}</span>
            </a>`).join('')}
        </div>`;
      list.append(section);
    }
  }
})();
