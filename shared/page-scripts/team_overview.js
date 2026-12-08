const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const supabaseClient = window.__guardClient;

const dictionary = {
    ar: {
        navReportView: "عرض التقرير",
        pageTitle: "نظرة عامة على الموظفين",
        statTotal: "إجمالي التاسكات",
        statOpen: "مفتوحة",
        statClosed: "مقفولة",
        statDelay: "متأخرة",
        employeesTitle: "الموظفين",
        searchPlaceholder: "ابحث باسم الموظف...",
        colEmployee: "الموظف",
        colDistribution: "التوزيع",
        emptyState: "لا يوجد موظفين مطابقين للبحث."
    },
    en: {
        navReportView: "View Report",
        pageTitle: "Team Overview",
        statTotal: "Total Tasks",
        statOpen: "Open",
        statClosed: "Closed",
        statDelay: "Delayed",
        employeesTitle: "Employees",
        searchPlaceholder: "Search by employee name...",
        colEmployee: "Employee",
        colDistribution: "Distribution",
        emptyState: "No employees match your search."
    }
};
window.registerDictionary(dictionary);

window.onLanguageChanged = function () {
    renderTable();
};

let employeeStats = [];
let sortKey = "open";
let sortDir = "desc";

// SECURITY FIX (Aug 2026): employee names are rendered via innerHTML below -
// escape them so a name containing HTML/script can't execute in this
// admin-only page.
function escapeHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function generateTaskKey(row) {
    let no = (row.no || "").trim();
    if (no && no !== "-") return no.toLowerCase();
    return `${row.title}_${row.discipline}_${row.activity}`.replace(/\s+/g, '').toLowerCase();
}

function computeTaskStatus(row) {
    let revisions = [
        { submitted: row.submitted_on, received: row.received_on, duration: row.duration, code: row.code },
        { submitted: row.submitted_on_1, received: row.received_on_1, duration: row.duration_1, code: row.code_1 },
        { submitted: row.submitted_on_2, received: row.received_on_2, duration: row.duration_2, code: row.code_2 },
        { submitted: row.submitted_on_3, received: row.received_on_3, duration: row.duration_3, code: row.code_3 }
    ];

    let activeRevisions = [];
    revisions.forEach(rev => {
        let submitted = (rev.submitted || "").trim();
        if (!submitted) return;
        activeRevisions.push({
            code: (rev.code || "").trim(),
            received: (rev.received || "").trim(),
            delay: Number(rev.duration) || 0
        });
    });

    let status = "OPEN";
    if (activeRevisions.length > 0) {
        let latestRev = activeRevisions[activeRevisions.length - 1];
        if (latestRev.code !== "" && latestRev.received !== "") {
            status = "CLOSED";
        } else if (latestRev.delay > 0) {
            status = "DELAY";
        } else {
            status = "OPEN";
        }
    }
    return status;
}

async function loadData() {
    const { data: rows, error } = await supabaseClient.from('submittals').select('*');
    if (error) {
        console.error(error);
        document.getElementById('tableBody').innerHTML = `<tr><td colspan="6" class="empty-state">حدث خطأ أثناء تحميل البيانات.</td></tr>`;
        return;
    }

    let statsByEmployee = {};
    (rows || []).forEach(row => {
        let emp = (row.action_by || "Unknown").trim();
        if (!statsByEmployee[emp]) {
            statsByEmployee[emp] = { name: emp, total: 0, open: 0, closed: 0, delay: 0 };
        }
        let status = computeTaskStatus(row);
        statsByEmployee[emp].total++;
        if (status === "OPEN") statsByEmployee[emp].open++;
        else if (status === "CLOSED") statsByEmployee[emp].closed++;
        else if (status === "DELAY") statsByEmployee[emp].delay++;
    });

    employeeStats = Object.values(statsByEmployee);
    renderTotals();
    renderTable();
}

function renderTotals() {
    let totalAll = employeeStats.reduce((s, e) => s + e.total, 0);
    let totalOpen = employeeStats.reduce((s, e) => s + e.open, 0);
    let totalClosed = employeeStats.reduce((s, e) => s + e.closed, 0);
    let totalDelay = employeeStats.reduce((s, e) => s + e.delay, 0);

    document.getElementById('totalAll').innerText = totalAll;
    document.getElementById('totalOpen').innerText = totalOpen;
    document.getElementById('totalClosed').innerText = totalClosed;
    document.getElementById('totalDelay').innerText = totalDelay;
}

function sortBy(key) {
    if (sortKey === key) {
        sortDir = sortDir === "desc" ? "asc" : "desc";
    } else {
        sortKey = key;
        sortDir = "desc";
    }
    renderTable();
}

function renderTable() {
    let keyword = document.getElementById('search').value.trim().toLowerCase();
    let list = employeeStats.filter(e => e.name.toLowerCase().includes(keyword));

    list.sort((a, b) => {
        let va = sortKey === "name" ? a.name.toLowerCase() : a[sortKey];
        let vb = sortKey === "name" ? b.name.toLowerCase() : b[sortKey];
        if (va < vb) return sortDir === "asc" ? -1 : 1;
        if (va > vb) return sortDir === "asc" ? 1 : -1;
        return 0;
    });

    let tbody = document.getElementById('tableBody');
    let emptyState = document.getElementById('emptyState');

    if (list.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";

    tbody.innerHTML = list.map(e => {
        let openPct = e.total > 0 ? (e.open / e.total * 100) : 0;
        let closedPct = e.total > 0 ? (e.closed / e.total * 100) : 0;
        let delayPct = e.total > 0 ? (e.delay / e.total * 100) : 0;
        return `
        <tr>
            <td class="emp-name">${escapeHtml(e.name)}</td>
            <td>${e.total}</td>
            <td><span class="count-pill pill-open">${e.open}</span></td>
            <td><span class="count-pill pill-closed">${e.closed}</span></td>
            <td><span class="count-pill pill-delay">${e.delay}</span></td>
            <td>
                <div class="bar-wrap">
                    <div class="bar-open" style="width:${openPct}%"></div>
                    <div class="bar-closed" style="width:${closedPct}%"></div>
                    <div class="bar-delay" style="width:${delayPct}%"></div>
                </div>
            </td>
        </tr>`;
    }).join('');
}

// شارة عدد طلبات الموافقة المعلّقة في القائمة العلوية
async function loadPendingBadge() {
    const badge = document.getElementById('pendingNavBadge');
    if (!badge) return;
    try {
        const { data: rows, error } = await supabaseClient
            .from('upload_requests')
            .select('id')
            .eq('status', 'pending');
        if (error) throw error;
        let count = (rows || []).length;
        if (count > 0) {
            badge.textContent = count > 99 ? "99+" : count;
            badge.style.display = "flex";
        } else {
            badge.style.display = "none";
        }
    } catch (err) {
        console.error(err);
    }
}

loadData();
loadPendingBadge();
setInterval(loadPendingBadge, 20000);
