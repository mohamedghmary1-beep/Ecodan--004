
(() => {
  'use strict';

  const base = new URL('../', document.currentScript.src);
  const routes = Object.freeze({
    login: 'index.html',
    'not-found': '404.html',
    dashboard: 'pages/home.html',
    'performance-overview': 'pages/performance.html',
    'requests-analytics': 'pages/requests-summary.html',
    'individual-performance': 'pages/individual-performance.html',
    'consolidated-performance': 'pages/performance-consolidated.html',
    summary: 'pages/summary.html',
    'general-by-activity': 'pages/general_by_activity.html',
    'team-overview': 'pages/team_overview.html',
    tasks: 'pages/task-list.html',
    approvals: 'pages/approvals.html',
    'contractor-submit': 'pages/contractor-submit.html',
    excavation: 'pages/excavation.html',
    'engineer-review': 'pages/task-list.html?tab=contractor',
    'final-approval': 'pages/approvals.html?tab=final',
    reports: 'pages/weekly_report.html',
    'saved-reports': 'pages/weekly_report_view.html',
    'issue-risk-register': 'pages/issue-risk-register.html',
    'issue-risk-editor': 'pages/issue-risk-editor.html',
    settings: 'pages/settings.html',
    permissions: 'pages/permissions.html'
  });
  const legacy = Object.freeze({
    'engineer-review.html': 'engineer-review',
    'final-approval.html': 'final-approval'
  });

  function href(key, params, hash) {
    if (!Object.hasOwn(routes, key)) throw new RangeError('Unknown portal route: ' + key);
    const url = new URL(routes[key], base);
    const defaults = new Set(url.searchParams.keys());
    for (const [name, value] of new URLSearchParams(params)) {
      if (!defaults.has(name)) url.searchParams.append(name, value);
    }
    if (hash) url.hash = hash;
    return url.href;
  }

  function keyFor(destination) {
    const url = new URL(destination, document.baseURI);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return undefined;
    const relative = url.pathname.slice(base.pathname.length);
    const file = relative.split('/').pop();
    if (relative === '' || file === 'index.html' && ['index.html', 'pages/index.html'].includes(relative)) return 'login';
    if (Object.hasOwn(legacy, file) && /^pages\/(?:pages\/)?[^/]+$/.test(relative)) return legacy[file];
    if (relative === 'contractor-submit.html') return 'contractor-submit';
    const canonical = relative.replace(/^pages\/pages\//, 'pages/');
    return Object.keys(routes).find(key => {
      const [path, search] = routes[key].split('?');
      return path === canonical && search && [...new URLSearchParams(search)].every(([k, v]) => url.searchParams.get(k) === v);
    }) || Object.keys(routes).find(key => routes[key] === canonical);
  }

  function keyForFile(file) {
    if (Object.hasOwn(legacy, file)) return legacy[file];
    return Object.keys(routes).find(key => routes[key].split('/').pop() === file);
  }

  function permissionFile(key) {
    return Object.keys(legacy).find(file => legacy[file] === key) ||
      new URL(href(key)).pathname.split('/').pop();
  }

  function go(key, params, { replace = false, hash } = {}) {
    const url = href(key, params, hash);
    if (replace) location.replace(url);
    else location.assign(url);
  }

  window.ROUTES = routes;
  window.Routes = Object.freeze({ href, go, keyFor, keyForFile, permissionFile });
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[data-route]').forEach(link => {
      if (!link.hasAttribute('href')) link.href = href(link.dataset.route, link.dataset.routeQuery, link.dataset.routeHash);
    });
  }, { once: true });
})();

