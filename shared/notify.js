(function () {
    if (window.notify) return;

    const FONT = 'var(--font-ui)';

    function bindMessage(element, message) {
        const render = () => {
            const value = typeof message === 'function' ? message() : message;
            element.textContent = String(value ?? '');
        };
        render();
        if (typeof message !== 'function') return () => {};
        document.addEventListener('portal:languagechange', render);
        return () => document.removeEventListener('portal:languagechange', render);
    }

    // ---------------------------------------------------------------- toasts
    // Card-style popups in the top corner of the reading direction (top-right in
    // LTR, top-left in RTL). Same public API as before: notify.success / error /
    // info(message, opts) - plus warning, optional title and an action button.
    //   opts.title     string | () => string
    //   opts.duration  ms (0 = stays until closed); default depends on the type
    //   opts.action    { label, href | onClick }  - button inside the toast
    //   opts.onClick   makes the whole toast clickable
    const MAX_VISIBLE = 4;
    const DURATION = { success: 4000, info: 5000, warning: 6000, error: 8000 };
    const ICON_PATH = {
        success: '<path d="M5 13l4 4L19 7"/>',
        error: '<path d="M6 6l12 12M18 6L6 18"/>',
        warning: '<path d="M12 6.5v7"/><circle cx="12" cy="17.5" r="1.3" fill="currentColor" stroke="none"/>',
        info: '<path d="M12 10.5v7"/><circle cx="12" cy="6.8" r="1.3" fill="currentColor" stroke="none"/>'
    };
    const visible = [];
    const queue = [];

    function injectStyles() {
        if (document.getElementById('notifyStyles')) return;
        const style = document.createElement('style');
        style.id = 'notifyStyles';
        style.textContent = [
            '#notifyToastHost{position:fixed;inset-block-start:max(16px,env(safe-area-inset-top));inset-inline-end:16px;z-index:99999;',
            'display:flex;flex-direction:column;gap:10px;width:min(380px,calc(100vw - 32px));pointer-events:none;font-family:' + FONT + '}',
            '@media (max-width:600px){#notifyToastHost{inset-inline:12px;width:auto}}',
            '#notifyToastHost .ntf-toast{--c:var(--blue-600,#002BFF);--x:28px;position:relative;overflow:hidden;pointer-events:auto;display:flex;align-items:flex-start;gap:12px;',
            'box-sizing:border-box;width:100%;padding:12px 14px;border-radius:12px;background:var(--bg-card,var(--surface,#fff));color:var(--text-main,#1E2A4A);',
            'border:1px solid var(--border,#E6EBF5);border-inline-start:4px solid var(--c);box-shadow:0 10px 30px rgba(15,23,42,.16),0 2px 6px rgba(15,23,42,.08);',
            'font-size:var(--fs-base,14px);line-height:1.5;opacity:0;transform:translateX(var(--x));touch-action:pan-y;',
            'transition:opacity .22s ease,transform .22s cubic-bezier(.2,.8,.2,1)}',
            'html[dir="rtl"] #notifyToastHost .ntf-toast{--x:-28px}',
            '#notifyToastHost .ntf-toast.is-in{opacity:1;transform:none}',
            '#notifyToastHost .ntf-toast.is-out{opacity:0;transform:translateX(var(--x))}',
            '#notifyToastHost .ntf-toast.is-clickable{cursor:pointer}',
            '#notifyToastHost .ntf-toast.is-success{--c:#16a34a}#notifyToastHost .ntf-toast.is-error{--c:#dc2626}',
            '#notifyToastHost .ntf-toast.is-warning{--c:#d97706}#notifyToastHost .ntf-toast.is-info{--c:var(--blue-600,#002BFF)}',
            '#notifyToastHost .ntf-icon{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff}',
            '#notifyToastHost .ntf-icon svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
            '#notifyToastHost .ntf-body{flex:1;min-width:0}',
            '#notifyToastHost .ntf-title{font-weight:800;margin-bottom:1px;word-break:break-word}',
            '#notifyToastHost .ntf-msg{font-weight:600;word-break:break-word}',
            '#notifyToastHost .ntf-title:not([hidden])+.ntf-msg{font-weight:500;color:var(--text-muted,#6B7A99)}',
            '#notifyToastHost .ntf-title[hidden]{display:none}',
            '#notifyToastHost .ntf-action{margin-top:8px;display:inline-block;padding:5px 12px;border-radius:8px;border:1px solid var(--c);background:transparent;color:var(--c);',
            'font:inherit;font-size:var(--fs-sm,13px);font-weight:700;cursor:pointer;text-decoration:none}',
            '#notifyToastHost .ntf-action:hover{background:var(--c);color:#fff}',
            '#notifyToastHost .ntf-close{flex:none;margin:-4px -6px 0 0;width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--text-muted,#6B7A99);cursor:pointer;font-size:16px;line-height:1}',
            'html[dir="rtl"] #notifyToastHost .ntf-close{margin:-4px 0 0 -6px}',
            '#notifyToastHost .ntf-close:hover{background:var(--bg,#F3F6FC);color:var(--text-main,#1E2A4A)}',
            '#notifyToastHost .ntf-close:focus-visible,#notifyToastHost .ntf-action:focus-visible{outline:2px solid var(--c);outline-offset:2px}',
            '#notifyToastHost .ntf-bar{position:absolute;inset-inline:0;inset-block-end:0;height:3px;background:var(--c);opacity:.55;transform-origin:left center;',
            'animation:ntf-bar linear forwards}',
            'html[dir="rtl"] #notifyToastHost .ntf-bar{transform-origin:right center}',
            '#notifyToastHost .ntf-toast.is-paused .ntf-bar{animation-play-state:paused}',
            '@keyframes ntf-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}',
            '@media (prefers-reduced-motion:reduce){#notifyToastHost .ntf-toast{transition:none}#notifyToastHost .ntf-bar{display:none}}'
        ].join('');
        document.head.appendChild(style);
    }

    function ensureToastHost() {
        let host = document.getElementById('notifyToastHost');
        if (host) return host;
        injectStyles();
        host = document.createElement('div');
        host.id = 'notifyToastHost';
        host.setAttribute('aria-live', 'polite');
        host.setAttribute('aria-atomic', 'false');
        document.body.appendChild(host);
        return host;
    }

    function showNext() {
        while (queue.length && visible.length < MAX_VISIBLE) mountToast(queue.shift());
    }

    function toast(type, message, opts) {
        opts = opts || {};
        if (!ICON_PATH[type]) type = 'info';
        // Same plain-text toast already on screen: keep one card and restart its timer.
        if (typeof message === 'string' && !opts.title) {
            const dup = visible.find(t => t.type === type && t.message === message);
            if (dup) { dup.restart(); return; }
        }
        queue.push({ type: type, message: message, opts: opts });
        showNext();
    }

    function mountToast(item) {
        const type = item.type, opts = item.opts;
        const host = ensureToastHost();
        const duration = opts.duration != null ? opts.duration : DURATION[type];

        const card = document.createElement('div');
        card.className = 'toast ntf-toast is-' + type + (opts.onClick ? ' is-clickable' : '');
        card.setAttribute('role', type === 'error' || type === 'warning' ? 'alert' : 'status');
        card.innerHTML =
            '<span class="ntf-icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + ICON_PATH[type] + '</svg></span>' +
            '<div class="ntf-body"><div class="ntf-title" hidden></div><div class="ntf-msg"></div></div>' +
            '<button type="button" class="ntf-close" data-i18n-aria-label="action.close" aria-label="Close">&#10005;</button>' +
            (duration > 0 ? '<span class="ntf-bar" aria-hidden="true"></span>' : '');

        const unbinds = [];
        const titleEl = card.querySelector('.ntf-title');
        const msgEl = card.querySelector('.ntf-msg');
        msgEl.dir = 'auto';
        unbinds.push(bindMessage(msgEl, item.message));
        if (opts.title) { titleEl.hidden = false; titleEl.dir = 'auto'; unbinds.push(bindMessage(titleEl, opts.title)); }

        let dismissed = false, timer = null, remaining = duration, startedAt = 0;
        const bar = card.querySelector('.ntf-bar');

        function dismiss(immediate) {
            if (dismissed) return;
            dismissed = true;
            clearTimeout(timer);
            unbinds.forEach(function (u) { u(); });
            const i = visible.indexOf(handle);
            if (i > -1) visible.splice(i, 1);
            const done = function () { card.remove(); showNext(); };
            if (immediate === true || matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
            card.classList.remove('is-in');
            card.classList.add('is-out');
            setTimeout(done, 230);
        }
        function arm() {
            if (!(duration > 0) || dismissed) return;
            clearTimeout(timer);
            startedAt = Date.now();
            timer = setTimeout(function () { dismiss(); }, remaining);
            if (bar) { bar.style.animationDuration = remaining + 'ms'; }
            card.classList.remove('is-paused');
        }
        function pause() {
            if (!(duration > 0) || dismissed || !timer) return;
            clearTimeout(timer); timer = null;
            remaining = Math.max(800, remaining - (Date.now() - startedAt));
            card.classList.add('is-paused');
        }
        function resume() { if (duration > 0 && !dismissed && !timer) arm(); }

        if (opts.action && opts.action.label) {
            const a = document.createElement(opts.action.href ? 'a' : 'button');
            a.className = 'ntf-action';
            if (opts.action.href) a.href = opts.action.href; else a.type = 'button';
            a.textContent = String(opts.action.label);
            a.addEventListener('click', function (e) {
                e.stopPropagation();
                if (typeof opts.action.onClick === 'function') opts.action.onClick(e);
                dismiss();
            });
            card.querySelector('.ntf-body').appendChild(a);
        }
        card.querySelector('.ntf-close').addEventListener('click', function (e) { e.stopPropagation(); dismiss(); });
        if (typeof opts.onClick === 'function') {
            card.addEventListener('click', function () { opts.onClick(); dismiss(); });
        }
        card.addEventListener('pointerenter', pause);
        card.addEventListener('pointerleave', resume);
        card.addEventListener('focusin', pause);
        card.addEventListener('focusout', resume);
        card.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); dismiss(); } });

        // Swipe sideways to dismiss (touch / pen / mouse drag).
        let dragX = null;
        card.addEventListener('pointerdown', function (e) { if (e.target.closest('button,a')) return; dragX = e.clientX; });
        card.addEventListener('pointermove', function (e) {
            if (dragX === null) return;
            const dx = e.clientX - dragX;
            if (Math.abs(dx) > 6) { card.style.transition = 'none'; card.style.transform = 'translateX(' + dx + 'px)'; card.style.opacity = String(Math.max(.2, 1 - Math.abs(dx) / 220)); }
        });
        function endDrag(e) {
            if (dragX === null) return;
            const dx = e.clientX - dragX; dragX = null;
            card.style.transition = '';
            if (Math.abs(dx) > 90) { card.style.transform = ''; card.style.opacity = ''; dismiss(); }
            else { card.style.transform = ''; card.style.opacity = ''; }
        }
        card.addEventListener('pointerup', endDrag);
        card.addEventListener('pointercancel', endDrag);

        const handle = { type: type, message: item.message, dismiss: dismiss, restart: function () { remaining = duration; if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; } arm(); } };
        visible.push(handle);
        host.appendChild(card);
        requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('is-in'); }); });
        arm();
    }

    function dismissAll() {
        queue.length = 0;
        visible.slice().forEach(function (t) { t.dismiss(true); });
    }

    let dialogSequence = 0;
    function describeModal(overlay) {
        overlay.className = 'modal-overlay';
        const card = overlay.firstElementChild;
        const message = overlay.querySelector('[data-role="message"]');
        message.id = 'notify-dialog-message-' + (++dialogSequence);
        card.classList.add('modal');
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-modal', 'true');
        card.setAttribute('aria-labelledby', message.id);
        return document.activeElement;
    }

    function keepModalFocus(event, overlay) {
        if (event.key !== 'Tab') return;
        const fields = [...overlay.querySelectorAll('textarea, button:not(:disabled)')];
        const first = fields[0], last = fields.at(-1);
        if (!overlay.contains(document.activeElement) ||
            (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
        }
    }

    function confirmModal(message, opts) {
        opts = opts || {};

        return new Promise(function (resolve) {
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);' +
                'display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;';
            overlay.innerHTML =
                '<div style="background:var(--bg-card,var(--surface));padding:26px;border-radius:var(--radius-lg,16px);' +
                'max-width:560px;width:100%;box-shadow:0 20px 40px rgba(0,0,0,0.2);font-family:' + FONT + ';">' +
                '<div data-role="message" style="font-weight:800;font-size:16px;color:var(--text-main,#1E2A4A);margin-bottom:18px;' +
                'line-height:1.5;"></div>' +
                '<div style="display:flex;gap:8px;">' +
                '<button data-act="cancel" style="flex:1;padding:10px;border-radius:var(--radius-sm,8px);' +
                'border:1px solid var(--border,#E6EBF5);background:var(--bg);cursor:pointer;font-weight:700;' +
                'font-family:' + FONT + ';"></button>' +
                '<button data-act="confirm" style="flex:1;padding:10px;border-radius:var(--radius-sm,8px);' +
                'border:none;background:var(--blue-600);color:var(--action-text);cursor:pointer;font-weight:700;' +
                'font-family:' + FONT + ';"></button>' +
                '</div></div>';
            const previousFocus = describeModal(overlay);
            const unbindMessage = bindMessage(overlay.querySelector('[data-role="message"]'), message);
            const cancelBtn = overlay.querySelector('[data-act="cancel"]');
            const confirmBtn = overlay.querySelector('[data-act="confirm"]');
            const unbindCancel = bindMessage(cancelBtn, opts.cancelLabel || (() => T('action.cancel')));
            const unbindConfirm = bindMessage(confirmBtn, opts.confirmLabel || (() => T('action.confirm')));

            function close(result) {
                unbindMessage();
                unbindCancel();
                unbindConfirm();
                overlay.remove();
                document.removeEventListener('keydown', onKey);
                previousFocus?.focus();
                resolve(result);
            }
            function onKey(e) {
                keepModalFocus(e, overlay);
                if (e.key === 'Escape') { e.preventDefault(); close(false); }
            }
            cancelBtn.addEventListener('click', function () { close(false); });
            confirmBtn.addEventListener('click', function () { close(true); });
            overlay.addEventListener('click', function (e) { if (e.target === overlay) close(false); });
            document.addEventListener('keydown', onKey);

            document.body.appendChild(overlay);
            confirmBtn.focus();
        });
    }

    function promptModal(message, opts) {
        opts = opts || {};

        return new Promise(function (resolve) {
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);' +
                'display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;';
            overlay.innerHTML =
                '<div style="background:var(--bg-card,var(--surface));padding:26px;border-radius:var(--radius-lg,16px);' +
                'max-width:560px;width:100%;box-shadow:0 20px 40px rgba(0,0,0,0.2);font-family:' + FONT + ';">' +
                '<div data-role="message" style="font-weight:800;font-size:16px;color:var(--text-main,#1E2A4A);margin-bottom:12px;' +
                'line-height:1.5;"></div>' +
                '<textarea rows="3" style="width:100%;box-sizing:border-box;padding:10px 12px;' +
                'border:1px solid var(--border,#E6EBF5);border-radius:var(--radius-sm,8px);font-size:var(--fs-base);' +
                'font-family:' + FONT + ';margin-bottom:14px;resize:vertical;"></textarea>' +
                '<div style="display:flex;gap:8px;">' +
                '<button data-act="cancel" style="flex:1;padding:10px;border-radius:var(--radius-sm,8px);' +
                'border:1px solid var(--border,#E6EBF5);background:var(--bg);cursor:pointer;font-weight:700;' +
                'font-family:' + FONT + ';"></button>' +
                '<button data-act="confirm" style="flex:1;padding:10px;border-radius:var(--radius-sm,8px);' +
                'border:none;background:var(--blue-600);color:var(--action-text);cursor:pointer;font-weight:700;' +
                'font-family:' + FONT + ';"></button>' +
                '</div></div>';
            const previousFocus = describeModal(overlay);
            const unbindMessage = bindMessage(overlay.querySelector('[data-role="message"]'), message);
            const textarea = overlay.querySelector('textarea');
            if (opts.defaultValue) textarea.value = opts.defaultValue;
            const cancelBtn = overlay.querySelector('[data-act="cancel"]');
            const confirmBtn = overlay.querySelector('[data-act="confirm"]');
            const unbindCancel = bindMessage(cancelBtn, opts.cancelLabel || (() => T('action.cancel')));
            const unbindConfirm = bindMessage(confirmBtn, opts.confirmLabel || (() => T('action.confirm')));

            function close(result) {
                unbindMessage();
                unbindCancel();
                unbindConfirm();
                overlay.remove();
                document.removeEventListener('keydown', onKey);
                previousFocus?.focus();
                resolve(result);
            }
            function onKey(e) {
                keepModalFocus(e, overlay);
                if (e.key === 'Escape') { e.preventDefault(); close(null); }
            }
            cancelBtn.addEventListener('click', function () { close(null); });
            confirmBtn.addEventListener('click', function () { close(textarea.value); });
            overlay.addEventListener('click', function (e) { if (e.target === overlay) close(null); });
            document.addEventListener('keydown', onKey);

            document.body.appendChild(overlay);
            textarea.focus();
        });
    }

    window.notify = {
        success: function (msg, opts) { toast('success', msg, opts); },
        error: function (msg, opts) { toast('error', msg, opts); },
        info: function (msg, opts) { toast('info', msg, opts); },
        warning: function (msg, opts) { toast('warning', msg, opts); },
        dismissAll: dismissAll,
        confirm: confirmModal,
        prompt: promptModal
    };

    window.alert = function (msg) { toast('info', msg); };
})();
