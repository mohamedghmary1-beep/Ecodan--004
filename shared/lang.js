/*
  MDCEO Portal - Shared Language Persistence & Translation Script
  ------------------------------------------------------------------
  Include this on EVERY page, right after the Supabase script tag:

      <script src="./lang.js"></script>

  WHAT IT DOES
  1. Keeps the chosen language ("ar" or "en") in localStorage under the key
     "portalLang", so switching language on one page keeps it applied when
     navigating to any other page that includes this script.
  2. Ships a COMMON_DICTIONARY with the shared nav-bar labels (Home, Summary,
     Tasks, General, Approvals, Team Overview, Dashboard) so every page's nav
     translates consistently without repeating the same 7 strings everywhere.
  3. Provides a generic translation engine that works with plain
     `data-i18n="key"` attributes (for text) and `data-i18n-placeholder="key"`
     (for input placeholders) - no page-specific code required for simple
     pages.

  HOW TO USE ON A NEW/SIMPLE PAGE
  ---------------------------------
  1. Add `<span data-i18n="navHome">الرئيسية</span>` style attributes to any
     translatable element (the text shown is just the initial/default value).
  2. If the page has its own extra strings beyond the common nav labels,
     call once near the top of your page's <script>:
         window.registerDictionary({
             ar: { myKey: "..." },
             en: { myKey: "..." }
         });
     Page keys always win over common ones if there's a name clash.
  3. Add a toggle button anywhere:
         <button onclick="toggleLanguage()" class="nav-btn translate-btn">
             <i class="fa-solid fa-language"></i> <span id="lang-btn-text">English</span>
         </button>
  4. If the page renders dynamic content (tables/cards built in JS) that also
     needs to re-translate when the language flips, define:
         window.onLanguageChanged = function (lang) {
             // e.g. re-run your render()/build() function here
         };
     This script calls it automatically after applying the static
     translations, both on page load and every time the language is toggled.
  5. Use `T('someKey')` anywhere in your JS (including inside render functions)
     to look up the current-language text for any dictionary key.

  BACKWARD COMPATIBILITY (used by index.html)
  ---------------------------------------------
  If a page defines its OWN full `window.applyLanguage(lang)` function (the
  older, fully custom approach), this script calls that instead of the
  generic engine above - so existing pages built that way keep working
  unchanged.
*/
(function () {
    const LANG_KEY = 'portalLang';
    const DEFAULT_LANG = 'en';

    // Shared dictionary used across pages (performance dashboard, auth, files, errors,
    // notifications, nav extras). It used to sit inside the header comment, so it never loaded.
    const SHARED_DICTIONARY = {
        ar: {
       "performance.plannedActual": "الإنجاز المخطط والفعلي للمشروع",
       "performance.loading": "جارٍ تحميل البيانات...",
       "performance.loadError": "تعذر تحميل بيانات لوحة التحكم.",
       "performance.contract": "معلومات العقد",
       "performance.projectValue": "قيمة المشروع",
       "performance.noVat": "قيمة العقد دون ضريبة القيمة المضافة",
       "performance.withVat": "قيمة العقد شاملة ضريبة القيمة المضافة",
       "performance.dates": "تواريخ المشروع",
       "performance.phaseOne": "تاريخ الانتهاء التعاقدي للمرحلة الأولى",
       "performance.eot": "تاريخ الانتهاء بعد تمديد المدة",
       "performance.expected": "تاريخ الانتهاء المتوقع",
       "performance.performance": "نسبة أداء المشروع",
       "performance.actualPercent": "الفعلي %",
       "performance.plannedPercent": "المخطط %",
       "performance.weeklyManpower": "العمالة الفعلية لهذا الأسبوع (المباشرة وغير المباشرة)",
       "performance.directPlanned": "العمالة المباشرة المخططة",
       "performance.directActual": "العمالة المباشرة الفعلية",
       "performance.spi": "مؤشر أداء الجدول الزمني (SPI)",
       "performance.scurve": "تكلفة القيمة المخططة (المنحنى التراكمي)",
       "performance.histogram": "مخطط توزيع العمالة · المرحلة الأولى",
       "performance.cash": "التدفق النقدي",
       "performance.ev": "التدفق النقدي (EV)",
       "performance.ai": "الفاتورة الفعلية (AI)",
       "performance.pv": "القيمة المخططة (PV)",
       "performance.aiEv": "الانحراف (AI-EV)",
       "performance.evPv": "الانحراف (EV-PV)",
       "performance.plannedThisPeriod": "النسبة المخططة لهذه الفترة",
       "performance.actualThisPeriod": "النسبة الفعلية لهذه الفترة",
       "performance.plannedValueCost": "تكلفة القيمة المخططة",
       "performance.actualValueCost": "تكلفة القيمة الفعلية",
       "performance.planned": "المخطط",
       "performance.actual": "الفعلي",
       "performance.person": "{count} فرد",
       "performance.people": "عدد الأفراد: {count}",
       "performance.currency": "{amount} ريال سعودي",
       "performance.empty": "لا توجد فترات تقرير.",
       "performance.approvedChange": "أمر التغيير المعتمد",
       "performance.week": "الأسبوع",
       "performance.variance": "الانحراف",
       "performance.completion": "الإنجاز (%)",
       "auth.defaultUser": "مستخدم MDCEO",
       "auth.welcome": "أهلاً وسهلاً، {name}",
       "auth.welcomeNote": "مرحبًا بك في حسابك على MDCEO",
       "auth.accessDenied": "ليست لديك صلاحية للدخول إلى هذه الصفحة",
       "auth.goingBack": "سيتم إعادتك تلقائيًا...",
       "auth.goBack": "الرجوع للصفحة السابقة",
       "file.expired": "انتهت صلاحية الرابط أو استُخدم بالفعل. أنشئ رابط تنزيل جديدًا.",
       "file.unavailable": "الملف لم يعد متاحًا.",
       "file.signfailed": "تعذر تجهيز رابط الملف.",
       "file.invalid": "طلب التنزيل غير صالح.",
       "file.linkfailed": "تعذر إنشاء رابط التنزيل.",
       "file.authrequired": "يجب تسجيل الدخول للتنزيل.",
       "navProjectPortal": "بوابة المشروع",
       "navIssuesRisks": "المشكلات والمخاطر",
       "navWorkspace": "مساحة العمل",
       "navOrganisation": "إدارة المشروع",
       "navReports": "التقارير",
       "navPreferences": "الإعدادات",
       "navMain": "التنقل الرئيسي",
       "navToggle": "إظهار القائمة أو إخفاؤها",
       "navReportView": "عرض التقرير",
       "action.close": "إغلاق",
       "action.cancel": "إلغاء",
       "action.confirm": "تأكيد",
       "auth.logoutTitle": "تأكيد تسجيل الخروج",
       "auth.logoutQuestion": "هل تريد تسجيل الخروج من حسابك؟",
       "auth.logoutError": "تعذر تسجيل الخروج. تحقق من الاتصال وحاول مرة أخرى.",
       "auth.reauthTitle": "تأكيد الهوية",
       "auth.reauthMessage": "يرجى إدخال كلمة المرور مرة أخرى قبل المتابعة.",
       "auth.password": "كلمة المرور",
       "auth.passwordRequired": "يرجى إدخال كلمة المرور.",
       "auth.passwordWrong": "كلمة المرور غير صحيحة.",
       "auth.editDenied": "ليست لديك صلاحية لحفظ أو تعديل هذه البيانات.",
       "error.credentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
       "error.permission": "ليست لديك صلاحية لإجراء هذه العملية.",
       "error.network": "تعذر الاتصال. تحقق من اتصالك وحاول مرة أخرى.",
       "error.rateLimit": "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.",
       "error.constraint": "بعض القيم غير صالحة. راجع البيانات وحاول مرة أخرى.",
       "error.generic": "تعذر إكمال العملية. حاول مرة أخرى.",
       "notification.title": "الإشعارات",
       "notification.readAll": "تحديد الكل كمقروء",
       "notification.empty": "لا توجد إشعارات",
       "notification.loading": "جارٍ تحميل الإشعارات...",
       "notification.submitted": "طلب جديد بانتظار مراجعة الأدمن",
       "notification.pending_admin": "طلب جديد بانتظار مراجعة الأدمن",
       "notification.pending_engineer": "تم تحويل الطلب للمهندس للمراجعة",
       "notification.pending_final_admin": "انتهت مراجعة المهندس - بانتظار الاعتماد النهائي",
       "notification.completed": "تم اعتماد الطلب",
       "notification.rejected_admin": "تم رفض الطلب من الأدمن",
       "notification.rejected_engineer": "تم رفض الطلب من المهندس",
       "notification.withdrawn": "تم سحب الطلب",
       "notification.returned": "تم إرجاع الطلب",
       "notification.returned_to_contractor": "تم إرجاع الطلب" },
        en: {
       "performance.plannedActual": "Project Planned vs Actual",
       "performance.loading": "Loading data...",
       "performance.loadError": "Could not load dashboard data.",
       "performance.contract": "Contract Information",
       "performance.projectValue": "Project Value",
       "performance.noVat": "Contract Value without VAT",
       "performance.withVat": "Contract Value with VAT",
       "performance.dates": "Project Dates",
       "performance.phaseOne": "Contract Finish Date For phase 01",
       "performance.eot": "Finish Date After EOT",
       "performance.expected": "Expected Finish Date",
       "performance.performance": "Projects Performance %",
       "performance.actualPercent": "Actual %",
       "performance.plannedPercent": "Planned %",
       "performance.weeklyManpower": "Actual manpower this week (Direct & Indirect)",
       "performance.directPlanned": "Direct Planned",
       "performance.directActual": "Direct Actual",
       "performance.spi": "Schedule Performance Index ( SPI )",
       "performance.scurve": "Planned Value Cost (S-Curve)",
       "performance.histogram": "Manpower Histogram · Phase 1",
       "performance.cash": "Cash Flow",
       "performance.ev": "Cash Flow (EV)",
       "performance.ai": "Actual Invoice (AI)",
       "performance.pv": "Planned Value (PV)",
       "performance.aiEv": "Variance ( AI-EV )",
       "performance.evPv": "Variance ( EV-PV )",
       "performance.plannedThisPeriod": "Planned % This Period",
       "performance.actualThisPeriod": "Actual % This Period",
       "performance.plannedValueCost": "Planned Value Cost",
       "performance.actualValueCost": "Actual Value Cost",
       "performance.planned": "Planned",
       "performance.actual": "Actual",
       "performance.person": "{count} person",
       "performance.people": "{count} people",
       "performance.currency": "SAR {amount}",
       "performance.empty": "No reporting periods available.",
       "performance.approvedChange": "Approved Change Order",
       "performance.week": "Week",
       "performance.variance": "Variance",
       "performance.completion": "Completion (%)",
       "auth.defaultUser": "MDCEO user",
       "auth.welcome": "Welcome, {name}",
       "auth.welcomeNote": "Welcome to your MDCEO account",
       "auth.accessDenied": "You do not have permission to view this page.",
       "auth.goingBack": "Returning to the previous page...",
       "auth.goBack": "Back to the previous page",
       "file.expired": "This link expired or has already been used. Create a new download link.",
       "file.unavailable": "The file is unavailable.",
       "file.signfailed": "Could not prepare the file for download.",
       "file.invalid": "Invalid download request.",
       "file.linkfailed": "Could not create the download link.",
       "file.authrequired": "Sign in to download the file.",
       "navProjectPortal": "PROJECT PORTAL",
       "navIssuesRisks": "Issues & Risks",
       "navWorkspace": "WORKSPACE",
       "navOrganisation": "ORGANISATION",
       "navReports": "REPORTS",
       "navPreferences": "PREFERENCES",
       "navMain": "Main navigation",
       "navToggle": "Toggle menu",
       "navReportView": "View Report",
       "action.close": "Close",
       "action.cancel": "Cancel",
       "action.confirm": "Confirm",
       "auth.logoutTitle": "Confirm log out",
       "auth.logoutQuestion": "Are you sure you want to log out of your account?",
       "auth.logoutError": "Could not sign out. Check your connection and try again.",
       "auth.reauthTitle": "Verify your identity",
       "auth.reauthMessage": "Enter your password again to continue.",
       "auth.password": "Password",
       "auth.passwordRequired": "Enter your password.",
       "auth.passwordWrong": "Incorrect password.",
       "auth.editDenied": "You do not have permission to save or edit these data.",
       "error.credentials": "Incorrect email address or password.",
       "error.permission": "You do not have permission to perform this action.",
       "error.network": "Unable to connect. Check your connection and try again.",
       "error.rateLimit": "Too many attempts. Wait a moment and try again.",
       "error.constraint": "Some values are invalid. Review the data and try again.",
       "error.generic": "Could not complete the action. Please try again.",
       "notification.title": "Notifications",
       "notification.readAll": "Mark all as read",
       "notification.empty": "No notifications yet",
       "notification.loading": "Loading notifications...",
       "notification.submitted": "New request awaiting admin review",
       "notification.pending_admin": "New request awaiting admin review",
       "notification.pending_engineer": "Request sent to the engineer for review",
       "notification.pending_final_admin": "Engineer review done - awaiting final approval",
       "notification.completed": "Request approved",
       "notification.rejected_admin": "Request rejected by admin",
       "notification.rejected_engineer": "Request rejected by engineer",
       "notification.withdrawn": "Request withdrawn",
       "notification.returned": "Request returned",
       "notification.returned_to_contractor": "Request returned" }
    };

    // Shared nav-bar dictionary used by every page's navigation menu.
    // Individual pages can override/extend this via window.registerDictionary().
    const COMMON_DICTIONARY = {
        ar: {
            navCompany: "الشركة",
            navPerformanceOverview: "نظرة عامة على الأداء",
            navRequestsAnalytics: "تحليلات الطلبات",
            navPortalPerformance: "الأداء",
            navPortalRequests: "الطلبات",
            navPortalDocuments: "المستندات",
            navPortalReports: "التقارير",
            navOpenMenu: "فتح قائمة التنقل",
            navCloseMenu: "إغلاق قائمة التنقل",
            navHome: "الرئيسية",
            navSettings: "الإعدادات",
            accountMenuLabel: "الحساب",
            navSummary: "الملخص",
            navTasks: "المهام",
            navGeneral: "عام",
            navApprovals: "طلبات الموافقة",
            navTeam: "نظرة عامة على الموظفين",
            navDashboard: "لوحة التحكم",
            navIndividualPerformance: "الأداء الفردي",
            navConsolidated: "الأداء المجمّع",
            navRequestsCount: "عدد الطلبات",
            navReport: "التقرير الأسبوعي",
            navEngineerReview: "مراجعة المهندس",
            navContractorSubmit: "رفع طلب مقاول",
            navExcavation: "طلبات الحفر",
            navPermissions: "إدارة الصلاحيات",
            navFinalApproval: "الموافقة النهائية",
            navLogout: "تسجيل الخروج",
            navChangePassword: "تغيير كلمة المرور",
            langBtnText: "English"
        },
        en: {
            navCompany: "Company",
            navPerformanceOverview: "Performance Overview",
            navRequestsAnalytics: "Requests Analytics",
            navPortalPerformance: "Performance",
            navPortalRequests: "Requests",
            navPortalDocuments: "Documents",
            navPortalReports: "Reports",
            navOpenMenu: "Open navigation",
            navCloseMenu: "Close navigation",
            navHome: "Home",
            navSettings: "Settings",
            accountMenuLabel: "Account",
            navSummary: "Summary",
            navTasks: "Tasks",
            navGeneral: "General",
            navApprovals: "Approvals",
            navTeam: "Team Overview",
            navDashboard: "Dashboard",
            navIndividualPerformance: "Individual Performance",
            navConsolidated: "Consolidated Performance",
            navRequestsCount: "Requests Count",
            navReport: "Weekly Report",
            navEngineerReview: "Engineer Review",
            navContractorSubmit: "Contractor Submit",
            navExcavation: "Excavation Requests",
            navPermissions: "Permissions",
            navFinalApproval: "Final Approval",
            navLogout: "Logout",
            navChangePassword: "Change Password",
            langBtnText: "العربية"
        }
    };

    COMMON_DICTIONARY.ar = { ...SHARED_DICTIONARY.ar, ...COMMON_DICTIONARY.ar };
    COMMON_DICTIONARY.en = { ...SHARED_DICTIONARY.en, ...COMMON_DICTIONARY.en };

    const extensions = { ar: Object.create(null), en: Object.create(null) };
    const missing = new Set();
    const attributes = {
        'data-i18n': 'textContent',
        'data-i18n-placeholder': 'placeholder',
        'data-i18n-title': 'title',
        'data-i18n-aria-label': 'aria-label',
        'data-i18n-alt': 'alt',
        'data-i18n-value': 'value'
    };
    const selector = Object.keys(attributes).map(name => '[' + name + ']').join(',');

    function getStoredLang() {
        try {
            return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : DEFAULT_LANG;
        } catch {
            return DEFAULT_LANG;
        }
    }

    let currentLang = getStoredLang();
    window.getCurrentLang = () => currentLang;
    window.getDictionary = () => ({
        ar: { ...COMMON_DICTIONARY.ar, ...extensions.ar },
        en: { ...COMMON_DICTIONARY.en, ...extensions.en }
    });
    window.registerDictionary = function (dict) {
        for (const lang of ['ar', 'en']) Object.assign(extensions[lang], dict[lang]);
    };

    function lookup(lang, key) {
        return extensions[lang][key] ?? (Object.hasOwn(COMMON_DICTIONARY[lang], key)
            ? COMMON_DICTIONARY[lang][key] : undefined);
    }

    window.T = function (key, params = {}) {
        let value = lookup(currentLang, key);
        if (value === undefined) {
            if (!missing.has(key)) {
                missing.add(key);
                console.warn('Missing portal translation:', key);
            }
            value = lookup(currentLang === 'ar' ? 'en' : 'ar', key) ?? key;
        }
        return value.replace(/\{([\w]+)\}/g, (token, name) =>
            Object.hasOwn(params, name) ? String(params[name]) : token);
    };

    window.portalErrorKey = function (error) {
        const code = String(error?.code ?? '').toLowerCase();
        const status = Number(error?.status);
        const message = String(error?.message ?? '');
        if (code.startsWith('file.') && lookup(currentLang, code)) return code;
        if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) return 'error.credentials';
        if (status === 429 || code.startsWith('over_') || /rate limit/i.test(message)) return 'error.rateLimit';
        if (status === 403 || code === '42501' || /permission denied|row.level security/i.test(message)) return 'error.permission';
        if (code === '23514' || /check constraint/i.test(message)) return 'error.constraint';
        if (code === 'network_error' || /failed to fetch|network|load failed|fetch failed/i.test(message)) return 'error.network';
        return 'error.generic';
    };

    window.portalDownloadErrorKey = async function (error, data) {
        const response = error?.context;
        const body = response?.clone ? await response.clone().json().catch(() => null) : data;
        if (body?.code) return window.portalErrorKey(body);
        const key = window.portalErrorKey({ status: response?.status, message: error?.message });
        return key === 'error.generic' ? 'file.linkfailed' : key;
    };

    function translateElement(el) {
        for (const [attr, target] of Object.entries(attributes)) {
            const key = el.getAttribute(attr);
            if (!key) continue;
            const value = window.T(key);
            if (target === 'textContent') {
                if (el.textContent !== value) el.textContent = value;
            } else if (target === 'value') {
                if (el.value !== value) el.value = value;
            } else if (el.getAttribute(target) !== value) {
                el.setAttribute(target, value);
            }
        }
    }

    window.applyTranslations = function (root = document) {
        if (root.matches?.(selector)) translateElement(root);
        root.querySelectorAll?.(selector).forEach(translateElement);
    };

    function applyDirection() {
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    }
    applyDirection();

    function applyLanguage(lang, { persist = true } = {}) {
        currentLang = lang === 'ar' ? 'ar' : DEFAULT_LANG;
        if (persist) {
            try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* Storage is unavailable. */ }
        }
        applyDirection();
        window.applyTranslations();
        const button = document.getElementById('lang-btn-text');
        if (button) button.textContent = window.T('langBtnText');
        document.dispatchEvent(new CustomEvent('portal:languagechange', { detail: { lang: currentLang } }));
        if (typeof window.onLanguageChanged === 'function') window.onLanguageChanged(currentLang);
    }

    window.applyLanguage = applyLanguage;
    window.setLanguage = applyLanguage;
    window.toggleLanguage = () => applyLanguage(currentLang === 'en' ? 'ar' : 'en');

    window.portalLocale = () => currentLang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    window.portalFormatNumber = (value, options) => new Intl.NumberFormat(window.portalLocale(), options).format(value);
    window.portalFormatDate = (value, options) => {
        if (value == null || value === '') return '';
        const dateOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) return '';
        return new Intl.DateTimeFormat(window.portalLocale(), {
            ...options, ...(dateOnly ? { timeZone: 'UTC' } : {})
        }).format(date);
    };

    window.addEventListener('storage', event => {
        if (event.key === LANG_KEY || event.key === null) applyLanguage(getStoredLang(), { persist: false });
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted) applyLanguage(getStoredLang(), { persist: false });
    });

    function applyOnLoad() {
        applyLanguage(currentLang, { persist: false });
        new MutationObserver(records => {
            for (const record of records) {
                if (record.type === 'attributes') translateElement(record.target);
                for (const node of record.addedNodes) window.applyTranslations(node);
            }
        }).observe(document.documentElement, {
            subtree: true, childList: true, attributes: true, attributeFilter: Object.keys(attributes)
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyOnLoad);
    else applyOnLoad();

    // NOTE: logout is handled exclusively by window.logoutUser() in
    // auth-guard.js (it calls the real Supabase auth.signOut(), which
    // actually invalidates the session). A local window.logout()
    // fallback used to live here that only cleared a leftover
    // 'userSession' localStorage key and never signed the user out of
    // Supabase - meaning "logout" didn't really end the session. It has
    // been removed; every logout button/link in the markup should call
    // logoutUser() instead of logout().
})();

