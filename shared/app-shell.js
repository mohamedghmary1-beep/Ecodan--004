
(() => {
  'use strict';

  const root = document.documentElement;
  const media = matchMedia('(prefers-color-scheme: dark)');
  const storage = 'ecodan-color-mode';
  const valid = ['system', 'light', 'dark'];
  let mode = 'system';
  try {
    const saved = localStorage.getItem(storage);
    if (valid.includes(saved)) mode = saved;
  } catch {}

  function updateTheme() {
    const color = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
    if (root.dataset.theme !== color) {
      root.dataset.theme = color;
      document.dispatchEvent(new CustomEvent('portal:themechange', { detail: { color } }));
    }
  }
  updateTheme();
  media.addEventListener('change', updateTheme);
  addEventListener('beforeprint', () => {
    if (root.dataset.theme === 'light') return;
    root.dataset.theme = 'light';
    document.dispatchEvent(new CustomEvent('portal:themechange', { detail: { color: 'light' } }));
  });
  addEventListener('afterprint', updateTheme);
  const sidebar = document.getElementById('app-sidebar');
  if (!sidebar || root.classList.contains('pt-embed')) return;

  const en = { search: 'Find a page', empty: 'No matching pages', theme: 'Appearance', system: 'System', light: 'Light', dark: 'Dark' };
  const ar = { search: 'البحث عن صفحة', empty: 'لا توجد صفحات مطابقة', theme: 'المظهر', system: 'النظام', light: 'فاتح', dark: 'داكن' };
  const labels = () => root.lang === 'ar' ? ar : en;
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  const icon = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
  const header = document.querySelector('.masthead, .settings-heading, .app-page-header, .topbar:not(:has(.report-print-identity.topbar-main)), .cd-head');
  header?.classList.add('page-header');
  const search = document.createElement('button');
  search.type = 'button';
  search.className = 'app-nav-item search-trigger no-print';
  search.innerHTML = icon + '<span class="app-nav-label"></span><kbd aria-hidden="true">' + shortcut + '</kbd>';
  sidebar.querySelector('nav').before(search);
  const headerSearch = document.createElement('button');
  headerSearch.type = 'button';
  headerSearch.className = 'icon-button shell-search-trigger no-print';
  headerSearch.innerHTML = icon;
  header?.append(headerSearch);

  const preferences = document.createElement('label');
  preferences.className = 'appearance-control';
  preferences.innerHTML = '<i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i><select></select>';
  sidebar.querySelector('.app-sidebar-actions').append(preferences);
  const appearance = preferences.querySelector('select');
  appearance.addEventListener('change', () => {
    mode = appearance.value;
    try { localStorage.setItem(storage, mode); } catch {}
    updateTheme();
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'command-search no-print';
  dialog.setAttribute('aria-labelledby', 'command-search-label');
  dialog.innerHTML = '<form><label id="command-search-label" for="command-query"></label>' +
    '<input id="command-query" autocomplete="off" type="search" aria-controls="command-results">' +
    '<div id="command-results" class="command-results" aria-live="polite"></div></form>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.command-results');
  let selection = 0;
  let trigger;

  const normalize = text => text.toLocaleLowerCase().normalize('NFKD').replace(/\p{Mark}/gu, '').trim();
  function score(label, query) {
    if (!query) return 0;
    const direct = label.indexOf(query);
    if (direct >= 0) return direct;
    let index = 0;
    for (const char of label) if (char === query[index]) index++;
    return index === query.length ? 100 : Infinity;
  }
  function highlight() {
    const links = [...results.querySelectorAll('a')];
    links.forEach((link, index) => { link.dataset.selected = String(index === selection); });
  }
  function render() {
    const term = normalize(input.value);
    const candidates = [...sidebar.querySelectorAll('nav a[href]')]
      .map(link => ({ link, rank: score(normalize(link.textContent), term) }))
      .filter(({ rank }) => Number.isFinite(rank))
      .sort((a, b) => a.rank - b.rank);
    results.replaceChildren(...candidates.map(({ link }) => {
      const item = document.createElement('a');
      item.href = link.href;
      item.textContent = link.textContent.trim();
      return item;
    }));
    if (!candidates.length) {
      const empty = document.createElement('p');
      empty.textContent = labels().empty;
      results.append(empty);
    }
    selection = 0;
    highlight();
  }
  function open(event) {
    if (!window.canAccessPortalPage || !document.body.classList.contains('mdceo-page-ready') || dialog.open) return;
    trigger = event?.currentTarget instanceof HTMLElement ? event.currentTarget : document.activeElement;
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
  }
  search.addEventListener('click', open);
  headerSearch.addEventListener('click', open);
  input.addEventListener('input', render);
  dialog.addEventListener('close', () => trigger?.focus());
  document.addEventListener('keydown', event => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== 'k' || !window.canAccessPortalPage) return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = [...results.querySelectorAll('a')];
    if (!links.length) return;
    event.preventDefault();
    selection = (selection + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    highlight();
    links[selection].scrollIntoView({ block: 'nearest' });
  });
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    results.querySelector('a[data-selected="true"]')?.click();
  });

  function translateControls() {
    const copy = labels();
    search.querySelector('.app-nav-label').textContent = copy.search;
    for (const button of [search, headerSearch]) {
      button.title = copy.search + ' (' + shortcut + ')';
      button.setAttribute('aria-label', copy.search);
    }
    appearance.setAttribute('aria-label', copy.theme);
    preferences.title = copy.theme;
    appearance.replaceChildren(...valid.map(value => new Option(copy[value], value, false, mode === value)));
    dialog.querySelector('label').textContent = copy.search;
    if (dialog.open) render();
  }
  document.addEventListener('portal:languagechange', translateControls);
  translateControls();

  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  for (const group of document.querySelectorAll('.filter-tabs, .filter-group, .segmented')) {
    const thumb = document.createElement('span');
    thumb.className = 'segment-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    group.prepend(thumb);
    group.classList.add('segmented');
    const move = () => {
      const current = group.querySelector('button.active, button.active-filter');
      thumb.hidden = !current;
      if (!current) return;
      const outer = group.getBoundingClientRect();
      const inner = current.getBoundingClientRect();
      thumb.style.width = inner.width + 'px';
      thumb.style.height = inner.height + 'px';
      const inline = root.dir === 'rtl' ? outer.right - inner.right : inner.left - outer.left;
      thumb.style.transform = 'translate(calc(' + inline + 'px * var(--dir)),' + (inner.top - outer.top) + 'px)';
    };
    new MutationObserver(move).observe(group, { attributes: true, subtree: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(move).observe(group);
    document.addEventListener('portal:languagechange', move);
    move();
  }

  const reveal = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = [...document.querySelectorAll('.metrics .metric, .kpis > .kpi, .cd-kpis > .cd-kpi')].slice(0, 8);
    cards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', Math.min(index * 10, 60) + 'ms');
      card.classList.add('reveal-card');
      card.addEventListener('animationend', () => card.classList.remove('reveal-card'), { once: true });
    });
  };
  if (window.canAccessPortalPage) reveal();
  else document.addEventListener('authguard:ready', reveal, { once: true });
})();

