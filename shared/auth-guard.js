/*
  MDCEO Portal - Shared Access Control Script (v2 - hardened)
  -------------------------------------------------------------
  SECURITY REWRITE (Aug 2026): this file used to trust whatever was sitting
  in localStorage ("userSession": { permissions, page_xxx: 'yes'/'no', ... }).
  Anyone could open DevTools, edit those fields, and grant themselves
  administrator rights or access to any page/data - nothing on the server
  ever re-checked it. This version fixes that by:

    1) Using real Supabase Auth (supabase.auth.signInWithPassword at login,
       see index.html) instead of a home-grown username/password table
       check. The session Supabase keeps in localStorage is a signed JWT -
       a user can look at it but cannot forge or edit it, unlike the old
       plain JSON blob.
    2) Re-reading the user's role/page-access from the `profiles` table on
       EVERY page load, straight from Supabase (protected by RLS - see
       security_migration.sql), instead of trusting a cached value.
    3) Never selecting/handling the `password` column from the client at
       all - password re-confirmation (guardUpload) now works by asking
       Supabase Auth to re-verify the password (signInWithPassword again),
       so the plaintext password is never read out of the database.

  Include this on EVERY protected page, right after the Supabase JS library
  <script> tag in <head>:

      <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
      <script src="auth-guard.js"></script>

  This file is now ASYNC: it hides the page (body starts hidden via CSS
  injected below) until the server-side check finishes, then either shows
  the page or renders the access-denied screen. Pages should NOT assume
  window.currentUserRole / window.canAccessFiles / window.canEditDashboard
  are available synchronously at <script> time anymore - wait for the
  'authguard:ready' event on `document` if you need them early:

      document.addEventListener('authguard:ready', function () {
          // window.currentUserRole, window.canAccessFiles, window.canEditDashboard
          // are guaranteed to be set at this point.
      });
*/
(function () {
    const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
    const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
    const guardClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    window.__guardClient = guardClient; // reused by pages that need the same authed client

    // Install company scoping before any page script can start its queries.
    window.installCompanySwitcher?.(guardClient);

    const GUARD_SRC = document.currentScript?.src || '';
    function loadMfaScript() {
        if (window.MDCEO_MFA) return Promise.resolve();
        return new Promise(function (resolve) {
            if (!GUARD_SRC) { resolve(); return; }
            const s = document.createElement('script');
            s.src = new URL('mfa.js?v=20261207', GUARD_SRC).href;
            s.onload = function () { resolve(); };
            s.onerror = function () { console.error('AuthGuard: mfa.js could not be loaded - two-step verification NOT enforced'); resolve(); };
            document.head.appendChild(s);
        });
    }

    // Pages that ONLY the "administrator" (super-admin) role can open.
    const ADMIN_ONLY_PAGES = ['team_overview.html', 'final-approval.html', 'permissions.html'];

    // approvals.html: open to any admin-permission role (admin AND super_admin -
    // matches public.is_portal_admin() on the database side, which already
    // treats them the same for RLS). This is also where the full engineer
    // directory is loaded (for the "المهندس المختص" override dropdown), so
    // any admin can see all engineers from here, not just the super-admin.
    const ADMIN_AND_SUPER_ADMIN_PAGES = ['approvals.html', 'requests-summary.html'];

    // Pages every logged-in user can always reach, no matter what.
    const ALWAYS_ALLOWED_PAGES = ['index.html', 'settings.html'];

    // Contractor accounts always see this page (their core page). Any OTHER
    // role can also be granted it explicitly via the page_contractor_submit
    // checkbox in permissions.html - e.g. an admin who wants to preview the
    // contractor's submission form, or an employee who occasionally submits
    // on a contractor's behalf.
    const CONTRACTOR_ONLY_PAGES = ['contractor-submit.html'];

    // Engineer review page - open to whichever profiles have is_engineer = true
    // (checked against the `profiles` row itself, not the permissions role,
    // since an engineer keeps their normal admin/limited/no_files role too).
    const ENGINEER_ONLY_PAGES = ['engineer-review.html'];

    // Excavation requests page: contractors (their core flow), consultants /
    // engineers (is_engineer) and admins can open it. Plain employees
    // (limited / no_files) without any of those flags cannot.
    const EXCAVATION_PAGES = ['excavation.html'];

    // Maps each controllable page filename to its yes/no column in `profiles`.
    const PAGE_COLUMNS = {
        'performance.html': 'page_performance',
        'individual-performance.html': 'page_performance',
        'summary.html': 'page_summary',
        'task-list.html': 'page_task',
        'home.html': 'page_home',
        'weekly_report.html': 'page_weekly_report',
        'weekly_report_view.html': 'page_weekly_report',
        'general_by_activity.html': 'page_general_by_activity'
    };

    // SECURITY FIX (Aug 2026): username/email بييجوا من الـ DB (أو من
    // document.referrer اللي في نظرية بيكون قابل للتلاعب) وبيتحطوا جوه
    // innerHTML - escapeHtml() بيمنع أي HTML/سكريبت فيهم من إنه يتنفّذ.
    function escapeHtml(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // ---------------------------------------------------------------------
    // "أي صفحة يقدر يشوفها فعلاً" - مش صفحة واحدة متحددة مسبقًا. مستخدمة في
    // حالتين: (1) بعد تسجيل الدخول مباشرة (index.html) - عشان ميدخلش على
    // صفحة افتراضية زي home.html وهو أصلاً مالوش صلاحية عليها فيتفاجئ
    // برسالة "ماعندكش صلاحية" أول ما يدخل. (2) كـ fallback لما نرفض دخوله
    // لصفحة ومفيش referrer نرجعه له - بدل ما نرمي "performance.html" ثابتة
    // (اللي هو أصلاً ممكن يكون مالوش صلاحية عليها برضه ويدخل في حلقة رفض).
    //
    // الترتيب هنا بيمثل أولوية منطقية بس (مين الأنسب كصفحة هبوط)، مش قايمة
    // صلاحيات - كل صفحة لسه بتتفحص بـ pageIsAllowed() الحقيقية قبل ما تترشح.
    const REDIRECT_PRIORITY_PAGES = [
        'home.html', 'task-list.html', 'summary.html', 'performance.html', 'issue-risk-register.html',
        'general_by_activity.html', 'weekly_report.html', 'weekly_report_view.html',
        'approvals.html', 'team_overview.html', 'engineer-review.html',
        'contractor-submit.html', 'excavation.html', 'permissions.html'
    ];

    function firstAccessiblePage(profile, role) {
        if (!profile || !role || role === 'blocked') return null;
        for (const page of REDIRECT_PRIORITY_PAGES) {
            if (role !== 'super_admin' && ADMIN_ONLY_PAGES.includes(page)) continue;
            if (pageIsAllowed(profile, role, page) && (page !== 'engineer-review.html' || pageIsAllowed(profile, role, Routes.permissionFile('tasks')))) return page;
        }
        return null; // literally لا صفحة متاحة له - المتصل لازم يتعامل مع الحالة دي
    }
    // متاحة لأي صفحة تانية (زي index.html بعد نجاح تسجيل الدخول) عن طريق
    // window.getFirstAccessiblePage(profile, role)
    window.getFirstAccessiblePage = firstAccessiblePage;

    function currentPage() {
        let path = window.location.pathname.split('/').pop();
        return path || 'home.html';
    }

    // Hide the page body until we've verified the session server-side, so
    // protected content can't flash on screen before an access-denied
    // screen replaces it.
    const style = document.createElement('style');
    style.id = 'authguard-hide-style';
    style.textContent = 'body{visibility:hidden !important;}';
    document.documentElement.appendChild(style);
    function reveal() {
        const el = document.getElementById('authguard-hide-style');
        if (el) el.remove();
        document.body.classList.add('mdceo-page-ready');
    }

    function showWelcome(username, userId) {
        const storageKey = `mdceo-welcomed-${userId}`;
        try {
            if (sessionStorage.getItem(storageKey)) return;
            sessionStorage.setItem(storageKey, '1');
        } catch (e) { /* private browsing can deny storage; still show once */ }

        const toast = document.createElement('div');
        toast.className = 'mdceo-welcome-toast';
        toast.setAttribute('role', 'status');
        toast.innerHTML = '<i class="fa-solid fa-hand-sparkles" aria-hidden="true"></i>';
        const content = document.createElement('div');
        const title = document.createElement('strong');
        const renderTitle = () => {
            title.textContent = T('auth.welcome', { name: username?.trim() || T('auth.defaultUser') });
        };
        renderTitle();
        document.addEventListener('portal:languagechange', renderTitle);
        const note = document.createElement('span');
        note.setAttribute('data-i18n', 'auth.welcomeNote');
        content.append(title, note);
        toast.appendChild(content);
        document.body.appendChild(toast);
        window.setTimeout(function () {
            toast.classList.add('is-hiding');
            window.setTimeout(function () {
                document.removeEventListener('portal:languagechange', renderTitle);
                toast.remove();
            }, 300);
        }, 3600);
    }

    function showAccessDenied() {
        const profile = window.__currentProfile;
        const role = window.currentUserRole;
        const target = firstAccessiblePage(profile, role) ||
            (role !== 'blocked' && role ? Routes.permissionFile('settings') : Routes.permissionFile('login'));
        Routes.go(Routes.keyForFile(target) || 'login', undefined, { replace: true });
    }

    function pageIsAllowed(profile, role, pageName) {
        if (role === 'super_admin') return true;
        if (ALWAYS_ALLOWED_PAGES.includes(pageName)) return true;

        // Contractor accounts: always allowed (their core page). Everyone
        // else needs the explicit page_contractor_submit = 'yes' flag - if
        // it's not checked in permissions.html, this link/page is fully
        // off-limits, same as any other page_* flag.
        if (CONTRACTOR_ONLY_PAGES.includes(pageName)) {
            if (role === 'contractor') return true;
            const contractorFlag = (profile.page_contractor_submit || '').toString().trim().toLowerCase();
            return contractorFlag === 'yes';
        }
        if (EXCAVATION_PAGES.includes(pageName)) {
            if (role === 'contractor' || role === 'admin') return true;
            const exFlag = (profile.page_contractor_submit || '').toString().trim().toLowerCase();
            return !!profile.is_engineer || exFlag === 'yes';
        }
        if (role === 'contractor') return false;
        if (pageName === 'issue-risk-register.html' || pageName === 'issue-risk-editor.html') {
            return profile.page_register === 'yes';
        }

        // Engineer review page: gated on the is_engineer flag, not on role,
        // so it layers on top of whatever normal role the engineer already has.
        if (ENGINEER_ONLY_PAGES.includes(pageName)) return !!profile.is_engineer;

        if (ADMIN_AND_SUPER_ADMIN_PAGES.includes(pageName)) return role === 'admin' || role === 'super_admin';
        if (ADMIN_ONLY_PAGES.includes(pageName)) return false;
        const col = PAGE_COLUMNS[pageName];
        if (!col) return false;
        const val = (profile[col] || '').toString().trim().toLowerCase();
        return val === 'yes';
    }

    // Add shared account actions inside the existing navigation section.
    // Notification bell (request_notifications). One shared implementation
    // for every page: unread badge, dropdown list, mark-as-read, and a
    // realtime subscription so new notifications show up without a refresh.
    // Rows are created by the notify_request_change() DB trigger.
    // ------------------------------------------------------------------
    function injectNotificationBell(userId, role, profile) {
        if (document.getElementById('mdceoBell')) return;
        const slot = document.getElementById('app-notification-slot');
        if (!slot) {
            document.addEventListener('app-sidebar:ready', () => injectNotificationBell(userId, role, profile), { once: true });
            return;
        }

        if (!document.getElementById('mdceoBellStyle')) {
            const style = document.createElement('style');
            style.id = 'mdceoBellStyle';
            style.textContent =
                '.mdceo-bell-btn.has-unread svg{animation:mdceoBellRing 1.4s ease 1}' +
                '@keyframes mdceoBellRing{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}}' +
                '.mdceo-bell-badge[hidden]{display:none}' +
                '.mdceo-bell-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 16px;border-bottom:1px solid var(--border);font-weight:800;font-size:var(--fs-md);flex-shrink:0}' +
                '.mdceo-bell-head button{border:0;background:none;color:var(--blue-600);font:inherit;font-size:var(--fs-xs);font-weight:700;cursor:pointer;padding:0}' +
                '.mdceo-bell-list{overflow:auto;flex:1}' +
                '.mdceo-bell-item{display:block;width:100%;border:0;border-bottom:1px solid var(--border);background:var(--surface);font:inherit;text-align:start;padding:12px 16px;cursor:pointer;white-space:normal}' +
                '.mdceo-bell-item:hover{background:var(--surface-raised)}' +
                '.mdceo-bell-item.unread{background:var(--blue-50);border-inline-start:4px solid var(--blue-600)}' +
                '.mdceo-bell-item .t{font-size:var(--fs-sm);font-weight:800;line-height:1.5}' +
                '.mdceo-bell-item .m{font-size:var(--fs-xs);color:var(--text);margin-top:3px;line-height:1.5;word-break:break-word}' +
                '.mdceo-bell-item .d{font-size:var(--fs-xs);color:var(--muted);margin-top:4px}' +
                '.mdceo-bell-empty{padding:30px 16px;text-align:center;color:var(--muted);font-size:var(--fs-sm)}';
            document.head.appendChild(style);
        }

        const wrap = document.createElement('div');
        wrap.id = 'mdceoBell';
        wrap.className = 'mdceo-bell';
        wrap.innerHTML =
            '<button type="button" class="app-nav-item mdceo-bell-btn" aria-haspopup="dialog" aria-controls="app-notifications" aria-expanded="false" data-i18n-title="notification.title">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6v3.6c0 .5-.2 1-.5 1.4L4 15.3c-.7.9-.1 2.2 1.1 2.2h13.8c1.2 0 1.8-1.3 1.1-2.2L18.5 13c-.3-.4-.5-.9-.5-1.4V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 2.8-2H9.2A3 3 0 0 0 12 22z"/></svg><span class="app-nav-label" data-i18n="notification.title">Notifications</span><span class="mdceo-bell-badge" hidden>0</span></button>' +
            '<div class="mdceo-bell-panel" id="app-notifications" role="dialog" aria-labelledby="app-notification-title">' +
            '<div class="mdceo-bell-head"><span id="app-notification-title" data-role="title"></span><button type="button" data-role="readall"></button></div>' +
            '<div class="mdceo-bell-list"></div></div>';

        slot.appendChild(wrap);
        window.applyTranslations(wrap);

        const btn = wrap.querySelector('.mdceo-bell-btn');
        const panelRoot = wrap.querySelector('.mdceo-bell-panel');
        const badge = wrap.querySelector('.mdceo-bell-badge');
        const listEl = panelRoot.querySelector('.mdceo-bell-list');
        const titleEl = panelRoot.querySelector('[data-role="title"]');
        const readAllBtn = panelRoot.querySelector('[data-role="readall"]');
        let items = [];
        let loading = true;

        function kindText(kind, fallback) {
            const key = 'notification.' + kind;
            return Object.hasOwn(window.getDictionary().en, key) ? T(key) : (fallback || kind || '');
        }

        function targetFor(n) {
            const key = role === 'contractor' ? 'contractor-submit' :
                n.kind === 'pending_engineer' && profile.is_engineer ? 'engineer-review' : 'approvals';
            const file = key === 'engineer-review' ? Routes.permissionFile('tasks') : Routes.permissionFile(key);
            if (pageIsAllowed(profile, role, file)) {
                return Routes.href(key, role === 'contractor' ? { request: n.request_id } : undefined);
            }
            const fallback = firstAccessiblePage(profile, role);
            const fallbackKey = fallback && Routes.keyForFile(fallback);
            return Routes.href(fallbackKey || 'settings');
        }

        function render() {
            titleEl.textContent = T('notification.title');
            readAllBtn.textContent = T('notification.readAll');
            const unread = items.filter(function (n) { return !n.is_read; }).length;
            badge.hidden = unread === 0;
            btn.classList.toggle('has-unread', unread > 0);
            badge.textContent = unread > 99 ? '99+' : String(unread);
            readAllBtn.style.display = unread ? '' : 'none';
            listEl.textContent = '';
            if (!items.length) {
                const empty = document.createElement('div');
                empty.className = 'mdceo-bell-empty';
                empty.textContent = T(loading ? 'notification.loading' : 'notification.empty');
                listEl.appendChild(empty);
                return;
            }
            items.forEach(function (n) {
                const el = document.createElement('button');
                el.type = 'button';
                el.className = 'mdceo-bell-item' + (n.is_read ? '' : ' unread');
                const t = document.createElement('div'); t.className = 't'; t.dir = 'auto'; t.textContent = kindText(n.kind, n.title);
                const m = document.createElement('div'); m.className = 'm'; m.dir = 'auto'; m.textContent = n.message || '';
                const d = document.createElement('div'); d.className = 'd';
                d.textContent = portalFormatDate(n.created_at, { dateStyle: 'medium', timeStyle: 'short' });
                el.appendChild(t); el.appendChild(m); el.appendChild(d);
                el.addEventListener('click', async function () {
                    if (!n.is_read) {
                        n.is_read = true;
                        render();
                        await guardClient.from('request_notifications').update({ is_read: true }).eq('id', n.id);
                    }
                    window.location.href = targetFor(n);
                });
                listEl.appendChild(el);
            });
        }

        async function load() {
            const res = await guardClient
                .from('request_notifications')
                .select('id, request_id, kind, title, message, is_read, created_at')
                .order('created_at', { ascending: false })
                .limit(40);
            loading = false;
            if (res.error) {
                render();
                return;
            }
            items = res.data || [];
            render();
        }

        // The panel lives on <body> (not inside the scrolling/clipping sidebar) and is
        // positioned next to the bell button.
        const panel = wrap.querySelector('.mdceo-bell-panel');
        document.body.appendChild(panel);

        function positionPanel() {
            const r = btn.getBoundingClientRect();
            const rtl = document.documentElement.dir === 'rtl';
            const gap = 10, vh = window.innerHeight, vw = window.innerWidth;
            const sb = btn.closest('.app-sidebar').getBoundingClientRect();
            const width = Math.min(380, vw - sb.width - 2 * gap);
            panel.style.width = width + 'px';
            panel.style.maxHeight = Math.min(480, vh - 2 * gap) + 'px';
            const h = Math.min(panel.offsetHeight || 480, vh - 2 * gap);
            const top = Math.max(gap, Math.min(r.bottom - h, vh - h - gap));
            panel.style.top = top + 'px';
            panel.style.bottom = 'auto';
            if (rtl) { panel.style.left = 'auto'; panel.style.right = (vw - sb.left + gap) + 'px'; }
            else { panel.style.right = 'auto'; panel.style.left = (sb.right + gap) + 'px'; }
        }

        function isOpen() { return panel.classList.contains('is-open'); }
        function setPanelOpen(open) {
            panel.classList.toggle('is-open', open);
            wrap.classList.toggle('open', open);
            btn.setAttribute('aria-expanded', String(open));
            if (open) positionPanel();
        }

        btn.addEventListener('click', event => { event.stopPropagation(); setPanelOpen(!isOpen()); });
        document.addEventListener('click', event => {
            if (isOpen() && !wrap.contains(event.target) && !panel.contains(event.target)) setPanelOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && isOpen()) {
                event.preventDefault();
                setPanelOpen(false);
                btn.focus();
            }
        });
        window.addEventListener('resize', () => { if (isOpen()) positionPanel(); });
        wrap.closest('.app-sidebar').addEventListener('scroll', () => { if (isOpen()) positionPanel(); }, { passive: true });
        readAllBtn.addEventListener('click', async function () {
            items.forEach(function (n) { n.is_read = true; });
            render();
            await guardClient.from('request_notifications').update({ is_read: true })
                .eq('recipient', userId).eq('is_read', false);
        });

        document.addEventListener('portal:languagechange', render);
        render();
        load();

        let realtimeOk = false;
        // Realtime: a new row for this user -> refresh the list and badge (no popups;
        // notifications are shown only inside the bell dropdown).
        try {
            guardClient
                .channel('request-notifications-' + userId)
                .on('postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'request_notifications', filter: 'recipient=eq.' + userId },
                    load)
                .subscribe(status => { realtimeOk = status === 'SUBSCRIBED'; });
        } catch (e) { /* realtime unavailable: the 60s refresh below covers it */ }

        // Safety net when realtime is unavailable: refresh every 60s.
        setInterval(function () { if (!document.hidden && !realtimeOk) load(); }, 60000);
    }

    async function init() {
        const page = currentPage();

        // 1) Real Supabase Auth session (a signed JWT, not user-editable JSON).
        const { data: { session } } = await guardClient.auth.getSession();
        if (!session) {
            if (page !== 'index.html') {
                Routes.go('login', undefined, { replace: true });
            } else {
                reveal();
            }
            return;
        }
        window.__guardSession = session;

        // 2) Always re-fetch role/page-access from the server (RLS-protected
        //    `profiles` table), never from anything cached client-side.
        const [{ data: profile, error }, registerProfile] = await Promise.all([
            guardClient
            .from('profiles')
            .select('permissions, page_performance, page_summary, page_task, page_home, page_weekly_report, page_general_by_activity, page_contractor_submit, username, is_engineer, company_name, is_blocked')
            .eq('id', session.user.id)
            .single(),
            // Optional permission remains compatible with deployments lacking this column.
            guardClient.from('profiles').select('page_register').eq('id', session.user.id).maybeSingle()
        ]);

        if (error || !profile) {
            console.error('AuthGuard: could not load profile', error);
            if (page !== 'index.html') {
                await guardClient.auth.signOut();
                Routes.go('login', undefined, { replace: true });
            } else {
                reveal();
            }
            return;
        }

        if (!registerProfile.error) profile.page_register = registerProfile.data?.page_register;

        const rawPerm = (profile.permissions || '').trim().toLowerCase();
        let role;
        // is_blocked overrides whatever the stored role is - this way blocking
        // someone never destroys/overwrites their real `permissions` value,
        // so unblocking them later restores their exact previous role.
        if (profile.is_blocked) role = 'blocked';
        else if (rawPerm === 'administrator') role = 'super_admin';
        else if (rawPerm === 'admin' || rawPerm === '') role = 'admin';
        else if (rawPerm === 'no_files') role = 'no_files';
        else if (rawPerm === 'limited') role = 'limited';
        else if (rawPerm === 'contractor') role = 'contractor';
        else role = 'blocked';

        // Two-step verification: a user whose account has an authenticator but
        // whose session is still "aal1" (password only), or whose role requires
        // MFA but has none yet, is sent back to the login page to finish it.
        if (page !== 'index.html' && role !== 'blocked') {
            await loadMfaScript();
            if (window.MDCEO_MFA) {
                const mfaStep = await window.MDCEO_MFA.gate(guardClient, profile, role);
                if (mfaStep !== 'ok') {
                    Routes.go('login', { mfa: mfaStep }, { replace: true });
                    return;
                }
            }
        }

        window.currentUserRole = role;
        window.__currentProfile = profile;
        window.currentUsername = profile.username;
        window.currentUserEmail = session.user.email;
        window.currentUserIsEngineer = !!profile.is_engineer;
        window.currentCompanyName = (profile.company_name || '').trim() || null;
        window.canAccessFiles = (role === 'admin' || role === 'super_admin');
        window.canEditDashboard = (role === 'admin' || role === 'super_admin');

        if (page !== 'index.html') {
            if (role === 'blocked') { showAccessDenied(); return; }
            if (role !== 'super_admin' && ADMIN_ONLY_PAGES.includes(page)) { showAccessDenied(); return; }
            const route = Routes.keyFor(location.href);
            const workflow = route === 'engineer-review' || route === 'final-approval';
            if (!pageIsAllowed(profile, role, page) ||
                (workflow && !pageIsAllowed(profile, role, Routes.permissionFile(route)))) {
                showAccessDenied();
                return;
            }
        }

        reveal();
        window.canAccessPortalPage = pageName => pageIsAllowed(profile, role, pageName);
        injectNotificationBell(session.user.id, role, profile);
        showWelcome(profile.username, session.user.id);

        document.dispatchEvent(new CustomEvent('authguard:ready', { detail: { role, profile } }));

        function applyElementGuards() {
            if (!window.canAccessFiles) {
                document.querySelectorAll('.file-protected, [data-file-link]').forEach(function (el) {
                    el.style.display = 'none';
                });
            }
            if (!window.canEditDashboard) {
                document.querySelectorAll('.admin-only').forEach(function (el) {
                    el.style.display = 'none';
                });
            }
            document.querySelectorAll('.nav-btn[href]').forEach(function (a) {
                let href = a.getAttribute('href');
                if (!href) return;
                if (!pageIsAllowed(profile, role, href.trim().toLowerCase())) {
                    a.style.display = 'none';
                }
            });
        }

        // BUGFIX (Aug 2026): this used to only run inside a
        // document.addEventListener('DOMContentLoaded', ...) handler. Because
        // init() is async and awaits two network round-trips (getSession,
        // then the profiles select) before reaching this point, the DOM has
        // almost always already finished loading by the time we get here -
        // so that listener was registered AFTER the event had already fired
        // and never actually ran. Nav links were never being hidden. Now we
        // just check document.readyState: if the DOM is already parsed, run
        // immediately; only attach the listener if we somehow got here
        // before DOMContentLoaded (e.g. a very fast/cached profile fetch).
        window.__applyNavGuards = function () {
            document.querySelectorAll('.nav-btn[href]').forEach(function (a) {
                const href = a.getAttribute('href');
                if (href && !pageIsAllowed(profile, role, href.trim().toLowerCase())) a.style.display = 'none';
            });
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', applyElementGuards);
        } else {
            applyElementGuards();
        }
    }

    window.logoutUser = async function () {
        const confirmed = await new Promise(function (resolve) {
            const dialog = document.createElement('dialog');
            dialog.className = 'mdceo-confirm-dialog';
            dialog.innerHTML = `<form method="dialog" style="padding:24px;min-width:min(360px,calc(100vw - 48px));font:inherit;color:var(--navy)"><h2 style="margin:0 0 8px"><span data-i18n="auth.logoutTitle"></span></h2><p style="margin:0 0 20px;color:var(--muted)"><span data-i18n="auth.logoutQuestion"></span></p><div style="display:flex;gap:10px;justify-content:flex-end"><button value="cancel"><span data-i18n="action.cancel"></span></button><button value="confirm" style="background:var(--blue-600);color:white;border:0"><span data-i18n="navLogout"></span></button></div></form>`;
            document.body.appendChild(dialog);
            dialog.addEventListener('close', function () { const ok = dialog.returnValue === 'confirm'; dialog.remove(); resolve(ok); }, { once: true });
            dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close('cancel'); });
            dialog.showModal();
        });
        if (!confirmed) return;
        try {
            const { error } = await guardClient.auth.signOut();
            if (error) throw error;
            try { sessionStorage.clear(); } catch (e) { /* storage may be unavailable */ }
            // Keep the language preference; clear only app-owned cached state.
            try { Object.keys(localStorage).filter(key => key.startsWith('mdceo-') || key === 'userSession').forEach(key => localStorage.removeItem(key)); } catch (e) { /* ignore */ }
            Routes.go('login', undefined, { replace: true });
        } catch (error) {
            console.error('Sign out failed', error);
            if (window.notify && window.notify.error) window.notify.error(T('auth.logoutError'));
            else window.alert(T('auth.logoutError'));
        }
    };

    // Re-verify identity by asking Supabase Auth to check the password again
    // (never reads the stored password/hash out to the client).
    //
    // IMPORTANT (two-step verification): this must NOT call signInWithPassword
    // on the real client - that would replace the user's verified (aal2)
    // session with a fresh password-only (aal1) one and bounce them back to the
    // code screen. A throw-away, non-persistent client checks the password
    // without touching the real session.
    window.reauthPassword = async function (typedPassword) {
        const email = window.currentUserEmail;
        if (!email) return false;
        const probe = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'mdceo-reauth-probe' }
        });
        const { error } = await probe.auth.signInWithPassword({ email: email, password: typedPassword });
        return !error;
    };

    // Wrap any "add / upload / save" action with this. Shows a password
    // re-entry modal and only runs onConfirmed() if the password matches.
    window.guardUpload = function (onConfirmed) {
        if (window.canEditDashboard === false) {
            notify.error(T('auth.editDenied'));
            return;
        }

        let modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);' +
            'display:flex;align-items:center;justify-content:center;z-index:9999;';
        modal.innerHTML = `
            <div style="background:var(--surface);padding:28px;border-radius:14px;max-width:360px;width:90%;
                        box-shadow:0 20px 40px rgba(0,0,0,0.2);font-family:var(--font-ui);">
                <div style="font-weight:800;font-size:var(--fs-lg);margin-bottom:6px;color:var(--navy);" data-i18n="auth.reauthTitle"></div>
                <div style="color:#64748b;font-size:var(--fs-sm);margin-bottom:16px;" data-i18n="auth.reauthMessage"></div>
                <input type="password" id="guard-pass-input" style="width:100%;box-sizing:border-box;padding:10px 12px;
                       border:1px solid var(--border);border-radius:8px;font-size:var(--fs-base);margin-bottom:8px;" data-i18n-placeholder="auth.password">
                <div id="guard-pass-error" style="color:#ef4444;font-size:var(--fs-xs);min-height:16px;margin-bottom:10px;"></div>
                <div style="display:flex;gap:8px;">
                    <button id="guard-pass-cancel" style="flex:1;padding:10px;border-radius:8px;border:1px solid var(--border);
                            background:var(--bg);cursor:pointer;font-weight:700;" data-i18n="action.cancel"></button>
                    <button id="guard-pass-confirm" style="flex:1;padding:10px;border-radius:8px;border:none;
                            background:var(--blue-600);color:var(--surface);cursor:pointer;font-weight:700;" data-i18n="action.confirm"></button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const input = modal.querySelector('#guard-pass-input');
        const errBox = modal.querySelector('#guard-pass-error');
        window.applyTranslations(modal);
        input.focus();

        function showError(key) {
            errBox.setAttribute('data-i18n', key);
            window.applyTranslations(errBox);
        }

        modal.querySelector('#guard-pass-cancel').onclick = function () { modal.remove(); };

        modal.querySelector('#guard-pass-confirm').onclick = async function () {
            const typed = input.value.trim();
            errBox.removeAttribute('data-i18n');
            errBox.innerText = '';
            if (!typed) { showError('auth.passwordRequired'); return; }
            try {
                const ok = await window.reauthPassword(typed);
                if (ok) {
                    modal.remove();
                    onConfirmed();
                } else {
                    showError('auth.passwordWrong');
                }
            } catch (e) {
                showError(window.portalErrorKey(e));
            }
        };

        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') modal.querySelector('#guard-pass-confirm').click();
        });
    };

    // Keep every legacy password entry point on the same policy-enforcing form.
    window.openChangePasswordModal = function () {
        const destination = Routes.href('settings', undefined, 'securitySection');
        if (currentPage() === 'settings.html') {
            const trigger = document.getElementById('openPassword');
            if (trigger) trigger.click();
            return;
        }
        window.location.assign(destination);
    };

    // Builds a short-lived signed URL for a file stored in the (now private)
    // task-attachments bucket, given either a bare storage path or the old
    // public-style URL string (kept for backward compatibility with rows
    // created before this fix - see security_migration.sql).
    window.getAttachmentSignedUrl = async function (storedValue, bucket, expirySeconds) {
        bucket = bucket || 'task-attachments';
        expirySeconds = expirySeconds || 3600;
        let path = storedValue || '';
        let marker = `/storage/v1/object/public/${bucket}/`;
        let idx = path.indexOf(marker);
        if (idx !== -1) path = decodeURIComponent(path.substring(idx + marker.length));
        const { data, error } = await guardClient.storage.from(bucket).createSignedUrl(path, expirySeconds);
        if (error || !data) return storedValue; // fall back rather than break the UI
        return data.signedUrl;
    };

    init();
})();
