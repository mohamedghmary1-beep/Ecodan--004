
'use strict';

const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const routeSource = read('shared/routes.js');
const sidebar = read('shared/app-sidebar.js');
const files = ['', 'pages', 'pages/pages', 'pages/_backup'].flatMap(folder =>
  readdirSync(path.join(root, folder))
    .filter(file => file.endsWith('.html') && statSync(path.join(root, folder, file)).isFile())
    .map(file => path.posix.join(folder, file)));

function render(base, url, html, allows = () => true) {
  const nav = { innerHTML: '', querySelectorAll: () => [] };
  function element() {
    return {
      setAttribute() {}, addEventListener() {},
      querySelector(selector) { return selector === 'nav' ? nav : element(); }
    };
  }
  const document = {
    currentScript: { src: new URL('shared/routes.js', base).href },
    baseURI: url.href,
    body: {
      dataset: { nav: html.match(/<body\b[^>]*data-nav="([^"]+)"/)?.[1] },
      classList: { add() {}, toggle() {} }, prepend() {}
    },
    createElement: element, addEventListener() {}, dispatchEvent() {}
  };
  const window = { canAccessPortalPage: allows, applyTranslations() {}, addEventListener() {} };
  const context = vm.createContext({
    document, window, URL, URLSearchParams, location: url,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    Event: class {}, sessionStorage: { getItem: () => null }
  });
  vm.runInContext(routeSource, context);
  context.Routes = window.Routes;
  if (document.body.dataset.nav) vm.runInContext(sidebar, context);
  const links = [...nav.innerHTML.matchAll(/<a\b[^>]*href="([^"]+)" data-nav-link="([^"]+)"([^>]*)>/g)]
    .map(([, href, key, attrs]) => ({ href, key, current: /\baria-current=/.test(attrs) }));
  return { links, routes: window.ROUTES, helper: window.Routes };
}

const server = createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname.replace(/^\/(?:Ecodan--004-main|repo)\//, '/');
  try {
    const relative = decodeURIComponent(pathname).slice(1);
    const html = read(relative || 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } catch { res.writeHead(404); res.end(); }
});

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = 'http://127.0.0.1:' + server.address().port + '/';
    const bases = [origin, origin + 'Ecodan--004-main/', origin + 'repo/', pathToFileURL(root + path.sep).href];
    let checks = 0;
    const networkCache = new Map();
    async function load(base, url) {
      assert.ok(url.href.startsWith(base), url.href);
      const relative = decodeURIComponent(url.pathname.slice(new URL(base).pathname.length));
      let html;
      if (url.protocol === 'file:') html = read(relative || 'index.html');
      else {
        const key = url.origin + url.pathname;
        if (!networkCache.has(key)) networkCache.set(key, fetch(key).then(response => {
          assert.equal(response.status, 200, key);
          return response.text();
        }));
        html = await networkCache.get(key);
      }
      assert.match(html, /<title\b[^>]*>[^<]+<\/title>/i, relative);
      return html;
    }
    for (const base of bases) {
      const table = [];
      for (const file of files.filter(f => !f.includes('/_backup/'))) {
        const url = new URL(file, base);
        let html = await load(base, url);
        let current = url;
        const redirect = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/i);
        if (redirect) {
          current = new URL(redirect[1], url);
          const key = html.match(/Routes\.go\('([^']+)'/)?.[1];
          assert.equal(render(base, url, html).helper.href(key), current.href, file);
          html = await load(base, current);
        }
        assert.doesNotMatch(html, /href=(["'])(?:#|javascript:void\(0\)|)\1/i, file);
        for (const [, relative] of html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
          if (/^(?:#|https?:|mailto:|tel:)/i.test(relative)) continue;
          const link = new URL(relative, current);
          assert.doesNotMatch(link.pathname, /\/pages\/pages\//);
          await load(base, link);
        }
        const { links, helper, routes } = render(base, current, html);
        for (const [, route] of html.matchAll(/<a\b[^>]*data-route="([^"]+)"/gi)) {
          await load(base, new URL(helper.href(route)));
        }
        for (const [, asset] of html.matchAll(/<(?:img|script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)) {
          if (/^(?:https?:|data:|blob:|#)/i.test(asset)) continue;
          const target = new URL(asset, current);
          const relative = decodeURIComponent(target.pathname.slice(new URL(base).pathname.length));
          assert.ok(target.href.startsWith(base) && statSync(path.join(root, relative)).isFile(), target.href);
        }
        if (!links.length) { table.push({ page: file, navigation: 'N/A' }); continue; }
        assert.equal(links.length, Object.keys(routes).length - 3, file);
        assert.equal(new Set(links.map(link => link.href)).size, links.length, file);
        const key = helper.keyFor(current.href);
        assert.deepEqual(links.filter(link => link.current).map(link => link.key),
          [key === 'issue-risk-editor' ? 'issue-risk-register' : key], file);
        for (const link of links) {
          const target = new URL(link.href);
          assert.doesNotMatch(target.pathname, /\/pages\/pages\//);
          const targetHtml = await load(base, target);
          assert.ok(render(base, target, targetHtml).links.some(item => item.key === link.key && item.current), link.href);
          checks++;
        }
        table.push({ page: file, navigation: links.length + ' PASS' });
      }
      console.log(base);
      console.table(table);
    }

    const base = origin;
    const settings = new URL('pages/settings.html', base);
    const html = read('pages/settings.html');
    const roles = {
      administrator: () => true,
      admin: file => !['team_overview.html', 'permissions.html', 'final-approval.html', 'engineer-review.html'].includes(file),
      limited: file => ['task-list.html', 'settings.html'].includes(file),
      engineer: file => ['task-list.html', 'engineer-review.html', 'excavation.html', 'settings.html'].includes(file)
    };
    const expected = {
      administrator: 19,
      admin: 15,
      limited: 2,
      engineer: 4
    };
    for (const [role, allows] of Object.entries(roles)) {
      const { links, helper } = render(base, settings, html, allows);
      assert.equal(links.length, expected[role], role);
      assert.ok(links.every(item => allows(helper.permissionFile(item.key))), role);
    }
    const { helper } = render(base, settings, html);
    assert.equal(helper.href('engineer-review', { tab: 'wrong', id: 7 }, 'review'),
      new URL('pages/task-list.html?tab=contractor&id=7#review', base).href);
    console.log('PASS ' + checks + ' sidebar link and active-route checks; role visibility and alias query preservation verified.');
  } finally { server.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });




