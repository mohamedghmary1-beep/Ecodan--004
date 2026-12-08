const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
// FIX: كنا بننشئ عميل Supabase جديد هنا بدل ما نستخدم نفس العميل اللي
// auth-guard.js عامله (window.__guardClient). ده كان بيسبب مشكلة: لما
// guardUpload() بيطلب تأكيد كلمة السر (reauthPassword)، الجلسة الجديدة
// كانت بتتحدّث جوه __guardClient بس، ومفيش مزامنة بترجع لـ supabaseClient
// (اتنين instance منفصلين تمامًا) - فلما التوكن القديم يخلص، أي حفظ من
// هنا كان بيفشل بـ "An error occurred while saving" رغم إن تأكيد كلمة
// السر بينجح. الحل: نستخدم نفس العميل اللي auth-guard.js جهزه بالظبط.
const supabaseClient = window.__guardClient;
const CREATE_USER_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/create-user`;
const DELETE_USER_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/delete-user`;

// SECURITY: كل البيانات النصية اللي جايه من الـ DB (username, company_name)
// لازم تتعقّم قبل ما تتحط جوه innerHTML - escapeHtml لعرضها كنص،
// escapeForJsAttr لو هتتحط جوه onclick="...('...')" سترينج.
function escapeHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function escapeForJsAttr(str) {
    return String(str == null ? "" : str)
        .replace(/\\/g, "\\\\")
        .replace(/[\r\n\t]/g, " ")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

const ROLE_OPTIONS = [
    { value: 'administrator', ar: 'أدمن أعلى (كل الصلاحيات)', en: 'Super Admin (everything)' },
    { value: 'admin', ar: 'أدمن عادي', en: 'Admin' },
    { value: 'limited', ar: 'صلاحية محدودة', en: 'Limited' },
    { value: 'no_files', ar: 'بدون ملفات', en: 'No Files' },
    { value: 'contractor', ar: 'مقاول', en: 'Contractor' }
];

const PAGE_FLAGS = [
    { col: 'page_home', ar: 'الرئيسية', en: 'Home' },
    { col: 'page_summary', ar: 'الملخص', en: 'Summary' },
    { col: 'page_task', ar: 'المهام', en: 'Tasks' },
    { col: 'page_performance', ar: 'لوحة التحكم', en: 'Dashboard' },
    { col: 'page_weekly_report', ar: 'التقرير الأسبوعي', en: 'Weekly Report' },
    { col: 'page_general_by_activity', ar: 'عام', en: 'General' }
];

// صفحات خاصة مالهاش checkbox مباشر - بتتحسب تلقائيًا حسب الدور، بس
// بتتعرض في عمود "المعاينة" عشان الأدمن يشوف الصورة كاملة.
const SPECIAL_PAGES = {
    approvals: { ar: 'طلبات الموافقة', en: 'Approvals' },
    contractorSubmit: { ar: 'رفع طلب (المقاول)', en: 'Contractor Submit' },
    engineerReview: { ar: 'مراجعة المهندس', en: 'Engineer Review' },
    superAdminOnly: { ar: 'صفحات الإدارة العليا (الفريق / الاعتماد النهائي / الصلاحيات)', en: 'Super-admin pages (Team / Final Approval / Permissions)' }
};

const dictionary = {
    ar: {
        pageTitle: "إدارة صلاحيات المستخدمين",
        navPermissions: "إدارة الصلاحيات",
        topNote: "غيّر دور أي مستخدم، أو أي صفحة يشوفها، أو احظره/احذفه من هنا مباشرة. عمود \"الصفحات اللي هيشوفها فعليًا\" بيتحدّث فورًا وإنت بتغيّر أي اختيار - قبل ما تدوس حفظ - عشان تتأكد من الأثر الحقيقي. الحفظ لكل صف على حدة. ملاحظة: \"طلبات الموافقة\" مقفولة تلقائيًا على أي دور غير \"أدمن\"/\"أدمن أعلى\" - مفيش عمود منفصل ليها.",
        loading: "جاري التحميل...",
        loadError: "حصل خطأ أثناء تحميل المستخدمين.",
        searchPlaceholder: "ابحث بالاسم...",
        employeesTitle: "الموظفين والإداريين والمهندسين",
        contractorsTitle: "المقاولين (حسابات الشركات)",
        noEmployees: "مفيش موظفين مطابقين.",
        noContractors: "مفيش حسابات مقاولين مطابقة.",
        colUser: "المستخدم",
        colRole: "الدور",
        colEngineer: "مهندس",
        colCompany: "اسم الشركة",
        colAccess: "الصفحات اللي هيشوفها فعليًا",
        colActions: "",
        btnSave: "حفظ",
        saved: "تم ✓",
        errSave: "حصل خطأ أثناء الحفظ، حاول تاني.",
        btnBlock: "حظر",
        btnUnblock: "إلغاء الحظر",
        btnDelete: "حذف",
        blockedTag: "محظور",
        confirmBlock: "متأكد إنك عايز تحظر {name}؟ هيتمنع من الدخول فورًا لحد ما تلغي الحظر.",
        confirmUnblock: "تلغي حظر {name} وترجّعله دخوله؟",
        confirmDelete: "متأكد إنك عايز تحذف {name}؟ الإجراء ده نهائي ومش هينفع يترجع - الحساب والبيانات المرتبطة بيه هيتشالوا.",
        deleteSuccess: "تم حذف الحساب.",
        deleteError: "حصل خطأ أثناء الحذف.",
        blockError: "حصل خطأ أثناء تحديث الحالة.",
        noAccess: "مفيش أي صفحة متاحة له دلوقتي",
        addUserTitle: "إضافة مستخدم جديد (مهندس / مقاول / موظف)",
        fUsername: "الاسم", fEmail: "الإيميل الحقيقي", fPassword: "كلمة المرور المبدئية",
        fRole: "الدور", fCompanyName: "اسم الشركة", fIsEngineer: "مهندس؟",
        btnAddUser: "إضافة", addingUser: "جاري الإضافة...",
        addUserSuccess: "تم إنشاء الحساب بنجاح ✓", addUserError: "حصل خطأ أثناء إنشاء الحساب."
    },
    en: {
        pageTitle: "User Permissions Management",
        navPermissions: "Permissions",
        topNote: "Change any user's role, which pages they see, or block/delete them directly from here. The \"pages they can actually see\" column updates live as you change any option - before you hit save - so you can check the real effect. Saving is per row. Note: \"Approvals\" is automatically restricted to \"Admin\"/\"Super Admin\" roles - there is no separate column for it.",
        loading: "Loading...",
        loadError: "An error occurred while loading users.",
        searchPlaceholder: "Search by name...",
        employeesTitle: "Employees, Admins & Engineers",
        contractorsTitle: "Contractors (Company Accounts)",
        noEmployees: "No matching employees.",
        noContractors: "No matching contractor accounts.",
        colUser: "User", colRole: "Role", colEngineer: "Engineer", colCompany: "Company Name",
        colAccess: "Pages they can actually see", colActions: "",
        btnSave: "Save", saved: "Saved ✓", errSave: "An error occurred while saving, please try again.",
        btnBlock: "Block", btnUnblock: "Unblock", btnDelete: "Delete", blockedTag: "Blocked",
        confirmBlock: "Block {name}? They will be signed out and denied access immediately until unblocked.",
        confirmUnblock: "Unblock {name} and restore their access?",
        confirmDelete: "Delete {name}? This is permanent and cannot be undone - the account and its data will be removed.",
        deleteSuccess: "Account deleted.",
        deleteError: "An error occurred while deleting.",
        blockError: "An error occurred while updating status.",
        noAccess: "No pages are currently accessible to them",
        addUserTitle: "Add New User (Engineer / Contractor / Staff)",
        fUsername: "Name", fEmail: "Real Email", fPassword: "Initial Password",
        fRole: "Role", fCompanyName: "Company Name", fIsEngineer: "Engineer?",
        btnAddUser: "Add", addingUser: "Adding...",
        addUserSuccess: "Account created successfully ✓", addUserError: "An error occurred while creating the account."
    }
};
window.registerDictionary(dictionary);
window.onLanguageChanged = function () { render(); populateNewRoleSelect(); };

let currentLang = (typeof window.getCurrentLang === 'function') ? window.getCurrentLang() : 'ar';
let users = [];
let employeeSearchTerm = '';
let contractorSearchTerm = '';

function onSearchChange(which) {
    if (which === 'employee') employeeSearchTerm = document.getElementById('employeeSearch').value.trim().toLowerCase();
    else contractorSearchTerm = document.getElementById('contractorSearch').value.trim().toLowerCase();
    render();
}

function populateNewRoleSelect() {
    let sel = document.getElementById('new-role');
    if (!sel) return;
    let prev = sel.value;
    sel.innerHTML = ROLE_OPTIONS.map(r => `<option value="${r.value}">${r[currentLang]}</option>`).join('');
    if (prev) sel.value = prev;
    onNewRoleChange();
}

function onNewRoleChange() {
    let role = document.getElementById('new-role').value;
    document.getElementById('new-company-field').style.display = (role === 'contractor') ? 'flex' : 'none';
    document.getElementById('new-engineer-field').style.display = (role === 'contractor') ? 'none' : 'flex';
    if (role === 'contractor') document.getElementById('new-is-engineer').checked = false;
}

async function handleAddUser(event) {
    event.preventDefault();
    let t = dictionary[currentLang];
    let msgEl = document.getElementById('addUserMsg');
    let btn = document.getElementById('addUserBtn');
    msgEl.className = 'add-user-msg';

    let username = document.getElementById('new-username').value.trim();
    let email = document.getElementById('new-email').value.trim();
    let password = document.getElementById('new-password').value;
    let role = document.getElementById('new-role').value;
    let isEngineer = document.getElementById('new-is-engineer').checked;
    let companyName = document.getElementById('new-company-name').value.trim();

    if (!username || !email || !password) return;

    btn.disabled = true;
    let originalBtnHtml = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${t.addingUser}`;

    try {
        let session = window.__guardSession || (await supabaseClient.auth.getSession()).data.session;
        if (!session) throw new Error('No active session');

        let response = await fetch(CREATE_USER_FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
                'apikey': SUPABASE_KEY
            },
            body: JSON.stringify({
                username, email, password,
                permissions: role,
                is_engineer: role === 'contractor' ? false : isEngineer,
                company_name: role === 'contractor' ? (companyName || null) : null
            })
        });
        let result = await response.json();
        if (!response.ok || result.error) throw new Error(result.error || 'Unknown error');

        msgEl.textContent = t.addUserSuccess;
        msgEl.className = 'add-user-msg success';
        document.getElementById('addUserForm').reset();
        populateNewRoleSelect();
        loadUsers();
    } catch (err) {
        console.error('Add user error:', err);
        msgEl.textContent = (t.addUserError) + (err.message ? ' (' + err.message + ')' : '');
        msgEl.className = 'add-user-msg error';
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalBtnHtml;
    }
}

async function loadUsers() {
    document.getElementById('employeesTableWrap').innerHTML = `<div class="empty-state">${dictionary[currentLang].loading}</div>`;
    document.getElementById('contractorsTableWrap').innerHTML = `<div class="empty-state">${dictionary[currentLang].loading}</div>`;
    try {
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('id, username, permissions, is_engineer, company_name, is_blocked, page_home, page_summary, page_task, page_performance, page_weekly_report, page_general_by_activity')
            .order('username', { ascending: true });
        if (error) throw error;
        users = data || [];
        // The optional column is added by the register migration. Do not break older installs.
        const registerFlags = await supabaseClient.from('profiles').select('id,page_register');
        if (!registerFlags.error) {
            if (!PAGE_FLAGS.some(p => p.col === 'page_register')) PAGE_FLAGS.push({ col: 'page_register', ar: 'المخاطر والمشكلات', en: 'Issues & Risks' });
            const flags = new Map((registerFlags.data || []).map(p => [p.id, p.page_register]));
            users.forEach(user => { user.page_register = flags.get(user.id) || 'no'; });
        }
        render();
    } catch (err) {
        console.error(err);
        let msg = `<div class="empty-state">${dictionary[currentLang].loadError}</div>`;
        document.getElementById('employeesTableWrap').innerHTML = msg;
        document.getElementById('contractorsTableWrap').innerHTML = msg;
    }
}

// نفس ترتيب المنطق بالظبط اللي في auth-guard.js (pageIsAllowed) - هنا
// بس لغرض المعاينة/العرض في الجدول، مش للتحقق الفعلي (ده شغل auth-guard.js
// + RLS على السيرفر، مش الصفحة دي).
function computeAccess(role, isEngineer, flags) {
    let pages = [];
    if (role === 'administrator') {
        pages.push(SPECIAL_PAGES.superAdminOnly, SPECIAL_PAGES.approvals);
        PAGE_FLAGS.forEach(p => pages.push(p));
        pages.push(SPECIAL_PAGES.engineerReview);
        return pages;
    }
    if (role === 'contractor') {
        return [SPECIAL_PAGES.contractorSubmit];
    }
    if (role === 'admin') pages.push(SPECIAL_PAGES.approvals);
    PAGE_FLAGS.forEach(p => {
        if ((flags[p.col] || '').toString().trim().toLowerCase() === 'yes') pages.push(p);
    });
    if (isEngineer) pages.push(SPECIAL_PAGES.engineerReview);
    return pages;
}

function renderAccessChips(pages) {
    let t = dictionary[currentLang];
    if (pages.length === 0) return `<span class="access-chip none">${t.noAccess}</span>`;
    return pages.map(p => `<span class="access-chip">${p[currentLang]}</span>`).join('');
}

// بيتقرا حالة الكنترولز الحيّة من الصف نفسه (مش من `users` array القديمة)
// عشان المعاينة تتحدّث فورًا وإنت لسه بتغيّر حاجة قبل الحفظ.
function onRowChange(userId) {
    let roleSel = document.getElementById(`role-${userId}`);
    if (!roleSel) return; // صف مقاول - مفيهوش role select أصلاً
    let role = roleSel.value;
    let isEngineer = document.getElementById(`eng-${userId}`).checked;
    let flags = {};
    PAGE_FLAGS.forEach(p => {
        let chk = document.getElementById(`chk-${p.col}-${userId}`);
        flags[p.col] = chk && chk.checked ? 'yes' : 'no';
    });

    // تعطيل الشيكات اللي معندهاش معنى فعلي للدور الحالي: super admin
    // بياخد كل حاجة أوتوماتيك (فمفيش داعي)، مقاول أصلاً ملوش صف هنا.
    let disablePageFlags = (role === 'administrator');
    PAGE_FLAGS.forEach(p => {
        let chk = document.getElementById(`chk-${p.col}-${userId}`);
        if (chk) chk.disabled = disablePageFlags;
    });

    let previewCell = document.getElementById(`preview-${userId}`);
    if (previewCell) previewCell.innerHTML = renderAccessChips(computeAccess(role, isEngineer, flags));
}

function render() {
    let t = dictionary[currentLang];

    let employees = users.filter(u => (u.permissions || '').toLowerCase().trim() !== 'contractor');
    let contractors = users.filter(u => (u.permissions || '').toLowerCase().trim() === 'contractor');

    if (employeeSearchTerm) employees = employees.filter(u => (u.username || '').toLowerCase().includes(employeeSearchTerm));
    if (contractorSearchTerm) contractors = contractors.filter(u => (u.username || '').toLowerCase().includes(contractorSearchTerm));

    document.getElementById('employeesCount').textContent = employees.length;
    document.getElementById('contractorsCount').textContent = contractors.length;

    renderEmployeesTable(employees, t);
    renderContractorsTable(contractors, t);
}

function roleOptionsHtml(selected) {
    return ROLE_OPTIONS.map(r =>
        `<option value="${r.value}" ${r.value === selected ? 'selected' : ''}>${r[currentLang]}</option>`
    ).join('');
}

function renderEmployeesTable(employees, t) {
    let wrap = document.getElementById('employeesTableWrap');
    if (employees.length === 0) {
        wrap.innerHTML = `<div class="empty-state">${t.noEmployees}</div>`;
        return;
    }

    let pageHeaders = PAGE_FLAGS.map(p => `<th>${p[currentLang]}</th>`).join('');

    let rows = employees.map(u => {
        let pageCells = PAGE_FLAGS.map(p => {
            let checked = (u[p.col] || '').toString().trim().toLowerCase() === 'yes';
            return `<td><input type="checkbox" id="chk-${p.col}-${u.id}" ${checked ? 'checked' : ''} onchange="onRowChange('${u.id}')"></td>`;
        }).join('');

        let blockedBadge = u.is_blocked ? `<span class="status-badge blocked">${t.blockedTag}</span>` : '';
        let blockBtn = u.is_blocked
            ? `<button class="btn-unblock" onclick="toggleBlock('${u.id}', false, '${escapeForJsAttr(u.username)}')">${t.btnUnblock}</button>`
            : `<button class="btn-block" onclick="toggleBlock('${u.id}', true, '${escapeForJsAttr(u.username)}')">${t.btnBlock}</button>`;

        return `
        <tr data-user-id="${u.id}" class="${u.is_blocked ? 'is-blocked-row' : ''}">
            <td class="username-cell">${escapeHtml(u.username)}${blockedBadge}</td>
            <td><select class="role-select" id="role-${u.id}" onchange="onRowChange('${u.id}')">${roleOptionsHtml(u.permissions)}</select></td>
            <td><input type="checkbox" id="eng-${u.id}" ${u.is_engineer ? 'checked' : ''} onchange="onRowChange('${u.id}')"></td>
            ${pageCells}
            <td class="access-preview-cell" id="preview-${u.id}"></td>
            <td>
                <div class="row-actions">
                    <button class="btn-save" id="save-${u.id}" onclick="saveEmployee('${u.id}')">${t.btnSave}</button>
                    ${blockBtn}
                    <button class="btn-delete" onclick="deleteUser('${u.id}', '${escapeForJsAttr(u.username)}')">${t.btnDelete}</button>
                </div>
            </td>
        </tr>`;
    }).join('');

    wrap.innerHTML = `
    <table class="perm-table">
        <thead>
            <tr>
                <th>${t.colUser}</th>
                <th>${t.colRole}</th>
                <th>${t.colEngineer}</th>
                ${pageHeaders}
                <th>${t.colAccess}</th>
                <th>${t.colActions}</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
    </table>`;

    employees.forEach(u => onRowChange(u.id));
}

function renderContractorsTable(contractors, t) {
    let wrap = document.getElementById('contractorsTableWrap');
    if (contractors.length === 0) {
        wrap.innerHTML = `<div class="empty-state">${t.noContractors}</div>`;
        return;
    }

    let rows = contractors.map(u => {
        let blockedBadge = u.is_blocked ? `<span class="status-badge blocked">${t.blockedTag}</span>` : '';
        let blockBtn = u.is_blocked
            ? `<button class="btn-unblock" onclick="toggleBlock('${u.id}', false, '${escapeForJsAttr(u.username)}')">${t.btnUnblock}</button>`
            : `<button class="btn-block" onclick="toggleBlock('${u.id}', true, '${escapeForJsAttr(u.username)}')">${t.btnBlock}</button>`;

        return `
        <tr data-user-id="${u.id}" class="${u.is_blocked ? 'is-blocked-row' : ''}">
            <td class="username-cell">${escapeHtml(u.username)}${blockedBadge}</td>
            <td><input type="text" class="company-input" id="company-${u.id}" value="${escapeHtml(u.company_name || '')}"></td>
            <td class="access-preview-cell">${renderAccessChips([SPECIAL_PAGES.contractorSubmit])}</td>
            <td>
                <div class="row-actions">
                    <button class="btn-save" id="save-${u.id}" onclick="saveContractor('${u.id}')">${t.btnSave}</button>
                    ${blockBtn}
                    <button class="btn-delete" onclick="deleteUser('${u.id}', '${escapeForJsAttr(u.username)}')">${t.btnDelete}</button>
                </div>
            </td>
        </tr>`;
    }).join('');

    wrap.innerHTML = `
    <table class="perm-table">
        <thead>
            <tr>
                <th>${t.colUser}</th>
                <th>${t.colCompany}</th>
                <th>${t.colAccess}</th>
                <th>${t.colActions}</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
    </table>`;
}

function saveEmployee(userId) {
    window.guardUpload(async function () {
        let t = dictionary[currentLang];
        let btn = document.getElementById(`save-${userId}`);
        btn.disabled = true;
        btn.classList.remove('saved');
        btn.textContent = '...';

        let payload = {
            permissions: document.getElementById(`role-${userId}`).value,
            is_engineer: document.getElementById(`eng-${userId}`).checked
        };
        PAGE_FLAGS.forEach(p => {
            payload[p.col] = document.getElementById(`chk-${p.col}-${userId}`).checked ? 'yes' : 'no';
        });

        try {
            const { data: savedProfile, error } = await supabaseClient.from('profiles').update(payload).eq('id', userId).select('id' + (Object.hasOwn(payload, 'page_register') ? ',page_register' : '')).single();
            if (error) throw error;
            if (!savedProfile || savedProfile.id !== userId || (Object.hasOwn(payload, 'page_register') && savedProfile.page_register !== payload.page_register)) throw new Error('Permission changes were not confirmed by the database. Refresh and try again.');
            btn.disabled = false;
            btn.classList.add('saved');
            btn.textContent = t.saved;
            setTimeout(() => loadUsers(), 900); // إعادة تحميل - يهم لو الدور اتغيّر لـ contractor فينتقل الصف للجدول التاني
        } catch (err) {
            console.error(err);
            alert(t.errSave + (err.message ? " (" + err.message + ")" : ""));
            btn.disabled = false;
            btn.textContent = t.btnSave;
        }
    });
}

function saveContractor(userId) {
    window.guardUpload(async function () {
        let t = dictionary[currentLang];
        let btn = document.getElementById(`save-${userId}`);
        btn.disabled = true;
        btn.classList.remove('saved');
        btn.textContent = '...';

        let payload = {
            company_name: document.getElementById(`company-${userId}`).value.trim() || null
        };

        try {
            const { error } = await supabaseClient.from('profiles').update(payload).eq('id', userId);
            if (error) throw error;
            btn.disabled = false;
            btn.classList.add('saved');
            btn.textContent = t.saved;
            setTimeout(() => { btn.classList.remove('saved'); btn.textContent = t.btnSave; }, 2000);
        } catch (err) {
            console.error(err);
            alert(t.errSave + (err.message ? " (" + err.message + ")" : ""));
            btn.disabled = false;
            btn.textContent = t.btnSave;
        }
    });
}

function toggleBlock(userId, blockedValue, username) {
    let t = dictionary[currentLang];
    let confirmMsg = (blockedValue ? t.confirmBlock : t.confirmUnblock).replace('{name}', username);
    if (!confirm(confirmMsg)) return;

    window.guardUpload(async function () {
        try {
            const { error } = await supabaseClient.from('profiles').update({ is_blocked: blockedValue }).eq('id', userId);
            if (error) throw error;
            loadUsers();
        } catch (err) {
            console.error(err);
            alert(t.blockError + (err.message ? " (" + err.message + ")" : ""));
        }
    });
}

function deleteUser(userId, username) {
    let t = dictionary[currentLang];
    if (!confirm(t.confirmDelete.replace('{name}', username))) return;

    window.guardUpload(async function () {
        try {
            let session = window.__guardSession || (await supabaseClient.auth.getSession()).data.session;
            if (!session) throw new Error('No active session');

            let response = await fetch(DELETE_USER_FUNCTION_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`,
                    'apikey': SUPABASE_KEY
                },
                body: JSON.stringify({ userId })
            });
            let result = await response.json();
            if (!response.ok || result.error) throw new Error(result.error || 'Unknown error');
            loadUsers();
        } catch (err) {
            console.error('Delete user error:', err);
            alert(t.deleteError + (err.message ? ' (' + err.message + ')' : ''));
        }
    });
}

document.addEventListener('authguard:ready', function () {
    populateNewRoleSelect();
    loadUsers();
});