/*
  Shared "pending approvals" nav badge
  ------------------------------------------------------------------
  Every page's nav bar shows the same Approvals badge
  (<span id="pendingNavBadge" class="nav-badge">) so the pending
  count is visible everywhere, not just on pages that happen to
  query it themselves.

  Pages that already manage the badge with their own richer logic
  (task-list.html, team_overview.html - which also build local
  pending-request maps) define a global loadPendingRequests() or
  loadPendingBadge() function; this script detects that and steps
  aside so the badge isn't fetched twice. Every other page gets the
  count for free with zero page-specific code.
*/
(function () {
    const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
    const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
    let sharedClient = null;

    function setBadge(count) {
        const badge = document.getElementById('pendingNavBadge');
        if (!badge) return;
        if (count > 0) {
            badge.textContent = count > 99 ? "99+" : String(count);
            badge.style.display = "flex";
        } else {
            badge.style.display = "none";
        }
    }
    // Let pages reuse this if they want, without overriding a page-level version.
    if (typeof window.updatePendingBadge !== 'function') {
        window.updatePendingBadge = setBadge;
    }

    async function refreshPendingApprovalsBadge() {
        const badge = document.getElementById('pendingNavBadge');
        if (!badge) return; // this page's nav has no badge slot

        // Don't double-fetch on pages that already own this logic.
        if (typeof window.loadPendingRequests === 'function' ||
            typeof window.loadPendingBadge === 'function') return;

        try {
            if (!sharedClient) {
                if (!window.__guardClient) return;
                sharedClient = window.__guardClient;
            }
            const { data, error } = await sharedClient
                .from('upload_requests')
                .select('id')
                .eq('status', 'pending');
            if (error) throw error;
            setBadge((data || []).length);
        } catch (err) {
            console.error('Error refreshing pending approvals badge:', err);
        }
    }
    window.refreshPendingApprovalsBadge = refreshPendingApprovalsBadge;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', refreshPendingApprovalsBadge);
    } else {
        refreshPendingApprovalsBadge();
    }
})();

/*
  Shared "pending FINAL approval" nav badge (span id="finalNavBadge") -
  same idea as the badge above, but counts contractor_requests rows
  waiting on the admin's final sign-off (status = 'pending_final_admin')
  after an engineer has written on the file and picked a code.
  final-approval.html manages its own richer version of this badge
  (it also renders the full list), so this shared version steps aside
  there via window.loadFinalApprovalRequests.
*/
(function () {
    const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
    const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
    let sharedClient = null;

    function setBadge(count) {
        const badge = document.getElementById('finalNavBadge');
        if (!badge) return;
        if (count > 0) {
            badge.textContent = count > 99 ? "99+" : String(count);
            badge.style.display = "flex";
        } else {
            badge.style.display = "none";
        }
    }

    async function refreshFinalApprovalBadge() {
        const badge = document.getElementById('finalNavBadge');
        if (!badge) return;
        if (typeof window.loadFinalApprovalRequests === 'function') return; // final-approval.html owns this itself

        try {
            if (!sharedClient) {
                if (!window.__guardClient) return;
                sharedClient = window.__guardClient;
            }
            const { data, error } = await sharedClient
                .from('contractor_requests')
                .select('id')
                .eq('status', 'pending_final_admin');
            if (error) throw error;
            setBadge((data || []).length);
        } catch (err) {
            console.error('Error refreshing final-approval badge:', err);
        }
    }
    window.refreshFinalApprovalBadge = refreshFinalApprovalBadge;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', refreshFinalApprovalBadge);
    } else {
        refreshFinalApprovalBadge();
    }
})();
