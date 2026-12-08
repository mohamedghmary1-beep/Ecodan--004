// بيانات الاتصال بـ Supabase
    const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
    const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
    const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    // ============================================================
    // نفس قاعدة "أول صفحة يقدر المستخدم يشوفها فعلاً" الموجودة في
    // auth-guard.js (PAGE_COLUMNS / REDIRECT_PRIORITY_PAGES / pageIsAllowed /
    // firstAccessiblePage) - مكرّرة هنا لأن index.html عمدًا مش بيحمّل
    // auth-guard.js (اللي بيخفي الصفحة كلها لحد ما يتأكد من السيشن - مش
    // مطلوب في صفحة تسجيل الدخول نفسها). لو أي صفحة جديدة اتضافت أو
    // عمود صلاحية جديد اتضاف في auth-guard.js، حدّث نفس الحاجة هنا كمان
    // عشان التوجيه بعد الدخول يفضل متطابق مع باقي البوابة.
    // ============================================================
    const ADMIN_ONLY_PAGES = ['team_overview.html', 'final-approval.html', 'permissions.html'];
    const ADMIN_AND_SUPER_ADMIN_PAGES = ['approvals.html'];
    const CONTRACTOR_ONLY_PAGES = ['contractor-submit.html'];
    const ENGINEER_ONLY_PAGES = ['engineer-review.html'];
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
    const REDIRECT_PRIORITY_PAGES = [
        'home.html', 'task-list.html', 'summary.html', 'performance.html', 'issue-risk-register.html',
        'general_by_activity.html', 'weekly_report.html', 'weekly_report_view.html',
        'approvals.html', 'team_overview.html', 'engineer-review.html',
        'contractor-submit.html', 'permissions.html'
    ];

    function computeUserRole(profile) {
        if (!profile || profile.is_blocked) return 'blocked';
        const rawPerm = (profile.permissions || '').trim().toLowerCase();
        if (rawPerm === 'administrator') return 'super_admin';
        if (rawPerm === 'admin' || rawPerm === '') return 'admin';
        if (rawPerm === 'no_files') return 'no_files';
        if (rawPerm === 'limited') return 'limited';
        if (rawPerm === 'contractor') return 'contractor';
        return 'blocked';
    }

    function pageIsAllowed(profile, role, pageName) {
        if (role === 'super_admin') return true;
        if (pageName === 'index.html') return true;
        if (CONTRACTOR_ONLY_PAGES.includes(pageName)) {
            if (role === 'contractor') return true;
            return (profile.page_contractor_submit || '').toString().trim().toLowerCase() === 'yes';
        }
        if (role === 'contractor') return false;
        if (pageName === 'issue-risk-register.html' || pageName === 'issue-risk-editor.html') {
            return profile.page_register === 'yes';
        }
        if (ENGINEER_ONLY_PAGES.includes(pageName)) return !!profile.is_engineer;
        if (ADMIN_AND_SUPER_ADMIN_PAGES.includes(pageName)) return role === 'admin' || role === 'super_admin';
        if (ADMIN_ONLY_PAGES.includes(pageName)) return false;
        const col = PAGE_COLUMNS[pageName];
        if (!col) return false;
        return (profile[col] || '').toString().trim().toLowerCase() === 'yes';
    }

    function firstAccessiblePage(profile, role) {
        if (!profile || !role || role === 'blocked') return null;
        for (const page of REDIRECT_PRIORITY_PAGES) {
            if (role !== 'super_admin' && ADMIN_ONLY_PAGES.includes(page)) continue;
            if (pageIsAllowed(profile, role, page) && (page !== 'engineer-review.html' || pageIsAllowed(profile, role, Routes.permissionFile('tasks')))) return page;
        }
        return null;
    }

    const translations = {
        en: {
            loginPageTitle: "MDCEO Portal - Login",
            subHeader: "Management & Document Control System",
            langText: "العربية",
            loginTitle: "Account Login",
            loginSubtitle: "Enter your credentials to access the portal",
            tabEmployee: "Employee Login",
            tabCompany: "Company Login",
            lblUsername: "Email",
            lblPassword: "Password",
            lblCompanyName: "Company Name",
            lblCompanyUsername: "Email",
            lblCompanyPassword: "Password",
            btnInner: "Login",
            btnLoading: "Verifying...",
            errFail: "Invalid email or password.",
            errConn: "Connection error. Please try again later.",
            errCompanyMismatch: "This company name doesn't match this account.",
            errBlocked: "This account has been blocked. Contact your administrator.",
            succOk: "Login successful! Redirecting...",
            footerProj: "Administrative Offices Project in Aspark"
        },
        ar: {
            loginPageTitle: "بوابة MDCEO - تسجيل الدخول",
            subHeader: "نظام إدارة ومتابعة المستندات والـ Submittals",
            langText: "English",
            loginTitle: "تسجيل الدخول",
            loginSubtitle: "أدخل بيانات حسابك للوصول إلى البوابة الإلكترونية",
            tabEmployee: "تسجيل دخول موظف",
            tabCompany: "تسجيل دخول شركة",
            lblUsername: "البريد الإلكتروني",
            lblPassword: "كلمة المرور",
            lblCompanyName: "اسم الشركة",
            lblCompanyUsername: "البريد الإلكتروني",
            lblCompanyPassword: "كلمة المرور",
            btnInner: "تسجيل الدخول",
            btnLoading: "جاري التحقق...",
            errFail: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            errConn: "خطأ في الاتصال بالنظام. حاول مرة أخرى لاحقاً.",
            errCompanyMismatch: "اسم الشركة الذي أدخلته غير مطابق لهذا الحساب.",
            errBlocked: "هذا الحساب محظور. يرجى التواصل مع الأدمن.",
            succOk: "تم تسجيل الدخول بنجاح! جاري التوجيه...",
            footerProj: "مشروع المكاتب الإدارية في أسبارك"
        }
    };

    let activeLoginTab = 'employee';
    function switchLoginTab(tab) {
        activeLoginTab = tab;
        document.getElementById('tab-btn-employee').classList.toggle('active', tab === 'employee');
        document.getElementById('tab-btn-company').classList.toggle('active', tab === 'company');
        document.getElementById('panel-employee').classList.toggle('active', tab === 'employee');
        document.getElementById('panel-company').classList.toggle('active', tab === 'company');
        const msgBox = document.getElementById('message-id');
        msgBox.className = "message-box";
    }

    // اللغة الحالية تُحفظ وتُشارَك بين كل صفحات البوابة عن طريق lang.js
    // toggleLanguage() أصبحت معرَّفة داخل lang.js (window.toggleLanguage)، فلا حاجة لتعريفها هنا مرة أخرى

    window.registerDictionary(translations);


    // منطق تسجيل الدخول المشترك بين تبويب "موظف" وتبويب "شركة" - كلاهما
    // يستخدم Supabase Auth الحقيقي بالإيميل وكلمة المرور (وليس مقارنة نصّية
    // يدوية). إذا كان الدخول من تبويب الشركة، يتم أيضًا التأكد من أن اسم
    // الشركة المُدخل مطابق لعمود company_name المحفوظ في البروفايل (إذا كان
    // الأدمن قد أدخله) - وهذا مجرد تأكيد إضافي على أن هذا الحساب المشترك
    // يخص هذه الشركة فعلًا، وليس بديلًا عن الإيميل وكلمة المرور.
    // ملف الصلاحيات (profiles) بيتحمي بـ RLS: كل مستخدم يقدر يقرا صفّه بس.
    async function fetchProfile(userId) {
        const { data: profile, error: profileError } = await supabaseClient
            .from('profiles')
            .select('username, permissions, company_name, is_blocked, is_engineer, page_performance, page_summary, page_task, page_home, page_weekly_report, page_general_by_activity, page_contractor_submit')
            .eq('id', userId)
            .single();
        if (profileError || !profile) return { profile: null, profileError };
        // Optional register permission keeps older schemas compatible during deployment.
        const registerProfile = await supabaseClient.from('profiles').select('page_register').eq('id', userId).maybeSingle();
        if (!registerProfile.error) profile.page_register = registerProfile.data?.page_register;
        return { profile, profileError: null };
    }

    // نهاية تسجيل الدخول (بعد الباسورد، وبعد كود التحقق لو مطلوب): رسالة نجاح ثم توجيه.
    function showLoginText(element, key) {
        element.setAttribute('data-i18n', key);
        window.applyTranslations(element);
    }

    function finishLogin(profile, role, msgBox) {
        showLoginText(msgBox, 'succOk');
        msgBox.className = "message-box success";
        // ملحوظة أمنية: لا يتم تخزين أي شيء يدويًا في localStorage بعد الآن -
        // يحتفظ Supabase Auth بجلسة موقّعة (JWT) بنفسه، وتُعيد باقي الصفحات
        // التحقق من الصلاحيات من السيرفر في كل مرة (auth-guard.js).
        // أصبح التوجيه فعليًا حسب صلاحيات المستخدم الحقيقية (نفس منطق
        // auth-guard.js) بدلًا من التوجيه إلى home.html ثابتة حتى لو لم يكن
        // لديه صلاحية عليها - وهو ما كان يؤدي مباشرة إلى رسالة "ليست لديك
        // صلاحية" فور تسجيل الدخول، إذا لم يكن دوره يشمل صلاحية الصفحة الرئيسية.
        const landingPage = firstAccessiblePage(profile, role);
        const key = landingPage && Routes.keyForFile(landingPage);
        Routes.go(key || (role === 'blocked' ? 'login' : 'settings'));
    }

    // شاشة كود التحقق بخطوتين (mode = 'verify' أو 'enroll') بدل فورم الباسورد.
    function showMfaStep(mode, profile, role) {
        const M = window.MDCEO_MFA;
        document.querySelector('.login-tabs').style.display = 'none';
        document.getElementById('panel-employee').classList.remove('active');
        document.getElementById('panel-company').classList.remove('active');
        document.getElementById('message-id').className = 'message-box';
        showLoginText(document.getElementById('login-title'), mode === 'enroll' ? 'mfa.enrollTitle' : 'mfa.challengeTitle');
        const subtitle = document.getElementById('login-subtitle');
        subtitle.removeAttribute('data-i18n');
        subtitle.textContent = '';
        const panel = document.getElementById('mfa-panel');
        panel.style.display = 'block';
        const done = () => {
            panel.style.display = 'none';
            document.getElementById('message-id').innerText = '';
            finishLogin(profile, role, document.getElementById('message-id'));
        };
        const cancel = async () => { await supabaseClient.auth.signOut(); Routes.go('login'); };
        if (mode === 'enroll') {
            M.renderEnroll(panel, { client: supabaseClient, required: true, onSuccess: done, onCancel: cancel, cancelKey: 'signOut' });
        } else {
            M.renderChallenge(panel, { client: supabaseClient, onSuccess: done, onCancel: cancel, cancelKey: 'signOut' });
        }
    }

    // لما auth-guard.js يرجّع المستخدم هنا (index.html?mfa=verify|enroll) وعنده جلسة
    // لسه ما كمّلتش التحقق بخطوتين - نكمّل من نفس الخطوة بدل ما يدخل الباسورد تاني.
    document.addEventListener('DOMContentLoaded', async function () {
        if (!/[?&]mfa=/.test(window.location.search) || !window.MDCEO_MFA) return;
        try {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (!session) return;
            const { profile } = await fetchProfile(session.user.id);
            if (!profile) return;
            const role = computeUserRole(profile);
            if (role === 'blocked') { await supabaseClient.auth.signOut(); return; }
            const step = await window.MDCEO_MFA.gate(supabaseClient, profile, role);
            if (step === 'ok') finishLogin(profile, role, document.getElementById('message-id'));
            else showMfaStep(step, profile, role);
        } catch (e) { console.error('MFA resume failed', e); }
    });

    async function performLogin({ email, password, companyNameTyped, msgBox, btnSubmit, btnInner }) {
        msgBox.className = "message-box";
        showLoginText(btnInner, 'btnLoading');
        btnSubmit.disabled = true;

        try {
            const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password: password
            });

            if (authError || !authData || !authData.user) {
                const key = authError ? window.portalErrorKey(authError) : 'errFail';
                showLoginText(msgBox, key === 'error.generic' ? 'errFail' : key);
                msgBox.className = "message-box error";
                showLoginText(btnInner, 'btnInner');
                btnSubmit.disabled = false;
                return;
            }

            const { profile, profileError } = await fetchProfile(authData.user.id);

            if (profileError || !profile) {
                console.error("Profile lookup failed:", profileError);
                showLoginText(msgBox, 'errConn');
                msgBox.className = "message-box error";
                showLoginText(btnInner, 'btnInner');
                btnSubmit.disabled = false;
                await supabaseClient.auth.signOut();
                return;
            }

            // تحقق اسم الشركة (تاب الشركة فقط) - لو company_name متسجل على
            // الحساب ومختلف عن اللي اتكتب، نرفض الدخول ونعمل logout فورًا.
            if (companyNameTyped !== undefined) {
                const savedCompany = (profile.company_name || '').trim().toLowerCase();
                const typedCompany = (companyNameTyped || '').trim().toLowerCase();
                if (savedCompany && savedCompany !== typedCompany) {
                    showLoginText(msgBox, 'errCompanyMismatch');
                    msgBox.className = "message-box error";
                    showLoginText(btnInner, 'btnInner');
                    btnSubmit.disabled = false;
                    await supabaseClient.auth.signOut();
                    return;
                }
            }

            // حساب دوره (وده كمان بيرفض حساب محظور - is_blocked - بدل ما نديله
            // توجيه أصلاً وهو مالوش صلاحية حتى يوصل لصفحة "ماعندكش صلاحية").
            const role = computeUserRole(profile);
            if (role === 'blocked') {
                showLoginText(msgBox, 'errBlocked');
                msgBox.className = "message-box error";
                showLoginText(btnInner, 'btnInner');
                btnSubmit.disabled = false;
                await supabaseClient.auth.signOut();
                return;
            }

            // التحقق بخطوتين (TOTP): لو الحساب مسجّل عليه تطبيق مصادقة، أو
            // صلاحيته تفرض التسجيل (أدمن / مهندس)، نوقف التوجيه هنا ونطلب الكود.
            const mfaStep = (window.MDCEO_MFA) ? await window.MDCEO_MFA.gate(supabaseClient, profile, role) : 'ok';
            if (mfaStep !== 'ok') {
                showMfaStep(mfaStep, profile, role);
                return;
            }

            finishLogin(profile, role, msgBox);
        } catch (err) {
            console.error("Login Error:", err);
            showLoginText(msgBox, 'errConn');
            msgBox.className = "message-box error";
            showLoginText(btnInner, 'btnInner');
            btnSubmit.disabled = false;
        }
    }

    async function handleLogin(event) {
        event.preventDefault();
        await performLogin({
            email: document.getElementById('username').value,
            password: document.getElementById('password').value.trim(),
            companyNameTyped: undefined, // مفيش تحقق اسم شركة في تاب الموظف
            msgBox: document.getElementById('message-id'),
            btnSubmit: document.getElementById('btn-submit'),
            btnInner: document.getElementById('btn-inner')
        });
    }

    async function handleCompanyLogin(event) {
        event.preventDefault();
        await performLogin({
            email: document.getElementById('company-username').value,
            password: document.getElementById('company-password').value.trim(),
            companyNameTyped: document.getElementById('company-name').value,
            msgBox: document.getElementById('message-id'),
            btnSubmit: document.getElementById('company-btn-submit'),
            btnInner: document.getElementById('company-btn-inner')
        });
    }
