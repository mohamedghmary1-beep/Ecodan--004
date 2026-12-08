
(() => {
  'use strict';

  const body = document.body;
  const embedded = document.documentElement.classList.contains('pt-embed');
  const canAnimate = matchMedia('(prefers-reduced-motion: no-preference)');
  const navigation = performance.getEntriesByType('navigation')[0];
  let traversing = navigation?.type === 'back_forward';

  let progress;
  let timer;
  let pending = 0;
  let generation = 0;

  function start() {
    if (embedded) return () => {};
    pending++;
    if (pending === 1) {
      timer = setTimeout(() => {
        progress = document.createElement('div');
        progress.className = 'pt-progress';
        progress.setAttribute('aria-hidden', 'true');
        body.append(progress);
      }, 200);
    }
    const cycle = generation;
    let finished = false;
    return () => {
      if (finished || cycle !== generation) return;
      finished = true;
      if (--pending === 0) {
        clearTimeout(timer);
        progress?.remove();
      }
    };
  }

  window.PageLoader = { start };
  if (embedded) return;

  function reset() {
    generation++;
    pending = 0;
    clearTimeout(timer);
    progress?.remove();
    body.classList.remove('pt-leave', 'pt-enter');
  }

  function enter() {
    if (traversing || !canAnimate.matches || !body.classList.contains('app-content')) return;
    body.classList.add('pt-enter');
    // Release the transient stacking contexts when the entrance ends.
    setTimeout(() => body.classList.remove('pt-enter'), 160);
  }

  if (body.dataset.nav && !body.classList.contains('mdceo-page-ready')) {
    const stop = start();
    document.addEventListener('authguard:ready', () => {
      stop();
      enter();
    }, { once: true });
    const reveal = new MutationObserver(() => {
      if (!body.classList.contains('mdceo-page-ready')) return;
      stop();
      reveal.disconnect();
    });
    reveal.observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('pageswap', event => {
    if (event.activation?.navigationType === 'traverse' || !canAnimate.matches) {
      event.viewTransition?.skipTransition();
    }
  });
  window.addEventListener('pagereveal', () => {
    traversing ||= window.navigation?.activation?.navigationType === 'traverse';
    if (traversing) reset();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      traversing = true;
      reset();
    }
  });

  const requested = new Set();
  const intentSelector = 'a[href]';
  const hoverTimers = new WeakMap();
  function destination(link) {
    if (!link || link.hasAttribute('download') || link.hasAttribute('data-no-transition') ||
        (link.target && link.target !== '_self') || link.relList.contains('external')) return null;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname ||
        !/\.html$/i.test(url.pathname) || /\/(?:index|logout)\.html$/i.test(url.pathname) ||
        ['print', 'snapshot'].some(key => url.searchParams.has(key))) return null;
    return window.Routes?.keyFor(url) ? url : null;
  }

  function warm(link) {
    const url = destination(link);
    if (!url || requested.has(url.href) || navigator.connection?.saveData) return;
    requested.add(url.href);
    // Fetch the document without executing protected application scripts.
    if (HTMLScriptElement.supports?.('speculationrules')) {
      const rule = document.createElement('script');
      rule.type = 'speculationrules';
      rule.textContent = JSON.stringify({ prefetch: [{ urls: [url.href], eagerness: 'immediate' }] });
      document.head.append(rule);
    } else {
      const prefetch = document.createElement('link');
      prefetch.rel = 'prefetch';
      prefetch.href = url.href;
      document.head.append(prefetch);
    }
  }

  document.addEventListener('pointerover', event => {
    const link = event.target.closest(intentSelector);
    if (event.pointerType === 'mouse' && link && !link.contains(event.relatedTarget)) {
      hoverTimers.set(link, setTimeout(() => warm(link), 65));
    }
  });
  document.addEventListener('pointerout', event => {
    const link = event.target.closest(intentSelector);
    if (link && !link.contains(event.relatedTarget)) clearTimeout(hoverTimers.get(link));
  });
  for (const type of ['focusin', 'touchstart']) {
    document.addEventListener(type, event => warm(event.target.closest(intentSelector)), { passive: true });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = destination(event.target.closest('a[href]'));
    if (!url) return;
    const stop = start();
    if (canAnimate.matches && !requested.has(url.href)) {
      // Best-effort leave effect. The browser follows the link in this same event.
      body.classList.remove('pt-enter');
      body.classList.add('pt-leave');
      setTimeout(() => body.classList.remove('pt-leave'), 120);
    }
    setTimeout(stop, 1200);
  });
  window.addEventListener('pagehide', reset);
})();

