let allRows = [];
let currentLang = (typeof window.getCurrentLang === 'function') ? window.getCurrentLang() : 'ar';

const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const supabaseClient = window.__guardClient;

const dictionary = {
    ar: {
        navReportView: "عرض التقرير",
        heroTitle: "مستندات General",
        heroSub: "مشروع Spark — مكاتب ECODAN",
        kpiTotal: "إجمالي النتائج",
        kpiDisciplines: "عدد التخصصات",
        kpiActivities: "عدد الأنشطة",
        groupedTitle: "مستندات General مصنّفة حسب النشاط (Activity)",
        searchPlaceholder: "اكتب للبحث... (رقم المعاملة، العنوان، التخصص، أو النشاط)",
        noRecords: "لا توجد سجلات.",
        refLabel: "المرجع",
        techDoc: "المرفق",
        submittalsCount: "عنصر",
        submitted: "تاريخ الإرسال",
        received: "تاريخ الاستلام"
    },
    en: {
        navReportView: "View Report",
        heroTitle: "General Documents",
        heroSub: "Spark Project — ECODAN Offices",
        kpiTotal: "Total Results",
        kpiDisciplines: "Disciplines",
        kpiActivities: "Activities",
        groupedTitle: "General Documents Grouped by Activity",
        searchPlaceholder: "Type to search... (Ref No, Title, Discipline, or Activity)",
        noRecords: "No records found.",
        refLabel: "Ref",
        techDoc: "Attachment",
        submittalsCount: "items",
        submitted: "Submitted",
        received: "Received"
    }
};
window.registerDictionary(dictionary);

// This page only ever shows rows where discipline = 'General'
const DISCIPLINE_FILTER = 'General';

async function loadData() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('submittals')
            .select('*')
            .ilike('discipline', DISCIPLINE_FILTER);
        if (error) throw error;
        // Extra safety net: trim + case-insensitive compare client-side too,
        // in case discipline has stray spaces or mixed case in the DB.
        allRows = (rows || []).filter(row => (row.discipline || '').trim().toLowerCase() === DISCIPLINE_FILTER.toLowerCase());
        render();
    } catch (err) {
        console.error("Error fetching data:", err);
        document.getElementById('accordions-container').innerText = "فشل في تحميل البيانات. يرجى التحقق من الاتصال.";
    }
}
loadData();

// lang.js يستدعي الدالة دي تلقائيًا كل ما اللغة تتغيّر (وأول ما الصفحة تحمّل)
window.onLanguageChanged = function (lang) {
    currentLang = lang;
    render();
};

function getFilteredRows() {
    let searchKey = document.getElementById('search-bar').value.toLowerCase().trim();
    if (searchKey === "") return allRows;
    return allRows.filter(row => {
        return (row.no || "").toLowerCase().includes(searchKey) ||
               (row.title || "").toLowerCase().includes(searchKey) ||
               (row.discipline || "").toLowerCase().includes(searchKey) ||
               (row.activity || "").toLowerCase().includes(searchKey) ||
               (row.action_by || "").toLowerCase().includes(searchKey);
    });
}

function onSearchInputChange() {
    render();
}

function toggleDiscipline(id) {
    document.getElementById(id).classList.toggle('active');
}
function toggleActivity(id) {
    document.getElementById(id).classList.toggle('active');
}

function render() {
    let filtered = getFilteredRows();

    // Discipline is fixed to General on this page, so group directly by Activity.
    let activities = {}; // normKey -> { labelCounts, items: [] }
    filtered.forEach(row => {
        let raw = (row.activity || (currentLang === 'ar' ? 'غير محدد' : 'Unspecified')).trim();
        let normKey = raw.toLowerCase().replace(/\s+/g, ' ');
        if (!activities[normKey]) activities[normKey] = { labelCounts: {}, items: [] };
        activities[normKey].labelCounts[raw] = (activities[normKey].labelCounts[raw] || 0) + 1;
        activities[normKey].items.push(row);
    });

    let actKeys = Object.keys(activities).sort((a, b) => {
        let la = Object.keys(activities[a].labelCounts).sort((x, y) => activities[a].labelCounts[y] - activities[a].labelCounts[x])[0];
        let lb = Object.keys(activities[b].labelCounts).sort((x, y) => activities[b].labelCounts[y] - activities[b].labelCounts[x])[0];
        return la.localeCompare(lb);
    });

    document.getElementById('count-total').innerText = filtered.length;
    document.getElementById('count-activities').innerText = actKeys.length;

    let isSearching = document.getElementById('search-bar').value.trim() !== "";
    let html = "";

    actKeys.forEach((aKey, aIdx) => {
        let aGroup = activities[aKey];
        let aLabel = Object.keys(aGroup.labelCounts).sort((a, b) => aGroup.labelCounts[b] - aGroup.labelCounts[a])[0];
        let aId = `act-${aIdx}`;

        let cardsHtml = "";
        if (aGroup.items.length === 0) {
            cardsHtml = `<div class="no-records">${dictionary[currentLang].noRecords}</div>`;
        } else {
            cardsHtml = `<div class="tasks-grid">`;
            aGroup.items.forEach(row => {
                cardsHtml += `
                    <div class="task-card">
                        <div class="task-row-main">
                            <div class="task-icon-badge"><i class="fa-solid fa-file-lines"></i></div>
                            <div class="task-title-col">
                                <div class="task-title">${row.title || 'Untitled'}</div>
                                <span class="task-ref">${dictionary[currentLang].refLabel}: ${row.no || 'N/A'}</span>
                            </div>
                            <div class="task-dates-col">
                                ${row.submitted_on ? `<span><i class="fa-regular fa-paper-plane"></i> ${dictionary[currentLang].submitted}: ${row.submitted_on}</span>` : ''}
                                ${row.received_on ? `<span><i class="fa-regular fa-circle-check"></i> ${dictionary[currentLang].received}: ${row.received_on}</span>` : ''}
                            </div>
                        </div>
                        <div class="task-row-footer">
                            ${row.link && row.link.startsWith('http') ? `<a href="${row.link}" target="_blank" rel="noopener noreferrer" class="link-btn"><i class="fa-solid fa-arrow-up-right-from-square"></i> ${dictionary[currentLang].techDoc}</a>` : ''}
                            <span class="task-staff"><i class="fa-regular fa-user"></i> ${row.action_by || 'Staff'}</span>
                        </div>
                    </div>
                `;
            });
            cardsHtml += `</div>`;
        }

        let aActiveClass = isSearching ? "active" : "";
        html += `
            <div class="activity-group ${aActiveClass}" id="${aId}">
                <div class="activity-header" onclick="toggleActivity('${aId}')">
                    <div>
                        <i class="fa-solid fa-chevron-down activity-icon-indicator" style="margin-inline-end:8px;"></i>
                        <span>${aLabel}</span>
                    </div>
                    <span class="activity-badge">${aGroup.items.length} ${dictionary[currentLang].submittalsCount}</span>
                </div>
                <div class="activity-content">${cardsHtml}</div>
            </div>
        `;
    });

    document.getElementById('accordions-container').innerHTML = html || `<div class="no-records">${dictionary[currentLang].noRecords}</div>`;
}
