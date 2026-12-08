
'use strict';

const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { existsSync, readFileSync, readdirSync, mkdtempSync } = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const root = path.resolve(__dirname, '..');
const evidence = mkdtempSync(path.join(tmpdir(), 'ecodan-direction-'));
const prefix = '/Ecodan--004-main/';
const fixtures = process.env.ECODAN_FONT_FIXTURES || path.join(tmpdir(), 'ecodan-polish-fonts');
const chart = process.env.ECODAN_CHART_FIXTURE || path.join(tmpdir(), 'ecodan-chart-4.4.4.js');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript',
  '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.json': 'application/json', '.png': 'image/png' };
const pages = readdirSync(path.join(root, 'pages')).filter(file => file.endsWith('.html') &&
  readFileSync(path.join(root, 'pages', file), 'utf8').includes('data-nav=')).map(file => 'pages/' + file);
assert.equal(pages.length, 17, 'canonical application page inventory');
pages.push('index.html', 'pages/index.html', 'pages/pages/final-approval.html', '404.html');

function mockSupabase() {
  const user = { id: 'direction-fixture', email: 'fixture@example.test' };
  const profile = { permissions: 'administrator', page_register: 'yes', username: 'fixture',
    page_home: 'yes', page_task: 'yes', page_weekly_report: 'yes' };
  const reply = table => table === 'projects' ? [{ id: 1, code: 'ITQ', name: 'ITQAN' }] : [];
  function query(table) {
    const chain = new Proxy({}, { get: (_object, name) => name === 'then'
      ? resolve => resolve({ data: reply(table), error: null, count: 0 })
      : ['single', 'maybeSingle'].includes(name)
        ? async () => ({ data: table === 'profiles' ? profile :
          table === 'project_performance' ? { id: 1, weekly_table: [] } : null, error: null })
        : () => chain });
    return chain;
  }
  window.MDCEO_MFA = { gate: async () => 'ok', renderSettings() {} };
  window.supabase = { createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: { user, access_token: 'fixture' } }, error: null }),
      getUser: async () => ({ data: { user }, error: null }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
    },
    from: query, rpc: query, channel: () => query('channel'), storage: { from: query }, removeChannel() {}
  }) };
}

const server = createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  try {
    assert.ok(pathname.startsWith(prefix));
    const file = path.resolve(root, decodeURIComponent(pathname.slice(prefix.length)));
    assert.ok(file.startsWith(root + path.sep));
    const ext = path.extname(file);
    const body = readFileSync(file);
    res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', ext === '.html' ? 'no-cache' : 'public, max-age=3600');
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
});

async function setup(browser, origin, language, width) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    storageState: { cookies: [], origins: [{ origin, localStorage: [
      { name: 'portalLang', value: language }, { name: 'mdceo-company-id', value: '1' }
    ] }] }
  });
  await context.addInitScript(() => {
    window.__directionPaint = null;
    window.__directionRestores = 0;
    addEventListener('pageshow', event => { if (event.persisted) window.__directionRestores++; });
    new PerformanceObserver(list => {
      if (list.getEntries().some(entry => entry.name === 'first-contentful-paint')) {
        window.__directionPaint = { lang: document.documentElement.lang, dir: document.documentElement.dir };
      }
    }).observe({ type: 'paint', buffered: true });
  });
  await context.route('https://**/*', route => {
    const url = route.request().url();
    if (url.includes('/@supabase/supabase-js@')) {
      return route.fulfill({ contentType: 'application/javascript', body: '(' + mockSupabase.toString() + ')()' });
    }
    if (url.includes('/chart.js@') && existsSync(chart)) {
      return route.fulfill({ contentType: 'application/javascript', path: chart });
    }
    if (url.includes('/font-awesome/')) {
      const leaf = url.endsWith('.css') ? 'fa.css' : new URL(url).pathname.split('/').pop();
      const file = path.join(fixtures, leaf);
      if (existsSync(file)) return route.fulfill({ contentType: url.endsWith('.css') ? 'text/css' : 'font/woff2', path: file });
    }
    // Third-party libraries unrelated to layout are not used by this fixture.
    if (url.includes('xlsx.full.min.js')) return route.fulfill({ contentType: 'application/javascript', body: '' });
    return route.continue();
  });
  return context;
}

async function ready(page, lang) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  await page.waitForFunction(({ lang, dir }) => {
    const root = document.documentElement;
    return root.lang === lang && root.dir === dir &&
      (!document.body?.dataset.nav || document.body.classList.contains('mdceo-page-ready'));
  }, { lang, dir });
}

async function check(page, lang, width) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const state = await page.evaluate(() => {
    const sidebar = document.querySelector('.app-sidebar');
    const rect = sidebar?.getBoundingClientRect();
    const header = document.querySelector('.page-header h1');
    return {
      dir: document.documentElement.dir,
      lang: document.documentElement.lang,
      paint: window.__directionPaint,
      overflow: document.documentElement.scrollWidth - innerWidth,
      padding: parseFloat(getComputedStyle(document.body).paddingInlineStart),
      sidebarDirection: sidebar ? getComputedStyle(sidebar).direction : null,
      headingAlignment: header ? getComputedStyle(header).textAlign : null,
      rect: rect && { left: rect.left, right: rect.right, width: rect.width },
      hardcoded: document.querySelectorAll('body[dir="rtl"], body[dir="ltr"], body [dir="rtl"], body [dir="ltr"]').length
    };
  });
  assert.equal(state.dir, dir);
  assert.equal(state.lang, lang);
  if (state.paint) assert.deepEqual(state.paint, { lang, dir }, 'language on first contentful paint');
  assert.ok(state.overflow <= 1, 'horizontal page overflow: ' + state.overflow);
  assert.equal(state.hardcoded, 0);
  if (state.headingAlignment) assert.ok(['start', dir === 'rtl' ? 'right' : 'left'].includes(state.headingAlignment), 'heading alignment');
  if (state.rect && width >= 768) {
    assert.equal(state.sidebarDirection, dir);
    assert.ok(state.padding >= state.rect.width - 1, 'sidebar gutter overlaps content');
    assert.ok(dir === 'ltr' ? state.rect.left < 2 : state.rect.right > width - 24, 'sidebar side');
  }
  if (state.rect && width < 768) {
    await page.locator('.app-menu-toggle').click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.app-sidebar')).transform === 'none');
    const drawer = await page.locator('.app-sidebar').boundingBox();
    assert.ok(dir === 'ltr' ? drawer.x < 2 : drawer.x + drawer.width > width - 2, 'mobile drawer side');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.app-sidebar').getAttribute('inert'), '');
  }
  return Boolean(state.paint);
}

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({
    ...(process.env.ECODAN_CHROME ? { executablePath: process.env.ECODAN_CHROME } : { channel: 'chrome' }),
    ignoreDefaultArgs: ['--disable-back-forward-cache'],
    headless: true
  });
  const table = [];
  let screenshots = 0;
  let traversed = 0;
  let restored = 0;
  try {
    const languages = process.env.ECODAN_DIRECTION_LANGUAGE ? [process.env.ECODAN_DIRECTION_LANGUAGE] : ['en', 'ar'];
    const widths = process.env.ECODAN_DIRECTION_WIDTH ? [Number(process.env.ECODAN_DIRECTION_WIDTH)] : [1440, 1024, 390];
    for (const lang of languages) {
      for (const width of widths) {
        const context = await setup(browser, origin, lang, width);
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(page.url() + ': ' + error.stack));
        let paints = 0;
        for (const file of pages) {
          try {
            await page.goto(origin + prefix + file);
            await ready(page, lang);
            paints += Number(await check(page, lang, width));
            if (width === 1440 && /(?:final-approval|task-list|performance|requests-summary|settings)\.html$/.test(file)) {
              await page.screenshot({ path: path.join(evidence, lang + '-' + path.basename(file, '.html') + '.png') });
              screenshots++;
            }
          } catch (error) {
            throw Error(lang + ' ' + width + ' ' + file + ': ' + error.message);
          }
        }
        assert.deepEqual(errors, [], lang + ' ' + width + ' page errors');
        table.push({ language: lang, width, pages: pages.length, observedFirstPaints: paints, result: 'PASS' });
        console.log('PASS', lang, width, pages.length, 'pages');
        if (width === 1440) {
          await page.goto(origin + prefix + 'pages/home.html');
          await ready(page, lang);
          const links = await page.locator('.app-sidebar nav a[href]').evaluateAll(items => items.map(a => a.dataset.navLink));
          for (const key of links) {
            if (key === 'dashboard') continue;
            const link = page.locator('a[data-nav-link="' + key + '"]');
            await link.evaluate(a => { const group = a.closest('details'); if (group) group.open = true; });
            const href = await link.getAttribute('href');
            await Promise.all([page.waitForURL(href), link.click()]);
            await ready(page, lang);
            traversed++;
          }
          const other = lang === 'en' ? 'ar' : 'en';
          await page.locator('#app-language').click();
          await ready(page, other);
          await page.goBack({ waitUntil: 'commit' });
          await ready(page, other);
          restored += await page.evaluate(() => window.__directionRestores);
          await page.goForward({ waitUntil: 'commit' });
          await ready(page, other);
          restored += await page.evaluate(() => window.__directionRestores);
          await page.reload();
          await ready(page, other);
        }
        await context.close();
      }
    }
    console.table(table);
    console.log('PASS', traversed, 'sidebar clicks, Back/Forward, toggles, and reloads');
    console.log('BFCache restores observed:', restored);
    console.log('Screenshots:', screenshots, evidence);
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(error => { console.error(error); server.close(); process.exitCode = 1; });

