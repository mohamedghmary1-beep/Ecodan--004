
(() => {
  'use strict';

  const query = new URLSearchParams(location.search);
  const resolved = Routes.keyFor(location.href);
  const active = ['engineer-review', 'final-approval'].includes(resolved)
    ? resolved : document.body.dataset.nav || resolved;
  if (!active || query.get('print') === '1' || query.get('snapshot') === '1') return;

  const menu = [
    ['dashboard', 'navDashboard', 'house'],
    ['performance', 'navPortalPerformance', 'chart-simple', [
      ['performance-overview', 'navPerformanceOverview', 'chart-line'],
      ['requests-analytics', 'navRequestsAnalytics', 'chart-pie'],
      ['individual-performance', 'navIndividualPerformance', 'user-gear'],
      ['consolidated-performance', 'navConsolidated', 'layer-group'],
      ['summary', 'navSummary', 'file-lines'],
      ['general-by-activity', 'navGeneral', 'layer-group'],
      ['team-overview', 'navTeam', 'users']
    ]],
    ['requests', 'navPortalRequests', 'list', [
      ['tasks', 'navTasks', 'list-check'],
      ['approvals', 'navApprovals', 'clipboard-check'],
      ['contractor-submit', 'navContractorSubmit', 'file-arrow-up'],
      ['excavation', 'navExcavation', 'person-digging'],
      ['engineer-review', 'navEngineerReview', 'user-check'],
      ['final-approval', 'navFinalApproval', 'clipboard-check']
    ]],
    ['reports-group', 'navPortalReports', 'file-arrow-up', [
      ['reports', 'navReport', 'file-lines'],
      ['saved-reports', 'navReportView', 'eye'],
      ['issue-risk-register', 'navIssuesRisks', 'triangle-exclamation']
    ]],
    ['account-group', 'navSettings', 'gear', [
      ['settings', 'navSettings', 'gear'],
      ['permissions', 'navPermissions', 'user-shield']
    ]]
  ];

  function allowed(key) {
    const can = window.canAccessPortalPage;
    if (!can(Routes.permissionFile(key))) return false;
    if (key === 'engineer-review') return can(Routes.permissionFile('tasks'));
    if (key === 'final-approval') return can(Routes.permissionFile('approvals'));
    return true;
  }

  const icon = name => '<i class="fa-solid fa-' + name + '" aria-hidden="true"></i>';
  const text = key => '<span class="app-nav-label" dir="auto" data-i18n="' + key + '"></span>';

  const sidebar = document.createElement('aside');
  sidebar.id = 'app-sidebar';
  sidebar.className = 'app-sidebar no-print';
  sidebar.innerHTML = '<div class="app-brand">' + icon('city') + '<strong>ECODAN</strong></div>' +
    '<button class="app-rail-toggle app-nav-item" type="button" aria-controls="app-sidebar" aria-expanded="true" data-i18n-title="navCloseMenu" data-i18n-aria-label="navCloseMenu">' +
    '<i class="fa-solid fa-angles-left icon-directional" aria-hidden="true"></i>' + '</button><div id="app-company-slot"></div><nav data-i18n-aria-label="navMain"></nav>' +
    '<div class="app-sidebar-actions"><div id="app-notification-slot"></div>' +
    '<button type="button" class="app-nav-item" id="app-logout" data-i18n-title="navLogout">' +
    '<i class="fa-solid fa-right-from-bracket icon-directional" aria-hidden="true"></i>' + text('navLogout') + '</button>' +
    '<button type="button" class="app-nav-item" id="app-language" data-i18n-title="langBtnText">' +
    icon('language') + '<span class="app-nav-label" id="lang-btn-text" data-i18n="langBtnText"></span></button></div>';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'app-menu-toggle no-print';
  toggle.setAttribute('aria-controls', sidebar.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('data-i18n-aria-label', 'navOpenMenu');
  toggle.innerHTML = icon('bars');
  const backdrop = document.createElement('div');
  backdrop.className = 'app-drawer-backdrop no-print';
  backdrop.hidden = true;
  document.body.prepend(sidebar, toggle, backdrop);
  document.body.classList.add('has-app-sidebar');

  const scrollKey = 'ecodan-sidebar-scroll';
  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem(scrollKey, String(sidebar.scrollTop)); }
    catch { /* Storage may be unavailable. */ }
  });

  function link([key, label, glyph], child = false) {
    if (!allowed(key)) return '';
    const current = key === active || (key === 'issue-risk-register' && active === 'issue-risk-editor');
    return '<a class="app-nav-item' + (child ? ' app-nav-child' : '') + (current ? ' is-current' : '') +
      '" href="' + Routes.href(key) + '" data-nav-link="' + key + '" data-i18n-title="' + label + '"' +
      (current ? ' aria-current="' + (key === active ? 'page' : 'location') + '"' : '') + '>' +
      (child ? '<span class="app-nav-child-icon" aria-hidden="true">' + icon(glyph) + '</span>' : icon(glyph)) +
      text(label) + '</a>';
  }

  function renderLinks() {
    const nav = sidebar.querySelector('nav');
    nav.innerHTML = menu.map(item => {
      const [key, label, glyph, children] = item;
      if (!children) return link(item);
      const links = children.map(child => link(child, true)).join('');
      if (!links) return '';
      const selected = links.includes('aria-current=');
      let remembered = false;
      try { remembered = sessionStorage.getItem('ecodan-menu-' + key) === 'true'; } catch {}
      const badge = key === 'requests' && allowed('approvals')
        ? '<span id="pendingNavBadge" class="app-request-count" aria-live="polite" style="display:none"></span>' : '';
      return '<details data-group="' + key + '"' + (selected || remembered ? ' open' : '') +
        '><summary class="app-nav-item" data-i18n-title="' + label + '">' + icon(glyph) +
        text(label) + badge + icon('chevron-down') + '</summary><div class="app-nav-children">' + links + '</div></details>';
    }).join('');
    for (const group of nav.querySelectorAll('details')) {
      const summary = group.querySelector('summary');
      const items = [summary, ...group.querySelectorAll('a')];
      const update = () => summary.setAttribute('aria-expanded', String(group.open));
      update();
      group.addEventListener('toggle', update);
      summary.addEventListener('click', () => {
        // Native details toggles after the click. Only remember an explicit choice.
        try { sessionStorage.setItem('ecodan-menu-' + group.dataset.group, String(!group.open)); } catch {}
      });
      group.addEventListener('keydown', event => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        group.open = true;
        items[(items.indexOf(event.target) + step + items.length) % items.length].focus();
      });
    }
    window.applyTranslations(sidebar);
    try { sidebar.scrollTop = Number(sessionStorage.getItem(scrollKey)) || 0; } catch {}
    if (Number.isInteger(window.portalPendingRequestCount)) window.updatePendingBadge(window.portalPendingRequestCount);
    else window.refreshPendingApprovalsBadge?.();
  }

  sidebar.querySelector('#app-logout').addEventListener('click', () => window.logoutUser());
  sidebar.querySelector('#app-language').addEventListener('click', () => window.toggleLanguage());

  const mobile = matchMedia('(max-width: 767px)');
  const rail = sidebar.querySelector('.app-rail-toggle');
  const railStorageKey = 'ecodan-sidebar-collapsed';

  function setRail(collapsed) {
    document.body.classList.toggle('app-rail-collapsed', collapsed);
    document.documentElement?.classList.toggle('pt-rail', collapsed);
    rail.setAttribute('aria-expanded', String(!collapsed));
    const label = collapsed ? 'navOpenMenu' : 'navCloseMenu';
    rail.setAttribute('data-i18n-title', label);
    rail.setAttribute('data-i18n-aria-label', label);
    window.applyTranslations(rail);
  }

  try { setRail(localStorage.getItem(railStorageKey) === 'true'); }
  catch { setRail(false); }
  rail.addEventListener('click', () => {
    const collapsed = rail.getAttribute('aria-expanded') === 'true';
    setRail(collapsed);
    try { localStorage.setItem(railStorageKey, String(collapsed)); }
    catch { /* Storage may be unavailable. */ }
  });
  function setDrawer(open, restoreFocus = false) {
    document.body.classList.toggle('app-drawer-open', open);
    sidebar.inert = mobile.matches && !open;
    backdrop.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('data-i18n-aria-label', open ? 'navCloseMenu' : 'navOpenMenu');
    window.applyTranslations(toggle);
    if (restoreFocus) toggle.focus();
    if (open) sidebar.querySelector('a, summary, button')?.focus();
  }
  toggle.addEventListener('click', () => setDrawer(toggle.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false, true));
  sidebar.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a[href]')) setDrawer(false);
  });
  document.addEventListener('click', event => {
    if (toggle.getAttribute('aria-expanded') === 'true' &&
        !sidebar.contains(event.target) && !toggle.contains(event.target)) setDrawer(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !sidebar.querySelector('.mdceo-bell.open') && !document.querySelector('dialog[open]') && !event.defaultPrevented && toggle.getAttribute('aria-expanded') === 'true') {
      setDrawer(false, true);
    }
  });

  setDrawer(false);
  if (window.canAccessPortalPage) renderLinks();
  else document.addEventListener('authguard:ready', renderLinks, { once: true });
  document.dispatchEvent(new Event('app-sidebar:ready'));
})();

