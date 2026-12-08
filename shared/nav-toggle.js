/* =====================================================================
   MDCEO — Sidebar collapse/expand toggle (shared across all pages)
   Adds one floating icon button. Clicking it hides the sidebar nav;
   clicking it again (same icon, now sitting near the edge) brings it
   back. State is remembered per-browser via localStorage.
   ===================================================================== */
(function () {
    /* One canonical menu for every page. Pages may ship a partial/short nav
       (or none of the newer links); we fill in what is missing and put every
       link in the same order. Links the user is not allowed to open are
       hidden afterwards by auth-guard (window.__applyNavGuards). */
    var NAV_ITEMS = [
        { href: 'home.html',                 icon: 'fa-house',            key: 'navHome' },
        { href: 'summary.html',              icon: 'fa-chart-column',     key: 'navSummary' },
        { href: 'task-list.html',            icon: 'fa-list-check',       key: 'navTasks' },
        { href: 'general_by_activity.html',  icon: 'fa-layer-group',      key: 'navGeneral' },
        { href: 'approvals.html',            icon: 'fa-clipboard-check',  key: 'navApprovals' },
        { href: 'team_overview.html',        icon: 'fa-users',            key: 'navTeam' },
        { href: 'engineer-review.html',      icon: 'fa-user-check',       key: 'navEngineerReview' },
        { href: 'contractor-submit.html',    icon: 'fa-file-arrow-up',    key: 'navContractorSubmit' },
        { href: 'excavation.html',           icon: 'fa-person-digging',   key: 'navExcavation' },
        { href: 'performance.html',          icon: 'fa-chart-column',     key: 'navDashboard' },
        { href: 'individual-performance.html', icon: 'fa-user-gear',   key: 'navIndividualPerformance' },
        { href: 'performance-consolidated.html', icon: 'fa-layer-group',  key: 'navConsolidated' },
        { href: 'requests-summary.html',     icon: 'fa-list-ol',          key: 'navRequestsCount' },
        { href: 'issue-risk-register.html',  icon: 'fa-triangle-exclamation', key: 'navIssuesRisks' },
        { href: 'weekly_report.html',        icon: 'fa-file-lines',       key: 'navReport' },
        { href: 'weekly_report_view.html',   icon: 'fa-eye',              key: 'navReportView' },
        { href: 'permissions.html',          icon: 'fa-user-shield',      key: 'navPermissions' }
    ];

    function fileOf(href) {
        return (href || '').split(/[?#]/)[0].split('/').pop().toLowerCase();
    }

    function unifyNavLinks(nav) {
        var existing = {};
        Array.prototype.forEach.call(nav.querySelectorAll('a.nav-btn[href]'), function (a) {
            existing[fileOf(a.getAttribute('href'))] = a;
        });
        var anchor = nav.querySelector('.translate-btn, .logout-btn, [onclick*="openChangePasswordModal"]');
        var lastPlaced = null;
        NAV_ITEMS.forEach(function (item) {
            var a = existing[item.href];
            if (!a) {
                a = document.createElement('a');
                a.href = item.href;
                a.className = 'nav-btn';
                a.innerHTML = '<i class="fa-solid ' + item.icon + '" aria-hidden="true"></i> <span data-i18n="' + item.key + '"></span>';
            } else if (!a.querySelector('i')) {
                // text-only links (settings / register pages): same icon + translated label as everywhere else
                var icon = document.createElement('i');
                icon.className = 'fa-solid ' + item.icon;
                icon.setAttribute('aria-hidden', 'true');
                a.textContent = '';
                a.appendChild(icon);
                a.appendChild(document.createTextNode(' '));
                var label = document.createElement('span');
                label.setAttribute('data-i18n', item.key);
                a.appendChild(label);
            } else {
                a.removeAttribute('data-i18n'); // label lives on the inner span
            }
            // keep one order on every page; existing nodes (badges, active state) are moved, not recreated
            nav.insertBefore(a, lastPlaced ? lastPlaced.nextSibling : (nav.querySelector('.nav-btn') || anchor || null));
            lastPlaced = a;
        });
        // anything that must stay visible in the right order but is not listed (e.g. settings) stays after
        if (window.__applyNavGuards) window.__applyNavGuards();
    }

    function buildNavigation(nav) {
        if (nav.dataset.organized === 'true') return;

        var links = Array.prototype.slice.call(nav.querySelectorAll(':scope > .nav-btn'));
        if (!links.length) return;

        var brand = document.createElement('div');
        brand.className = 'nav-brand';
        brand.innerHTML = '<span class="nav-brand-icon"><i class="fa-solid fa-drafting-compass" aria-hidden="true"></i></span>' +
            '<span class="nav-brand-copy"><strong>MDCEO</strong><small data-i18n="navProjectPortal"></small></span>';
        nav.appendChild(brand);

        var primary = createSection(nav, 'primary');
        var organization = createSection(nav, 'organization');
        var reports = createSection(nav, 'reports');
        var utilities = document.createElement('div');
        utilities.className = 'nav-utilities';
        var utilityHeading = document.createElement('div');
        utilityHeading.className = 'nav-section-heading nav-utilities-heading';
        utilityHeading.setAttribute('data-i18n', 'navPreferences');
        utilities.appendChild(utilityHeading);

        links.forEach(function (link) {
            if (link.classList.contains('translate-btn') ||
                link.classList.contains('logout-btn') ||
                (link.getAttribute('onclick') || '').indexOf('openChangePasswordModal') !== -1) {
                utilities.appendChild(link);
                return;
            }

            var href = (link.getAttribute('href') || '').split(/[?#]/)[0].split('/').pop();
            if (href === 'home.html' || href === 'summary.html') {
                primary.appendChild(link);
            } else if (href === 'weekly_report.html' || href === 'weekly_report_view.html') {
                reports.appendChild(link);
            } else {
                organization.appendChild(link);
            }
        });

        nav.appendChild(primary);
        nav.appendChild(organization);
        nav.appendChild(reports);
        nav.appendChild(utilities);
        nav.dataset.organized = 'true';
        nav.querySelectorAll('.nav-section').forEach(function (section) {
            section.hidden = section.querySelectorAll('.nav-btn').length === 0;
        });
        utilities.hidden = utilities.querySelectorAll('.nav-btn').length === 0;

        function createSection(container, name) {
            var section = document.createElement('div');
            section.className = 'nav-section nav-section-' + name;
            section.setAttribute('data-nav-section', name);
            var heading = document.createElement('div');
            heading.className = 'nav-section-heading';
            heading.setAttribute('data-i18n', { primary: 'navWorkspace', organization: 'navOrganisation', reports: 'navReports' }[name]);
            section.appendChild(heading);
            container.appendChild(section);
            return section;
        }
    }

    function init() {
        var nav = document.querySelector('.nav-container');
        if (!nav) return; // no nav on this page — nothing to toggle
        unifyNavLinks(nav);
        if (!document.querySelector('script[data-register-integration]')) {
            var registerScript = document.createElement('script');
            registerScript.src = '../shared/register-integration.js?v=5';
            registerScript.dataset.registerIntegration = 'true';
            document.head.appendChild(registerScript);
        }
        var header = nav.closest('.topbar');
        if (header && header.parentNode) {
            header.parentNode.insertBefore(nav, header.nextSibling);
        }
        buildNavigation(nav);
        if (!nav.id) nav.id = 'primaryNavigation';
        if (nav.tagName !== 'NAV') nav.setAttribute('role', 'navigation');
        nav.setAttribute('data-i18n-aria-label', 'navMain');
        nav.querySelectorAll('a.active').forEach(function (link) {
            link.setAttribute('aria-current', 'page');
        });

        var btn = document.getElementById('navToggleBtn');
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'navToggleBtn';
            btn.type = 'button';
            btn.setAttribute('data-i18n-aria-label', 'navToggle');
            btn.setAttribute('aria-controls', nav.id);
            btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
            document.body.appendChild(btn);

            btn.addEventListener('click', function () {
                document.body.classList.toggle('nav-collapsed');
                syncAccessibility();
                try {
                    localStorage.setItem(
                        'mdceoNavCollapsed',
                        document.body.classList.contains('nav-collapsed') ? '1' : '0'
                    );
                } catch (e) {}
            });
        }

        try {
            if (localStorage.getItem('mdceoNavCollapsed') === '1') {
                document.body.classList.add('nav-collapsed');
            }
        } catch (e) {}
        function syncAccessibility() {
            var collapsed = document.body.classList.contains('nav-collapsed') &&
                window.matchMedia('(min-width: 781px)').matches;
            btn.setAttribute('aria-expanded', String(!collapsed));
            nav.inert = collapsed;
        }
        syncAccessibility();
        window.matchMedia('(min-width: 781px)').addEventListener('change', syncAccessibility);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
