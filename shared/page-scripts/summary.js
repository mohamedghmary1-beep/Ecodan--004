if (typeof window.registerDictionary === 'function') {
  window.registerDictionary({
    ar: { navReportView: 'عرض التقرير' },
    en: { navReportView: 'View Report' }
  });
}
let allRows = [];
let extraAttachmentsMap = {};
let selectedActivity = null;
let selectedDiscipline = null;
let codesChartInstance = null;
let currentLang = (typeof window.getCurrentLang === 'function') ? window.getCurrentLang() : 'ar';

const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const supabaseClient = window.__guardClient;

// نفس منطق توليد مفتاح التاسك المستخدم في task-list.html، عشان نربط
// المرفقات الإضافية (upload_requests) بنفس معاملة الـ Submittal هنا.
function generateTaskKey(row) {
    let no = (row.no || "").trim();
    if (no && no !== "-") {
        return no.toLowerCase();
    }
    let fallback = `${row.title}_${row.discipline}_${row.activity}`.replace(/\s+/g, '').toLowerCase();
    return fallback;
}

const dictionary = {
    ar: {
        kpiTotal: "إجمالي التصفية",
        kpiPending: "قيد الانتظار",
        searchPlaceholder: "اكتب للبحث... (رقم المعاملة، العنوان، التخصص، أو المجموعة)",
        filterActivity: "التصفية حسب مجموعة النشاط (Activity Group)",
        filterDiscipline: "التصفية حسب التخصص الفرعي (Discipline)",
        foldersTitle: "مجلدات الاعتمادات (Submittals Folders)",
        chartTitle: "مخطط ملخص حالات الأكواد (Code Status Summary)",
        viewAll: "عرض الكل",
        all: "الكل",
        noRecords: "لا توجد سجلات في هذا المجلد.",
        refLabel: "المرجع",
        techDoc: "المرفق الفني",
        submittalsCount: "المعاملات",
        noResults: "لا توجد نتائج مطابقة",
        extraAttachments: "مرفقات إضافية",
        pendingApproval: "في انتظار الموافقة",
        downloadFile: "تنزيل"
    },
    en: {
        kpiTotal: "Total Filtered",
        kpiPending: "Pending",
        searchPlaceholder: "Type to search... (Ref No, Title, Discipline, or Group)",
        filterActivity: "Filter by Activity Group",
        filterDiscipline: "Filter by Sub-Discipline (Discipline)",
        foldersTitle: "Submittals Folders",
        chartTitle: "Code Status Summary Chart",
        viewAll: "View All",
        all: "All",
        noRecords: "No records found in this folder.",
        refLabel: "Ref",
        techDoc: "Technical Doc",
        submittalsCount: "Submittals",
        noResults: "No matching results",
        extraAttachments: "Extra Attachments",
        pendingApproval: "Awaiting Approval",
        downloadFile: "Download"
    }
};
window.registerDictionary(dictionary);

// Initial Data Fetch
async function loadSummaryData() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('submittals')
            .select('*');

        if (error) throw error;
        allRows = rows || [];

        // ريكوستات المقاول (اللي وصلت للمهندس ولسه ما اتراجعتش) بتتعد كـ "قيد الانتظار"
        allRows = allRows.concat(await loadContractorRows());

        await loadExtraAttachments();
        processData();
    } catch (err) {
        console.error("Error fetching data:", err);
        document.getElementById('activity-buttons').innerText = "فشل في تحميل البيانات. يرجى التحقق من الاتصال.";
    }
}
loadSummaryData();

// ريكوستات المقاول بنفس شكل صف الـ submittals، من غير أكواد، فبتنحسب "Pending".
// RLS: الأدمن يشوف كل الريكوستات، والمهندس يشوف بتاعته بس.
async function loadContractorRows() {
    try {
        const { data: reqs, error } = await supabaseClient
            .from('contractor_requests')
            .select('id, submittal_no, title, discipline, activity, engineer_id, requested_at')
            .eq('status', 'pending_engineer')
            .is('deleted_at', null)
            .order('requested_at', { ascending: true });
        if (error) throw error;
        if (!reqs || !reqs.length) return [];

        let nameById = {};
        const ids = [...new Set(reqs.map(r => r.engineer_id).filter(Boolean))];
        if (ids.length) {
            const { data: profs } = await supabaseClient.from('profiles').select('id, username').in('id', ids);
            (profs || []).forEach(p => { nameById[p.id] = (p.username || '').trim(); });
        }
        return reqs.map(r => ({
            no: r.submittal_no || '',
            title: r.title || '',
            discipline: r.discipline || '',
            activity: r.activity || '',
            action_by: nameById[r.engineer_id] || '',
            _contractor: true
        }));
    } catch (err) {
        console.warn('Could not load contractor requests:', err);
        return [];
    }
}

// المرفقات الإضافية التي تُرفع من صفحة "task-list" (زر Add Attachment) —
// تُعرض هنا بجانب الطلب الخاص بها، وليس فقط الرابط الأساسي (link) للمراجعة.
async function loadExtraAttachments() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('upload_requests')
            .select('*')
            .is('column_target', null);

        if (error) throw error;

        extraAttachmentsMap = {};
        (rows || []).forEach(r => {
            if (r.status === 'rejected') return;
            if (!extraAttachmentsMap[r.task_key]) extraAttachmentsMap[r.task_key] = [];
            extraAttachmentsMap[r.task_key].push(r);
        });
    } catch (err) {
        console.error("Error fetching extra attachments:", err);
    }
}

function processData() {
    renderActivities();
    refreshDashboard(); 
}

function refreshDashboard() {
    let filtered = getFilteredRows();
    calculateKPIs(filtered);
    renderTasks(filtered);
    updateChart(filtered);
}

// lang.js يستدعي الدالة دي تلقائيًا كل ما اللغة تتغيّر (وأول ما الصفحة تحمّل)
window.onLanguageChanged = function (lang) {
    currentLang = lang;
    renderActivities();
    if (selectedActivity) renderDisciplines(selectedActivity);
    refreshDashboard();
};

function getFilteredRows() {
    let filtered = allRows;
    let searchKey = document.getElementById('search-bar').value.toLowerCase().trim();

    if (selectedActivity) {
        filtered = filtered.filter(row => (row.activity || "").trim() === selectedActivity);
    }
    if (selectedDiscipline) {
        filtered = filtered.filter(row => (row.discipline || "").trim() === selectedDiscipline);
    }
    if (searchKey !== "") {
        filtered = filtered.filter(row => {
            return (row.no || "").toLowerCase().includes(searchKey) || 
                   (row.title || "").toLowerCase().includes(searchKey) || 
                   (row.discipline || "").toLowerCase().includes(searchKey) || 
                   (row.action_by || "").toLowerCase().includes(searchKey) || 
                   (row.activity || "").toLowerCase().includes(searchKey);
        });
    }
    return filtered;
}

function calculateKPIs(currentRows) {
    let stats = { total: currentRows.length, A: 0, B: 0, C: 0, D: 0, none: 0 };
    currentRows.forEach(row => {
        let lastCode = getLastActiveCode(row);
        if (lastCode && ['A', 'B', 'C', 'D'].includes(lastCode)) {
            stats[lastCode]++;
        } else {
            stats.none++;
        }
    });
    document.getElementById('count-total').innerText = stats.total;
    document.getElementById('count-a').innerText = stats.A;
    document.getElementById('count-b').innerText = stats.B;
    document.getElementById('count-c').innerText = stats.C;
    document.getElementById('count-d').innerText = stats.D;
    document.getElementById('count-none').innerText = stats.none;
}

function getLastActiveCode(row) {
    let revisions = [
        { submitted: row.submitted_on, code: row.code },
        { submitted: row.submitted_on_1, code: row.code_1 },
        { submitted: row.submitted_on_2, code: row.code_2 },
        { submitted: row.submitted_on_3, code: row.code_3 }
    ];
    let lastActive = [...revisions].reverse().find(r => (r.submitted || "").trim() !== "");
    return lastActive ? (lastActive.code || "").trim().toUpperCase() : null;
}

function renderActivities() {
    let acts = {};
    let searchKey = document.getElementById('search-bar').value.toLowerCase().trim();
    let baseRows = allRows;

    if (selectedDiscipline) {
        baseRows = baseRows.filter(row => (row.discipline || "").trim() === selectedDiscipline);
    }
    if (searchKey !== "") {
        baseRows = baseRows.filter(row => {
            return (row.no || "").toLowerCase().includes(searchKey) || 
                   (row.title || "").toLowerCase().includes(searchKey) || 
                   (row.discipline || "").toLowerCase().includes(searchKey) || 
                   (row.action_by || "").toLowerCase().includes(searchKey) || 
                   (row.activity || "").toLowerCase().includes(searchKey);
        });
    }

    let totalAvailable = baseRows.length;

    allRows.forEach(row => {
        let a = (row.activity || ((currentLang === 'ar') ? "غير محدد" : "Unspecified")).trim();
        acts[a] = 0;
    });

    baseRows.forEach(row => {
        let a = (row.activity || ((currentLang === 'ar') ? "غير محدد" : "Unspecified")).trim();
        acts[a] = (acts[a] || 0) + 1;
    });

    let html = `<button class="filter-btn ${!selectedActivity ? 'active' : ''}" onclick="selectActivity(null)">${dictionary[currentLang].viewAll} <span class="badge-count">${totalAvailable}</span></button>`;
    
    Object.keys(acts).forEach(act => {
        html += `<button class="filter-btn ${selectedActivity === act ? 'active' : ''}" onclick="selectActivity('${act}')">${act} <span class="badge-count">${acts[act]}</span></button>`;
    });
    document.getElementById('activity-buttons').innerHTML = html;
}

function selectActivity(act) {
    selectedActivity = act;
    let discSection = document.getElementById('discipline-section');
    if (act) {
        discSection.style.display = 'block';
        renderDisciplines(act);
    } else {
        discSection.style.display = 'none';
        selectedDiscipline = null; 
    }
    refreshDashboard();
    renderActivities();
}

function renderDisciplines(act) {
    let searchKey = document.getElementById('search-bar').value.toLowerCase().trim();
    let filtered = allRows.filter(row => (row.activity || "").trim() === act);
    
    if (searchKey !== "") {
        filtered = filtered.filter(row => {
            return (row.no || "").toLowerCase().includes(searchKey) || 
                   (row.title || "").toLowerCase().includes(searchKey) || 
                   (row.discipline || "").toLowerCase().includes(searchKey) || 
                   (row.action_by || "").toLowerCase().includes(searchKey) || 
                   (row.activity || "").toLowerCase().includes(searchKey);
        });
    }

    let discs = {};
    filtered.forEach(row => {
        let d = (row.discipline || ((currentLang === 'ar') ? "عام" : "General")).trim();
        discs[d] = (discs[d] || 0) + 1;
    });

    let html = `<button class="filter-btn ${!selectedDiscipline ? 'active' : ''}" onclick="selectDiscipline(null)">${dictionary[currentLang].all} <span class="badge-count">${filtered.length}</span></button>`;
    Object.keys(discs).forEach(disc => {
        html += `<button class="filter-btn ${selectedDiscipline === disc ? 'active' : ''}" onclick="selectDiscipline('${disc}')">${disc} <span class="badge-count">${discs[disc]}</span></button>`;
    });
    document.getElementById('discipline-buttons').innerHTML = html;
}

function selectDiscipline(disc) {
    selectedDiscipline = disc;
    if (selectedActivity) renderDisciplines(selectedActivity);
    refreshDashboard();
    renderActivities();
}

function onSearchInputChange() {
    let searchKey = document.getElementById('search-bar').value.toLowerCase().trim();
    let suggestionsBox = document.getElementById('suggestions-box');
    
    refreshDashboard();
    renderActivities();
    if (selectedActivity) renderDisciplines(selectedActivity);

    if (searchKey === "") {
        suggestionsBox.style.display = "none";
        return;
    }

    let matched = allRows.filter(row => {
        return (row.no || "").toLowerCase().includes(searchKey) || 
               (row.title || "").toLowerCase().includes(searchKey);
    }).slice(0, 8);

    if (matched.length === 0) {
        suggestionsBox.innerHTML = `<div style="padding:12px; text-align:center; color:var(--text-muted); font-size:var(--fs-base);">${dictionary[currentLang].noResults}</div>`;
        suggestionsBox.style.display = "block";
        return;
    }

    let sugHtml = "";
    matched.forEach(row => {
        let code = getLastActiveCode(row) || "Pending";
        sugHtml += `
            <div class="suggestion-item" onclick="selectSuggestion('${row.no}')">
                <div class="suggestion-info">
                    <span class="suggestion-ref">${row.no || 'N/A'}</span>
                    <span class="suggestion-title">${row.title || 'Untitled'}</span>
                    <span class="suggestion-meta">${row.activity || 'N/A'} | ${row.discipline || 'N/A'}</span>
                </div>
                <span class="code-badge filled-${code}">${code}</span>
            </div>
        `;
    });

    suggestionsBox.innerHTML = sugHtml;
    suggestionsBox.style.display = "block";
}

function selectSuggestion(rfiNo) {
    document.getElementById('search-bar').value = rfiNo;
    document.getElementById('suggestions-box').style.display = "none";
    refreshDashboard();
    renderActivities();
    
    setTimeout(() => {
        document.querySelectorAll('.accordion-group').forEach(acc => {
            if (acc.querySelector('.task-card')) {
                acc.classList.add('active');
            }
        });
    }, 100);
}

document.addEventListener("click", function(e) {
    if (e.target.id !== "search-bar" && e.target.id !== "suggestions-box") {
        document.getElementById('suggestions-box').style.display = "none";
    }
});

function toggleAccordion(elementId) {
    document.getElementById(elementId).classList.toggle('active');
}

function renderTasks(filteredData) {
    let groups = {
        A: { name: "Approved (Code A)", class: "bg-A", items: [] },
        B: { name: "Approved with Notes (Code B)", class: "bg-B", items: [] },
        C: { name: "Revised & Resubmit (Code C)", class: "bg-C", items: [] },
        D: { name: "Rejected (Code D)", class: "bg-D", items: [] },
        none: { name: (currentLang === 'ar' ? "قيد المراجعة / بدون كود" : "Pending / No Code Group"), class: "bg-none", items: [] }
    };

    let borderColors = { A: '#10b981', B: '#3b82f6', C: '#f59e0b', D: '#8b5cf6', none: '#94a3b8' };

    filteredData.forEach(row => {
        let code = getLastActiveCode(row);
        if (code && groups[code]) {
            groups[code].items.push(row);
        } else {
            groups.none.items.push(row);
        }
    });

    let isSearching = document.getElementById('search-bar').value.trim() !== "";
    let containerHtml = "";

    Object.keys(groups).forEach(key => {
        let group = groups[key];
        let cardsHtml = "";
        let currentBorder = borderColors[key] || '#2563eb';

        if (group.items.length === 0) {
            cardsHtml = `<div style="text-align:center; color:var(--text-muted); padding:15px;">${dictionary[currentLang].noRecords}</div>`;
        } else {
            cardsHtml = `<div class="tasks-grid">`;
            group.items.forEach(row => {
                let revsHTML = "";
                let revList = [
                    { name: "Original", submitted: row.submitted_on, received: row.received_on, code: row.code, link: row.link },
                    { name: "Revision 1", submitted: row.submitted_on_1, received: row.received_on_1, code: row.code_1, link: row.link_1 },
                    { name: "Revision 2", submitted: row.submitted_on_2, received: row.received_on_2, code: row.code_2, link: row.link_2 },
                    { name: "Revision 3", submitted: row.submitted_on_3, received: row.received_on_3, code: row.code_3, link: row.link_3 }
                ];

                let lastActiveRev = null;
                revList.forEach(r => {
                    let sub = (r.submitted || "").trim();
                    if (sub) {
                        lastActiveRev = r; 
                        let cd = (r.code || "").trim().toUpperCase();
                        let filledClass = cd ? `filled-${cd}` : 'filled-Pending';
                        revsHTML += `
                            <div class="revision-box">
                                <div class="revision-top">
                                    <span>${r.name}</span>
                                    <span class="code-badge ${filledClass}">${cd ? 'Code ' + cd : 'No Code'}</span>
                                </div>
                                <div style="color:var(--text-muted); font-size:var(--fs-xs); margin-top:4px;">
                                    <b>Sub:</b> ${sub} ${r.received ? ' | <b>Rec:</b> ' + r.received : ''}
                                </div>
                                ${r.link && r.link.startsWith('http') ? `<div style="margin-top:6px;"><button type="button" class="link-btn" onclick="openDocViewer('${encodeURIComponent(r.link)}','${encodeURIComponent((row.title || row.no || 'Document') + ' — ' + r.name)}')"><i class="fa-solid fa-eye"></i> ${dictionary[currentLang].techDoc}</button></div>` : ''}
                            </div>
                        `;
                    }
                });

                let isClosed = lastActiveRev && (lastActiveRev.code || "").trim() !== "";
                let statusText = isClosed ? "CLOSED" : "OPEN PENDING";
                let statusClass = isClosed ? "closed" : "open";

                // مرفقات إضافية اترفعت من صفحة الـ Task List على نفس الطلب ده
                let taskKey = generateTaskKey(row);
                let extraList = extraAttachmentsMap[taskKey] || [];
                let extraChips = extraList.map(a => {
                    if (a.status === 'approved') {
                        let safeName = encodeURIComponent(a.file_name || '');
                        let safeLink = encodeURIComponent(a.file_link || '');
                        let safeTitle = encodeURIComponent((row.title || row.no || 'Attachment') + ' — ' + (a.file_name || ''));
                        return `<button type="button" class="attachment-chip approved" onclick="openDocViewer('${safeLink}','${safeTitle}')">📎 ${a.file_name || ''}</button>`;
                    }
                    return `<span class="attachment-chip pending">📎 ${a.file_name || ''} — ${dictionary[currentLang].pendingApproval}</span>`;
                }).join('');
                let extraDownloads = extraList.filter(a => a.status === 'approved' && a.id).map(a =>
                    `<button type="button" class="attachment-chip approved" onclick="downloadTemporaryFile('upload_requests', ${Number(a.id) || 0})"><i class="fa-solid fa-download"></i> ${dictionary[currentLang].downloadFile}</button>`
                ).join('');
                let extraAttachmentsHtml = extraList.length > 0 ? `
                    <div class="extra-attachments-box">
                        <div class="extra-attachments-label">${dictionary[currentLang].extraAttachments} (${extraList.length})</div>
                        <div class="extra-attachments-list">${extraChips}${extraDownloads}</div>
                    </div>
                ` : '';
                let primaryDownloadHtml = row.link && row.id
                    ? `<div style="margin-top:8px;"><button type="button" class="link-btn" onclick="downloadTemporaryFile('submittals', ${Number(row.id) || 0})"><i class="fa-solid fa-download"></i> ${dictionary[currentLang].downloadFile}</button></div>`
                    : '';

                cardsHtml += `
                    <div class="task-card" style="border-inline-start: 4px solid ${currentBorder}; border-top:none; border-inline-end:none;">
                        <div class="task-card-top">
                            <div class="task-row-main">
                                <div class="task-meta-col">
                                    <span class="task-activity-label">${row.activity || 'N/A'}</span>
                                    <span class="task-discipline-label">${row.discipline || 'N/A'}</span>
                                </div>
                                <div class="task-title-col">
                                    <div class="task-title">${row.title || 'Untitled Proposal Doc'}</div>
                                    <div class="task-ref">${dictionary[currentLang].refLabel}: <b>${row.no || 'N/A'}</b></div>
                                </div>
                                <div class="task-revisions-col">
                                    ${revsHTML}
                                </div>
                            </div>
                            <div class="task-row-footer">
                                <span class="status-tag ${statusClass}">${statusText}</span>
                                <span style="font-size:var(--fs-xs); font-weight:600; color:var(--text-muted); white-space:nowrap;"><i class="fa-regular fa-user"></i> ${row.action_by || 'Staff'}</span>
                                ${row._contractor ? `<span class="attachment-chip pending" style="margin-inline-start:6px;">${currentLang === 'ar' ? 'طلب مقاول' : 'Contractor request'}</span>` : ''}
                            </div>
                        </div>
                        ${extraAttachmentsHtml}
                        ${primaryDownloadHtml}
                    </div>
                `;
            });
            cardsHtml += `</div>`;
        }

        let activeClass = (isSearching || selectedActivity || selectedDiscipline) && group.items.length > 0 ? "active" : "";

        containerHtml += `
            <div class="accordion-group ${activeClass}" id="acc-${key}">
                <div class="accordion-header" onclick="toggleAccordion('acc-${key}')">
                    <div>
                        <i class="fa-solid fa-chevron-down accordion-icon-indicator" style="margin-inline-end:8px;"></i>
                        <span>${group.name}</span>
                    </div>
                    <span class="group-badge ${group.class}">${group.items.length} ${dictionary[currentLang].submittalsCount}</span>
                </div>
                <div class="accordion-content">
                    ${cardsHtml}
                </div>
            </div>
        `;
    });

    document.getElementById('accordions-container').innerHTML = containerHtml;
}

