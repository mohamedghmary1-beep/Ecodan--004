/* Light custom dropdown for <select data-custom-select> (keeps the native select as the
   source of truth: value, options and 'change' listeners keep working). */
(function () {
  'use strict';
  function enhance(select) {
    if (select.__customSelect) return;
    select.__customSelect = true;
    const label = select.closest('label');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cs-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    const text = document.createElement('span');
    text.className = 'cs-current';
    const chev = document.createElement('i');
    chev.className = 'fa-solid fa-chevron-down';
    chev.setAttribute('aria-hidden', 'true');
    trigger.append(text, chev);
    const menu = document.createElement('ul');
    menu.className = 'cs-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    select.classList.add('cs-native');
    select.after(trigger);
    document.body.appendChild(menu);
    if (label) label.classList.add('cs-wrap');
    let active = -1, items = [];

    function sync() {
      const o = select.options[select.selectedIndex];
      text.textContent = o ? o.textContent : '';
      trigger.disabled = select.disabled;
      const name = select.getAttribute('aria-label');
      if (name) trigger.setAttribute('aria-label', name);
    }
    function build() {
      menu.textContent = '';
      items = Array.from(select.options).map(function (o, i) {
        const li = document.createElement('li');
        li.className = 'cs-option';
        li.setAttribute('role', 'option');
        li.dataset.index = i;
        li.setAttribute('aria-selected', String(i === select.selectedIndex));
        const s = document.createElement('span'); s.textContent = o.textContent; li.appendChild(s);
        if (i === select.selectedIndex) { const c = document.createElement('i'); c.className = 'fa-solid fa-check'; c.setAttribute('aria-hidden', 'true'); li.appendChild(c); }
        menu.appendChild(li);
        return li;
      });
    }
    function setActive(i) {
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach(function (li, k) { li.classList.toggle('is-active', k === active); });
      items[active].scrollIntoView({ block: 'nearest' });
    }
    function place() {
      const r = trigger.getBoundingClientRect();
      menu.style.minWidth = Math.max(r.width, 170) + 'px';
      menu.style.top = (r.bottom + 6) + 'px';
      if (document.documentElement.dir === 'rtl') { menu.style.right = (window.innerWidth - r.right) + 'px'; menu.style.left = 'auto'; }
      else { menu.style.left = Math.min(r.left, window.innerWidth - 190) + 'px'; menu.style.right = 'auto'; }
    }
    function open() {
      if (select.disabled) return;
      build(); menu.hidden = false; place();
      trigger.setAttribute('aria-expanded', 'true');
      setActive(Math.max(0, select.selectedIndex));
    }
    function close(focus) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (focus) trigger.focus();
    }
    function choose(i) {
      close(true);
      if (i === select.selectedIndex) return;
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    }
    trigger.addEventListener('click', function () { menu.hidden ? open() : close(); });
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (menu.hidden) open(); else setActive(active + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if ((e.key === 'Enter' || e.key === ' ') && !menu.hidden) { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') close(true);
      else if (e.key === 'Tab') close();
    });
    menu.addEventListener('click', function (e) { const li = e.target.closest('.cs-option'); if (li) choose(Number(li.dataset.index)); });
    menu.addEventListener('mousemove', function (e) { const li = e.target.closest('.cs-option'); if (li) setActive(items.indexOf(li)); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !trigger.contains(e.target)) close(); });
    window.addEventListener('resize', function () { close(); });
    window.addEventListener('scroll', function () { close(); }, true);
    select.addEventListener('change', sync);
    new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled'] });
    document.addEventListener('portal:languagechange', function () { setTimeout(sync, 0); });
    sync();
  }
  function init() { document.querySelectorAll('select[data-custom-select]').forEach(enhance); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.enhanceCustomSelect = enhance;
})();