// ---- عرض المرفق (المستند) داخل الصفحة نفسها بدلًا من فتح تبويب جديد على جوجل درايف ----
// يحوّل رابط جوجل درايف العادي إلى صيغة "preview" القابلة للعرض داخل iframe.
// إذا لم يكن الرابط من جوجل درايف أو كانت الصيغة غير معروفة، يُعرض كما هو.
function toEmbeddableUrl(url) {
    let driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
        return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    let openMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
    if (openMatch) {
        return `https://drive.google.com/file/d/${openMatch[1]}/preview`;
    }
    let docsMatch = url.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([^/]+)/);
    if (docsMatch) {
        return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
    }
    return url;
}

function openDocViewer(encodedUrl, encodedTitle) {
    let url = decodeURIComponent(encodedUrl);
    let title = decodeURIComponent(encodedTitle || '');
    document.getElementById('docViewerTitle').innerText = title || dictionary[currentLang].techDoc;
    document.getElementById('docViewerFrame').src = toEmbeddableUrl(url);
    document.getElementById('docViewerOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeDocViewer() {
    document.getElementById('docViewerOverlay').classList.remove('open');
    document.getElementById('docViewerFrame').src = '';
    document.body.style.overflow = '';
}

async function downloadTemporaryFile(sourceTable, requestId) {
    if (!requestId) return;
    const { data, error } = await supabaseClient.functions.invoke('temporary-download', {
        body: { source_table: sourceTable, request_id: requestId }
    });
    if (error || !data?.url) {
        const key = await window.portalDownloadErrorKey(error, data);
        notify.error(() => T(key));
        return;
    }
    window.location.assign(data.url);
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDocViewer();
});

function updateChart(currentRows) {
    let stats = { A: 0, B: 0, C: 0, D: 0, Open: 0 };
    currentRows.forEach(row => {
        let lastCode = getLastActiveCode(row);
        if (lastCode && ['A', 'B', 'C', 'D'].includes(lastCode)) {
            stats[lastCode]++;
        } else {
            stats.Open++;
        }
    });

    const ctx = document.getElementById('codesChart').getContext('2d');
    if (codesChartInstance) {
        codesChartInstance.destroy();
    }

    codesChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Code A', 'Code B', 'Code C', 'Code D', 'Pending'],
            datasets: [{
                data: [stats.A, stats.B, stats.C, stats.D, stats.Open],
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#94a3b8'],
                borderRadius: 8,
                barThickness: 30
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { display: false } 
            },
            scales: { 
                x: { grid: { display: false } }, 
                y: { beginAtZero: true, ticks: { stepSize: 1 } } 
            }
        }
    });
}
