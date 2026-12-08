let data = {};
let selected = [];
let filter = "all";
let currentEmployee = "";

let pendingMap = {};

let currentUploadTaskKey = "";
let currentUploadRevName = "";
let currentUploadRawNo = "";
let currentUploadTaskTitle = "";
let currentUploadEmployee = "";
let currentUploadDiscipline = "";
let currentUploadActivity = "";

let currentAttachTaskKey = "";
let currentAttachRawNo = "";
let currentAttachTaskTitle = "";
let currentAttachEmployee = "";
let currentAttachDiscipline = "";
let currentAttachActivity = "";

let attachmentsMap = {};

let previousAttachmentStatus = {};
let attachmentsLoadedOnce = false;

const MAX_ATTACHMENTS_PER_TASK = 2;

const ATTACHMENTS_BUCKET = "task-attachments";

const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const supabaseClient = window.__guardClient;
const GOOGLE_SCRIPT_UPLOAD_URL = "https://script.google.com/macros/s/AKfycbxP9S7qbgK888SHhCejIGZUx-wXN7pFtJ0OHbFvAUV9ARbtfxtI1_KwUNaU3c-LTubKnw/exec";

const CONTRACTOR_BUCKET_KEY = "__contractor__";
const REQUEST_ATTACHMENTS_BUCKET = "contractor-request-attachments";
let contractorRequests = [];
let engineerRouteShown = false;
let selectedContractorCode = {};
let expandedContractorCards = {};

const PENDING_POLL_INTERVAL = 60000;

const dictionary = {
    ar: {
        navReportView: "عرض التقرير",
        pageTitle: "لوحة مستندات MDCEO",
        welcomeTitle: "أهلًا بك في MDCEO",
        welcomeSubtitle: "نظام إدارة ومتابعة المستندات والاستشارات الهندسية",
        loadingEmployees: "جاري تحميل الموظفين...",
        employeesLabel: "الموظفين",
        selectEmployee: "اختر موظف",
        statTotal: "إجمالي التاسكات",
        statOpen: "مفتوح",
        statClosed: "مغلق",
        statDelay: "متأخر",
        filterAll: "الكل",
        filterOpen: "مفتوح",
        filterClosed: "مغلق",
        filterDelay: "متأخر",
        searchPlaceholder: "ابحث برقم التاسك، العنوان، التخصص أو النشاط...",
        noTasksForUser: "لا يوجد تاسكات مرتبطة باسم المستخدم بتاعك. تواصل مع الأدمن.",
        noSubmittals: "لا يوجد نتائج مطابقة.",
        no: "رقم",
        discipline: "التخصص",
        rev: "المراجعة",
        status: "الحالة",
        statusOpen: "مفتوح",
        statusClosed: "مغلق",
        statusDelay: "متأخر",
        submitted: "تاريخ الإرسال",
        received: "تاريخ الاستلام",
        delayDays: "التأخير",
        days: "يوم",
        codeOpenPending: "مفتوح / قيد الانتظار",
        codeReview: "قيد المراجعة",
        received2: "تم الاستلام",
        viewFile: "عرض الملف",
        noFile: "لا يوجد ملف",
        uploadFile: "رفع ملف",
        pendingApproval: "في انتظار الموافقة",
        pendingUploadNote: "ملف جديد بانتظار مراجعة المسؤول",
        failedToLoad: "فشل تحميل البيانات.",
        deleteTaskBtn: "حذف التاسك نهائيًا",
        deleteRevisionTitle: "حذف الريفيجن دي نهائيًا",
        confirmDeleteTask: "متأكد إنك عايز تمسح التاسك ده نهائيًا من القاعدة؟ الإجراء ده لا يمكن التراجع عنه.",
        confirmDeleteRevision: "متأكد إنك عايز تمسح بيانات الريفيجن دي نهائيًا؟ الإجراء ده لا يمكن التراجع عنه.",
        deleteTaskSuccess: "تم حذف التاسك نهائيًا.",
        deleteTaskErr: "تعذر حذف التاسك. حاول مرة أخرى.",
        deleteRevisionSuccess: "تم حذف بيانات الريفيجن.",
        deleteRevisionErr: "تعذر حذف الريفيجن. حاول مرة أخرى.",
        attachmentsLabel: "📎 مرفقات التاسك",
        addAttachment: "إضافة مرفق",
        noAttachments: "لا يوجد مرفقات",
        maxAttachmentsReached: "وصلت للحد الأقصى من المرفقات لهذا التاسك.",
        reviewModalTitle: "معاينة الملف",
        reviewNoPreview: "معاينة مباشرة غير متاحة لنوع الملف ده. تقدر تفتحه في تاب جديد.",
        reviewOpenInNewTab: "فتح الملف",
        reviewClose: "إغلاق",
        attachmentApprovedToast: "تمت الموافقة على مرفقك",
        attachmentRejectedToast: "تم رفض مرفقك",
        attachmentUploadedCount: "معاك دلوقتي {count} من {max} مرفقات على التاسك ده.",
        confirmAttachmentUpload: "متأكد إن ده المرفق اللي عايز ترفعه؟\n\nاسم الملف: {file}\nالتاسك: {task}",
        revCodeTitle: "رفع الملف واعتماد الكود",
        revCodeFileLabel: "الملف",
        revCodePickLabel: "الكود",
        revCodeCancel: "إلغاء",
        revCodeSend: "إرسال للموافقة",
        revCodeMissingFile: "اختار الملف الأول.",
        revCodeMissingCode: "اختار الكود (A/B/C/D) الأول.",
        revCodeChooseFile: "اختر الملف",
        revCodeNoFileYet: "لسه مفيش ملف مختار",
        revCodeHintA: "بدون ملاحظات",
        revCodeHintB: "معتمد مع ملاحظات",
        revCodeHintC: "أعد التقديم",
        revCodeHintD: "مرفوض",
        revCodeMissingBoth: "لازم تختار الملف والكود مع بعض قبل الإرسال.",
        requestedCodeLabel: "الكود المطلوب",

        contractorChipLabel: "مراجعة المقاولين",
        contractorNoPending: "مفيش ريكوستات محتاجة مراجعتك دلوقتي.",
        contractorLoadError: "حصل خطأ أثناء تحميل الريكوستات.",
        contractorContractor: "المقاول",
        contractorSubmittedAt: "تاريخ الطلب",
        contractorNotesLabel: "ملاحظات المقاول",
        contractorAdminNote: "ملاحظة الأدمن (اتبعت تاني عشان تتعدّل)",
        contractorCommentPlaceholder: "اكتب تعليقك هنا...",
        contractorReviewFile: "معاينة الملف",
        contractorDownloadFile: "تحميل الملف",
        contractorDownloadAttachments: "تحميل المرفقات",
        contractorNoAttachments: "لا يوجد مرفقات",
        contractorAttachmentsErr: "تعذر تحميل المرفقات. حاول مرة أخرى.",
        contractorAttachmentsLoadErr: "تعذر قراءة مرفقات المقاول (المرفقات بتظهر للمهندس بعد مراجعة الأدمن).",
        contractorDownloadUnavailable: "لا يوجد ملف متاح للتحميل لهذا الطلب.",
        contractorDownloadExpired: "انتهت صلاحية رابط التحميل. أعد المحاولة لإنشاء رابط جديد.",
        contractorSubmitBtn: "اعتماد وإرسال",
        contractorErrNoCode: "من فضلك اختار كود (A/B/C) الأول.",
        contractorErrCommentRequired: "الكود ده لازم تعليق - من فضلك اكتب السبب قبل ما تبعت.",
        contractorWorking: "جاري الرفع على جوجل درايف...",
        contractorErrSubmit: "حصل خطأ أثناء الاعتماد، حاول تاني.",
        contractorAHint: "موافقة - من غير تعليق",
        contractorBHint: "موافقة - بتعليق",
        contractorCHint: "مرفوضة - بتعليق",
        contractorDHint: "مرفوضة - إعادة تقديم - بتعليق",
        contractorExpandHint: "دوس على الكارت لفتح/قفل المراجعة",
        contractorPickCode: "اختار الكود",
        contractorActivityLabel: "النشاط",
        revOriginal: "الأصلي",
        revRevisionN: "المراجعة {n}",
        revCodePrefix: "الكود",
        uploadFailedTitle: "فشل الرفع",
        uploadSentTitle: "تم الإرسال بنجاح",
        uploadingAttachment: "جاري رفع المرفق...",
        uploadingFile: "جاري رفع الملف...",
        uploadWaitDontClose: "الرجاء الانتظار وعدم إغلاق الصفحة",
        uploadConnLostRetry: "حصل انقطاع في الاتصال، جاري إعادة المحاولة ({n}/{max})...",
        uploadAttachSentMsg: "تم إرسال المرفق بنجاح لمراجعة المسؤول.",
        uploadFileCodeSentMsg: "تم إرسال الملف والكود لمراجعة المسؤول. هيتسجلوا مع بعض بعد الموافقة.",
        uploadSaveAttachFail: "فشل حفظ طلب المرفق",
        uploadSaveApprovalFail: "فشل حفظ طلب الموافقة",
        uploadUnexpectedAttach: "حصل خطأ غير متوقع أثناء رفع المرفق.",
        uploadUnexpectedFile: "حصل خطأ غير متوقع أثناء الرفع.",
        sentToAdminFinal: "تم إرسال الطلب إلى الأدمن للموافقة النهائية."
    },
    en: {
        navReportView: "View Report",
        pageTitle: "MDCEO SUBMITTALS DASHBOARD",
        welcomeTitle: "Welcome to MDCEO",
        welcomeSubtitle: "Centralized Engineering Consultancy & Document Control Management System",
        loadingEmployees: "Loading Employees...",
        employeesLabel: "Employees",
        selectEmployee: "Select Employee",
        statTotal: "Total Tasks",
        statOpen: "Open",
        statClosed: "Closed",
        statDelay: "Delay",
        filterAll: "All",
        filterOpen: "Open",
        filterClosed: "Closed",
        filterDelay: "Delay",
        searchPlaceholder: "Search by No, Title, Discipline or Activity...",
        noTasksForUser: "No tasks linked to your username. Contact the admin.",
        noSubmittals: "No Submittals found.",
        no: "No",
        discipline: "Discipline",
        rev: "Rev",
        status: "Status",
        statusOpen: "OPEN",
        statusClosed: "CLOSED",
        statusDelay: "DELAY",
        submitted: "Submitted",
        received: "Received",
        delayDays: "Delay",
        days: "Days",
        codeOpenPending: "OPEN / PENDING",
        codeReview: "Under Review",
        received2: "Received",
        viewFile: "View File",
        noFile: "No File",
        uploadFile: "Upload File",
        pendingApproval: "Awaiting Approval",
        pendingUploadNote: "New file awaiting admin review",
        failedToLoad: "Failed to load data.",
        deleteTaskBtn: "Delete task permanently",
        deleteRevisionTitle: "Delete this revision permanently",
        confirmDeleteTask: "Are you sure you want to permanently delete this task from the database? This action cannot be undone.",
        confirmDeleteRevision: "Are you sure you want to permanently delete this revision's data? This action cannot be undone.",
        deleteTaskSuccess: "Task permanently deleted.",
        deleteTaskErr: "Could not delete the task. Please try again.",
        deleteRevisionSuccess: "Revision data deleted.",
        deleteRevisionErr: "Could not delete the revision. Please try again.",
        attachmentsLabel: "📎 Task Attachments",
        addAttachment: "Add Attachment",
        noAttachments: "No attachments",
        maxAttachmentsReached: "You've reached the maximum attachments for this task.",
        reviewModalTitle: "File Preview",
        reviewNoPreview: "Live preview isn't available for this file type. You can open it in a new tab instead.",
        reviewOpenInNewTab: "Open File",
        reviewClose: "Close",
        attachmentApprovedToast: "Your attachment was approved",
        attachmentRejectedToast: "Your attachment was rejected",
        attachmentUploadedCount: "You now have {count} of {max} attachments on this task.",
        confirmAttachmentUpload: "Are you sure this is the attachment you want to upload?\n\nFile name: {file}\nTask: {task}",
        revCodeTitle: "Upload File & Set Code",
        revCodeFileLabel: "File",
        revCodePickLabel: "Code",
        revCodeCancel: "Cancel",
        revCodeSend: "Send for Approval",
        revCodeMissingFile: "Please choose the file first.",
        revCodeMissingCode: "Please choose a code (A/B/C/D) first.",
        revCodeChooseFile: "Choose File",
        revCodeNoFileYet: "No file chosen yet",
        revCodeHintA: "No Comments",
        revCodeHintB: "Approved as Noted",
        revCodeHintC: "Revise & Resubmit",
        revCodeHintD: "Rejected",
        revCodeMissingBoth: "You must choose both the file and the code before sending.",
        requestedCodeLabel: "Requested code",

        contractorChipLabel: "Contractor Reviews",
        contractorNoPending: "No requests need your review right now.",
        contractorLoadError: "An error occurred while loading requests.",
        contractorContractor: "Contractor",
        contractorSubmittedAt: "Requested at",
        contractorNotesLabel: "Contractor notes",
        contractorAdminNote: "Admin note (sent back for edits)",
        contractorCommentPlaceholder: "Write your comment here...",
        contractorReviewFile: "Preview File",
        contractorDownloadFile: "Download File",
        contractorDownloadAttachments: "Download Attachments",
        contractorNoAttachments: "No attachments",
        contractorAttachmentsErr: "Could not download the attachments. Please try again.",
        contractorAttachmentsLoadErr: "Could not read the contractor attachments (attachments become visible to the engineer after admin review).",
        contractorDownloadUnavailable: "No downloadable file is available for this request.",
        contractorDownloadExpired: "The download link has expired. Try again to generate a new link.",
        contractorSubmitBtn: "Approve & Submit",
        contractorErrNoCode: "Please choose a code (A/B/C) first.",
        contractorErrCommentRequired: "This code requires a comment - please explain why before submitting.",
        contractorWorking: "Uploading to Google Drive...",
        contractorErrSubmit: "An error occurred while finalizing, please try again.",
        contractorAHint: "Approved - no comment",
        contractorBHint: "Approved - with comment",
        contractorCHint: "Rejected - with comment",
        contractorDHint: "Disapproved, Resubmit - with comment",
        contractorExpandHint: "Click the card to open/close the review",
        contractorPickCode: "Choose the code",
        contractorActivityLabel: "Activity",
        revOriginal: "Original",
        revRevisionN: "Revision {n}",
        revCodePrefix: "Code",
        uploadFailedTitle: "Upload failed",
        uploadSentTitle: "Sent successfully",
        uploadingAttachment: "Uploading attachment...",
        uploadingFile: "Uploading file...",
        uploadWaitDontClose: "Please wait and do not close the page",
        uploadConnLostRetry: "Connection lost, retrying ({n}/{max})...",
        uploadAttachSentMsg: "Attachment sent to the admin for review.",
        uploadFileCodeSentMsg: "File and code sent to the admin for review. They will be recorded together after approval.",
        uploadSaveAttachFail: "Failed to save the attachment request",
        uploadSaveApprovalFail: "Failed to save the approval request",
        uploadUnexpectedAttach: "An unexpected error occurred while uploading the attachment.",
        uploadUnexpectedFile: "An unexpected error occurred during upload.",
        sentToAdminFinal: "Request sent to the admin for final approval."
    }
};
window.registerDictionary(dictionary);

window.onLanguageChanged = function () {
    renderSidebar();
    render();
};

// يعرض اسم المراجعة بلغة الواجهة (الاسم الداخلي يفضل Original / Revision N لأنه مفتاح بيانات)
function displayRevName(name) {
    let n = String(name || '').trim();
    if (/^original$/i.test(n)) return T('revOriginal');
    let m = n.match(/^revision\s*(\d+)$/i);
    if (m) return T('revRevisionN').replace('{n}', m[1]);
    return n;
}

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
        .replace(/\r\n/g, " ")
        .replace(/[\r\n]/g, " ")
        .replace(/\t/g, " ")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function generateTaskKey(row) {
    let no = (row.no || "").trim();
    if (no && no !== "-") {
        return no.toLowerCase();
    }
    let fallback = `${row.title}_${row.discipline}_${row.activity}`.replace(/\s+/g, '').toLowerCase();
    return fallback;
}

async function loadTasks() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('submittals')
            .select('*');

        if (error) throw error;
        build(rows || []);
        if (authGuardReadyFired) loadContractorRequests();
    } catch (err) {
        console.error("Error loading submittals:", err);
        document.getElementById('sidebar').innerHTML = T('failedToLoad');
    }
}
const stopInitialTaskLoading = window.PageLoader?.start();
loadTasks().finally(() => stopInitialTaskLoading?.());

let activeRevSelections = new Set();

function markRevSelectionActive(uid) { activeRevSelections.add(uid); }
function clearRevSelectionActive(uid) { activeRevSelections.delete(uid); }

function renderIfNoActiveSelections() {
    if (activeRevSelections.size > 0) return;
    render();
}

async function loadPendingRequests() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('upload_requests')
            .select('*')
            .eq('status', 'pending');

        if (error) throw error;

        pendingMap = {};
        (rows || []).forEach(r => {
            let key = `${r.task_key}||${r.revision_name.trim().toLowerCase()}`;
            pendingMap[key] = r;
        });

        updatePendingBadge((rows || []).length);
        renderIfNoActiveSelections();
    } catch (err) {
        console.error("Error loading pending requests:", err);
    }
}

function updatePendingBadge(count) {
    window.portalPendingRequestCount = count;
    let badge = document.getElementById('pendingNavBadge');
    if (!badge) return;
    if (count > 0) {
        badge.textContent = count > 99 ? "99+" : count;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }
}

async function loadTaskAttachments() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('upload_requests')
            .select('*')
            .is('column_target', null)
            .order('requested_at', { ascending: true });

        if (error) throw error;

        let allRows = rows || [];
        let newStatusMap = {};
        allRows.forEach(r => { newStatusMap[r.id] = r.status; });

        if (attachmentsLoadedOnce) {
            allRows.forEach(r => {
                let oldStatus = previousAttachmentStatus[r.id];
                if (oldStatus === 'pending' && r.status !== 'pending') {
                    notifyAttachmentStatusChange(r);
                }
            });
        }
        previousAttachmentStatus = newStatusMap;
        attachmentsLoadedOnce = true;

        attachmentsMap = {};
        allRows.forEach(r => {
            if (r.status === 'rejected') return;
            if (!attachmentsMap[r.task_key]) attachmentsMap[r.task_key] = [];
            attachmentsMap[r.task_key].push(r);
        });

        renderIfNoActiveSelections();
    } catch (err) {
        console.error("Error loading task attachments:", err);
    }
}

function playNotificationSound() {
    try {
        let ctx = new (window.AudioContext || window.webkitAudioContext)();
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
        console.warn('Could not play notification sound:', e);
    }
}

function showToast(message, type) {
    let container = document.getElementById('toastContainer');
    if (!container) return;
    let toast = document.createElement('div');
    toast.className = `toast ${type || ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.remove(), 400);
    }, 6000);
}

function notifyAttachmentStatusChange(req) {
    if (req.status === 'approved') {
        showToast(`✅ ${T('attachmentApprovedToast')}: ${req.file_name}`, 'success');
        playNotificationSound();
    } else if (req.status === 'rejected') {
        showToast(`❌ ${T('attachmentRejectedToast')}: ${req.file_name}`, 'error');
        playNotificationSound();
    }
}

loadPendingRequests();
loadTaskAttachments();
setInterval(() => {
    loadPendingRequests();
    loadTaskAttachments();
}, PENDING_POLL_INTERVAL);

let isUploadInProgress = false;
let uploadWatchdogTimer = null;

function openUploadModal(title, message) {
    isUploadInProgress = true;
    document.getElementById('uploadModal').classList.remove('done');
    document.getElementById('uploadModalSpinner').style.display = 'block';
    document.getElementById('uploadModalIcon').style.display = 'none';
    document.getElementById('uploadModalTitle').textContent = title;
    document.getElementById('uploadModalMessage').textContent = message || '';
    document.getElementById('uploadLockOverlay').classList.add('active');
    window.onbeforeunload = function () {
        return 'في رفع ملف شغال دلوقتي، متقفلش الصفحة.';
    };

    clearTimeout(uploadWatchdogTimer);
    let watchdogMs = (UPLOAD_TIMEOUT_MS * (UPLOAD_MAX_RETRIES + 1)) + (3000 * UPLOAD_MAX_RETRIES) + 15000;
    uploadWatchdogTimer = setTimeout(() => {
        if (isUploadInProgress) {
            finishUploadModal(false, "حصلت مشكلة في الرفع", "العملية استغرقت وقت طويل جدًا. من فضلك اقفل الرسالة دي وجرب ترفع الملف تاني.");
        }
    }, watchdogMs);
}

function updateUploadModalMessage(message) {
    document.getElementById('uploadModalMessage').textContent = message || '';
}

function finishUploadModal(success, title, message) {
    isUploadInProgress = false;
    clearTimeout(uploadWatchdogTimer);
    window.onbeforeunload = null;
    document.getElementById('uploadModal').classList.add('done');
    document.getElementById('uploadModalSpinner').style.display = 'none';
    let icon = document.getElementById('uploadModalIcon');
    icon.style.display = 'block';
    icon.className = 'upload-icon ' + (success ? 'success' : 'error');
    icon.innerHTML = success ? '✅' : '⚠️';
    document.getElementById('uploadModalTitle').textContent = title;
    document.getElementById('uploadModalMessage').textContent = message || '';
}

function closeUploadModal() {
    document.getElementById('uploadLockOverlay').classList.remove('active');
}

const UPLOAD_TIMEOUT_MS = 120000;
const UPLOAD_MAX_RETRIES = 2;

function uploadFileToDrive(file) {
    return new Promise((resolve, reject) => {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function () {
            let rawLog = reader.result.split(',')[1];
            attemptUploadToDrive(file, rawLog, 1, resolve, reject);
        };
        reader.onerror = function (e) { reject(e); };
    });
}

function attemptUploadToDrive(file, rawLog, attemptNum, resolve, reject) {
    let settled = false;
    let controller = new AbortController();

    let timeoutId = setTimeout(() => {
        if (settled) return;
        settled = true;
        controller.abort();
        handleUploadAttemptFailure(new Error("انتهت مهلة الاتصال بالسيرفر"), file, rawLog, attemptNum, resolve, reject);
    }, UPLOAD_TIMEOUT_MS);

    function settleResolve(val) {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        resolve(val);
    }
    function settleFail(err) {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        handleUploadAttemptFailure(err, file, rawLog, attemptNum, resolve, reject);
    }
    function settleHardReject(err) {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        reject(err);
    }

    fetch(GOOGLE_SCRIPT_UPLOAD_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            data: rawLog,
            taskNo: currentUploadTaskKey,
            revName: currentUploadRevName,
            notify: true,
            taskTitle: currentUploadTaskTitle,
            employee: currentUploadEmployee,
            discipline: currentUploadDiscipline,
            activity: currentUploadActivity
        }),
        signal: controller.signal
    })
    .then(res => res.json())
    .then(result => {
        if (!result.url) {
            settleHardReject(new Error(result.error || T('uploadFailedTitle')));
            return;
        }
        settleResolve(result.url);
    })
    .catch(err => {
        if (err && err.name === 'AbortError') return;
        settleFail(err);
    });
}

function handleUploadAttemptFailure(err, file, rawLog, attemptNum, resolve, reject) {
    if (attemptNum <= UPLOAD_MAX_RETRIES) {
        let nextAttempt = attemptNum + 1;
        updateUploadModalMessage(T('uploadConnLostRetry').replace('{n}', nextAttempt).replace('{max}', UPLOAD_MAX_RETRIES + 1));
        setTimeout(() => {
            attemptUploadToDrive(file, rawLog, nextAttempt, resolve, reject);
        }, 2000);
    } else {
        reject(new Error("تعذر الاتصال بالسيرفر بعد عدة محاولات. تأكد من الإنترنت وجرب ترفع الملف تاني."));
    }
}

const ALLOWED_UPLOAD_EXTENSIONS = [
    "pdf",
    "xls", "xlsx", "xlsm", "csv",
    "doc", "docx",
    "dwg", "dxf", "dwf",
    "zip"
];

const MAX_UPLOAD_SIZE_MB = 40;
const MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;

function getFileExtension(filename) {
    let parts = (filename || "").toString().trim().split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function isAllowedFileType(file) {
    return ALLOWED_UPLOAD_EXTENSIONS.includes(getFileExtension(file.name));
}

function isAllowedFileSize(file) {
    return file.size <= MAX_UPLOAD_SIZE_BYTES;
}

function validateFile(file) {
    if (!isAllowedFileType(file)) {
        return `مسموح برفع ملفات PDF / Excel / Word / CAD / ZIP بس.\nالملف "${file.name}" امتداده مش مسموح.`;
    }
    if (!isAllowedFileSize(file)) {
        let sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        return `الملف "${file.name}" حجمه ${sizeMB} ميجا، وده أكبر من الحد المسموح (${MAX_UPLOAD_SIZE_MB} ميجا).\nممكن تضغط الملف (zip) أو تقلل حجمه وتحاول تاني.`;
    }
    return null;
}

function triggerAttachmentUpload(taskKey, rawNo, taskTitle, employee, discipline, activity) {
    if (isUploadInProgress) return;

    let existingCount = (attachmentsMap[taskKey] || []).length;
    if (existingCount >= MAX_ATTACHMENTS_PER_TASK) {
        notify.error(T('maxAttachmentsReached'));
        return;
    }

    currentAttachTaskKey = taskKey;
    currentAttachRawNo = rawNo;
    currentAttachTaskTitle = taskTitle;
    currentAttachEmployee = employee;
    currentAttachDiscipline = discipline;
    currentAttachActivity = activity;
    document.getElementById('attachment-file-input').click();
}

async function handleAttachmentFileSelection(input) {
    if (input.files.length === 0) return;
    if (isUploadInProgress) return;

    let file = input.files[0];
    input.value = "";

    let validationError = validateFile(file);
    if (validationError) {
        notify.error(validationError);
        return;
    }

    let existingCount = (attachmentsMap[currentAttachTaskKey] || []).length;
    if (existingCount >= MAX_ATTACHMENTS_PER_TASK) {
        notify.error(T('maxAttachmentsReached'));
        return;
    }

    let confirmMsg = T('confirmAttachmentUpload')
        .replace('{file}', file.name)
        .replace('{task}', currentAttachTaskTitle || currentAttachTaskKey || '-');
    if (!(await notify.confirm(confirmMsg))) return;

    openUploadModal(
        T('uploadingAttachment'),
        `${T('uploadWaitDontClose')}: ${file.name}`
    );

    try {
        let safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        let storagePath = `${currentAttachTaskKey}/${Date.now()}_${safeName}`;

        const { error: uploadErr } = await supabaseClient
            .storage
            .from(ATTACHMENTS_BUCKET)
            .upload(storagePath, file, { upsert: false, contentType: file.type || undefined });

        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabaseClient
            .storage
            .from(ATTACHMENTS_BUCKET)
            .getPublicUrl(storagePath);

        let publicUrl = urlData && urlData.publicUrl;
        if (!publicUrl) throw new Error("تعذر توليد رابط الملف بعد الرفع.");

        const { data: insertedRows, error: insertError } = await supabaseClient
            .from('upload_requests')
            .insert({
                task_key: currentAttachTaskKey,
                raw_no: currentAttachRawNo,
                task_title: currentAttachTaskTitle,
                employee: currentAttachEmployee,
                discipline: currentAttachDiscipline,
                activity: currentAttachActivity,
                revision_name: `Attachment ${Date.now()}`,
                column_target: null,
                file_name: file.name,
                file_link: publicUrl,
                status: 'pending'
            })
            .select();

        if (insertError) {
            console.error("Failed to create attachment request:", insertError);
            finishUploadModal(false, T('uploadFailedTitle'), insertError.message || T('uploadSaveAttachFail'));
            loadTaskAttachments();
            return;
        }

        let newReq = (insertedRows && insertedRows[0]) ? insertedRows[0] : null;
        if (newReq) {
            if (!attachmentsMap[currentAttachTaskKey]) attachmentsMap[currentAttachTaskKey] = [];
            attachmentsMap[currentAttachTaskKey].push(newReq);
        }

        render();

        let countNow = (attachmentsMap[currentAttachTaskKey] || []).length;
        let countMsg = T('attachmentUploadedCount')
            .replace('{count}', countNow)
            .replace('{max}', MAX_ATTACHMENTS_PER_TASK);

        finishUploadModal(
            true,
            T('uploadSentTitle'),
            `${T('uploadAttachSentMsg')} ${countMsg}`
        );
    } catch (err) {
        console.error("Attachment upload failed:", file.name, err);
        finishUploadModal(false, T('uploadFailedTitle'), err && err.message ? err.message : T('uploadUnexpectedAttach'));
    }

    loadTaskAttachments();
    loadPendingRequests();
}

function buildAttachmentsSection(t, status) {
    let list = attachmentsMap[t.taskKey] || [];

    if (status === "CLOSED" && list.length === 0) {
        return "";
    }

    let itemsHtml = list.map(r => {
        if (r.status === 'approved') {
            let safeName = escapeForJsAttr(r.file_name || '');
            let safeLink = escapeForJsAttr(r.file_link || '');
            return `<button class="attachment-chip approved" onclick="openAttachmentReview('${safeName}', '${safeLink}')">📎 ${escapeHtml(r.file_name)}</button>`;
        }
        return `<span class="attachment-chip pending">📎 ${escapeHtml(r.file_name)} — ${T('pendingApproval')}</span>`;
    }).join('');

    let canAddMore = list.length < MAX_ATTACHMENTS_PER_TASK;
    let taskKeyLit = escapeForJsAttr(t.taskKey || '');
    let rawNoLit = escapeForJsAttr((t.no || '-').toString());
    let taskTitleLit = escapeForJsAttr(t.title || '');
    let employeeLit = escapeForJsAttr(t.employee || '');
    let disciplineLit = escapeForJsAttr(t.discipline || '');
    let activityLit = escapeForJsAttr(t.activity || '');

    let addBtnHtml = canAddMore
        ? `<button class="link-btn attach-btn" onclick="triggerAttachmentUpload('${taskKeyLit}', '${rawNoLit}', '${taskTitleLit}', '${employeeLit}', '${disciplineLit}', '${activityLit}')">📎 ${T('addAttachment')}</button>`
        : `<span class="small">${T('maxAttachmentsReached')}</span>`;

    return `
    <div class="attachments-box">
        <div class="attachments-header">${T('attachmentsLabel')} (${list.length}/${MAX_ATTACHMENTS_PER_TASK})</div>
        <div class="attachments-list">${itemsHtml || `<span class="small">${T('noAttachments')}</span>`}</div>
        <div style="margin-top:8px;">${addBtnHtml}</div>
    </div>
    `;
}

function build(rows) {
    data = {}; 
    rows.forEach(row => {
        let emp = (row.action_by || "Unknown").trim();
        if (!data[emp]) data[emp] = [];

        let taskKey = generateTaskKey(row);

        data[emp].push({
            type: 'submittal',
            taskKey: taskKey,
            rowId: row.id,
            no: row.no,
            title: row.title,
            discipline: row.discipline,
            rev: row.rev,
            activity: row.activity,
            employee: emp,
            revisions: [
                { name: "Original", suffix: "", submitted: row.submitted_on, received: row.received_on, duration: row.duration, code: row.code, link: row.link },
                { name: "Revision 1", suffix: "_1", submitted: row.submitted_on_1, received: row.received_on_1, duration: row.duration_1, code: row.code_1, link: row.link_1 },
                { name: "Revision 2", suffix: "_2", submitted: row.submitted_on_2, received: row.received_on_2, duration: row.duration_2, code: row.code_2, link: row.link_2 },
                { name: "Revision 3", suffix: "_3", submitted: row.submitted_on_3, received: row.received_on_3, duration: row.duration_3, code: row.code_3, link: row.link_3 }
            ]
        });
    });

    let isFullAccessRole = !window.currentUserRole || window.currentUserRole === 'admin' || window.currentUserRole === 'super_admin';
    if (!isFullAccessRole) {
        let myName = (window.currentUsername || '').trim().toLowerCase();
        let matchedKey = Object.keys(data).find(emp => emp.trim().toLowerCase() === myName);
        let filtered = {};
        if (matchedKey) filtered[matchedKey] = data[matchedKey];
        data = filtered;
    }

    renderSidebar();
    if (currentEmployee && data[currentEmployee]) {
        selected = data[currentEmployee];
        render();
    } else if (!isFullAccessRole) {
        let onlyKey = Object.keys(data)[0];
        if (onlyKey) selectEmployee(onlyKey);
    }
}

function renderSidebar() {
    let isAdmin = !window.currentUserRole || window.currentUserRole === 'admin' || window.currentUserRole === 'super_admin';
    let html = "";
    Object.keys(data).forEach(emp => {
        if (emp === CONTRACTOR_BUCKET_KEY) return;
        let activeClass = emp === currentEmployee ? "active" : "";
        let openCount = data[emp].filter(t => computeTaskStatus(t) === "OPEN").length;
        let badgeHtml = openCount > 0 ? `<span class="emp-open-badge">${openCount}</span>` : "";
        html += `<div class="employee ${activeClass}" onclick="selectEmployee('${escapeForJsAttr(emp)}')">
            <span>${escapeHtml(emp)}</span>${badgeHtml}
        </div>`;
    });
    if (!isAdmin && Object.keys(data).length === 0) {
        html = `<div style="padding:14px; color:var(--text-muted); font-size:var(--fs-sm);">
            ${T('noTasksForUser')}
        </div>`;
    }

    document.getElementById('sidebar').innerHTML = html;
}

function selectEmployee(emp) {
    currentEmployee = emp;
    selected = (emp === CONTRACTOR_BUCKET_KEY) ? contractorRequests : (data[emp] || []);
    document.getElementById('empName').textContent = (emp === CONTRACTOR_BUCKET_KEY) ? T('contractorChipLabel') : emp;
    renderSidebar();
    render();
}

function setFilter(f) {
    filter = f;
    document.querySelectorAll('.filter-group button').forEach(btn => btn.classList.remove('active-filter'));
    document.getElementById(`btn-${f}`).classList.add('active-filter');
    render();
}

function validLink(link) {
    if (!link) return false;
    let cleanLink = link.trim();
    return cleanLink.length > 3 && (cleanLink.startsWith("http") || cleanLink.includes(".com") || cleanLink.includes("drive.google"));
}

function getFileExtensionForReview(filename) {
    let parts = (filename || "").toString().trim().split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function getReviewEmbedSrc(fileName, fileLink) {
    let driveMatch = (fileLink || "").match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
        return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    let ext = getFileExtensionForReview(fileName);
    if (ext === 'pdf') {
        return fileLink;
    }
    return null;
}

async function openAttachmentReview(fileName, storedLink) {
    let freshLink = await resolveFileLinkForDisplay(storedLink);
    openReviewModal(fileName, freshLink);
}

function openReviewModal(fileName, fileLink) {
    document.getElementById('reviewModalTitle').textContent = `${T('reviewModalTitle')}: ${fileName || ''}`;

    let embedSrc = getReviewEmbedSrc(fileName, fileLink);
    let bodyEl = document.getElementById('reviewModalBody');

    if (embedSrc) {
        bodyEl.innerHTML = `<iframe src="${escapeHtml(embedSrc)}"></iframe>`;
    } else {
        bodyEl.innerHTML = `
            <div class="review-fallback">
                <div style="font-size:var(--fs-3xl); margin-bottom:10px;">📄</div>
                <div>${T('reviewNoPreview')}</div>
            </div>
        `;
    }

    document.getElementById('reviewModalFooter').innerHTML = `
        <a class="link-btn view-btn" href="${escapeHtml(fileLink)}" target="_blank" rel="noopener noreferrer">🔗 ${T('reviewOpenInNewTab')}</a>
        <button class="link-btn" style="background:var(--border); color:var(--text-main);" onclick="closeReviewModal()">${T('reviewClose')}</button>
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

function closeReviewModal() {
    document.getElementById('reviewOverlay').classList.remove('active');
    document.getElementById('reviewModalBody').innerHTML = '';
}

function computeTaskStatus(t) {
    if (t.type === 'contractor') return "OPEN";

    let activeRevisions = [];
    t.revisions.forEach(rev => {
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

function buildRevision(rev, taskKey, rawNo, taskTitle, employee, discipline, activity, rowId, revIndex) {
    let submitted = (rev.submitted || "").trim();
    let pendingKey = `${taskKey}||${rev.name.trim().toLowerCase()}`;
    let pendingRequest = pendingMap[pendingKey];

    if (!submitted && !pendingRequest) {
        return { html: "", delay: 0, hasData: false };
    }

    let code = (rev.code || "").trim().toUpperCase();
    let link = (rev.link || "").trim();
    let received = (rev.received || "").trim();
    let delay = Number(rev.duration) || 0;

    let codeClass = "code-open"; 
    let codeText = T('codeOpenPending');

    if (code !== "" || received !== "") {
        codeText = code || T('received2');
        if (code === "A" || code === "B") {
            codeClass = "code-success"; 
        } else if (code === "C" || code === "D") {
            codeClass = "code-danger"; 
        } else {
            codeClass = "code-pending"; 
        }
    }

    if (pendingRequest) {
        codeClass = "code-review";
        codeText = T('codeReview');
    }

    let viewButtonHtml = validLink(link) 
        ? `<button class="link-btn view-btn" onclick="openReviewModal('${escapeForJsAttr((taskTitle || rev.name || 'file') + ' — ' + rev.name)}', '${escapeForJsAttr(link)}')">🔗 ${T('viewFile')}</button>` 
        : `<button class="link-btn view-btn" style="opacity:0.5; cursor:not-allowed;" disabled>🔗 ${T('noFile')}</button>`;

    let uploadButtonHtml;
    let isRevisionDone = (code !== "" && received !== "") && !pendingRequest;
    if (pendingRequest) {
        uploadButtonHtml = `<button class="link-btn pending-btn" style="opacity:0.7; cursor:not-allowed;" disabled>⏳ ${T('pendingApproval')}</button>`;
    } else if (isRevisionDone) {
        uploadButtonHtml = "";
    } else {
        let uid = toDomId(taskKey) + '_' + revIndex;
        uploadButtonHtml = buildInlineRevUploadHtml(uid, taskKey, rev.name, rawNo || '-', taskTitle || '', employee || '', discipline || '', activity || '');
    }

    let submittedLine = submitted
        ? `${T('submitted')}: ${submitted} ${received ? " | " + T('received') + ": " + received : ""}`
        : (pendingRequest
            ? `${T('pendingUploadNote')} (${escapeHtml(pendingRequest.file_name || '')})` +
              (pendingRequest.code ? ` — ${T('requestedCodeLabel')}: <b>${escapeHtml(pendingRequest.code)}</b>` : '')
            : "");

    let isSuperAdmin = window.currentUserRole === 'super_admin';
    let rowIdLiteral = (typeof rowId === 'string') ? `'${escapeForJsAttr(rowId)}'` : rowId;
    let deleteRevBtnHtml = isSuperAdmin
        ? `<button class="link-btn danger-btn" title="${T('deleteRevisionTitle')}" onclick="deleteRevisionData(${rowIdLiteral}, '${escapeForJsAttr(taskKey || '')}', '${escapeForJsAttr(employee || '')}', ${revIndex}, '${escapeForJsAttr(rev.name || '')}')">🗑️</button>`
        : "";

    let html = `
    <div class="revision-box ${pendingRequest ? 'is-pending' : ''}">
        <div class="revision-header">
            <span>${escapeHtml(displayRevName(rev.name))}</span>
            <span class="code-tag ${codeClass}">${pendingRequest ? codeText : T('revCodePrefix') + ': ' + codeText}</span>
        </div>
        <div class="small">
            ${submittedLine}
        </div>
        ${delay > 0 ? `<div class="small" style="color:var(--danger); font-weight:600; margin-top:4px;">${T('delayDays')}: ${delay} ${T('days')}</div>` : ""}
        <div style="margin-top:8px; display:flex; align-items:center; gap:6px;">
            ${uploadButtonHtml}
            ${viewButtonHtml}
            ${deleteRevBtnHtml}
        </div>
    </div>
    `;

    return { html: html, delay: delay, hasData: true };
}

let inlineRevMeta = {};
let inlineRevCode = {};

function toDomId(str) {
    return (str || '').toString().replace(/[^a-zA-Z0-9_-]/g, '_');
}

function buildInlineRevUploadHtml(uid, taskKey, revName, rawNo, taskTitle, employee, discipline, activity) {
    inlineRevMeta[uid] = { taskKey, revName, rawNo, taskTitle, employee, discipline, activity };
    return `
    <div class="inline-rev-upload" data-uid="${uid}">
        <label class="inline-rev-file-label" for="rf-${uid}">
            <i class="fa-solid fa-paperclip"></i> ${T('revCodeChooseFile')}
        </label>
        <input type="file" id="rf-${uid}" class="inline-rev-file-input"
               accept=".pdf,.xls,.xlsx,.xlsm,.csv,.doc,.docx,.dwg,.dxf,.dwf,.zip"
               onchange="onInlineRevFileChange('${uid}', this)">
        <div class="inline-rev-filename" id="rfname-${uid}">
            <i class="fa-regular fa-circle"></i> ${T('revCodeNoFileYet')}
        </div>
        <div class="inline-rev-codes">
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="A" onclick="pickInlineRevCode('${uid}','A')">A</button>
                <div class="inline-rev-code-hint">${T('revCodeHintA')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="B" onclick="pickInlineRevCode('${uid}','B')">B</button>
                <div class="inline-rev-code-hint">${T('revCodeHintB')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="C" onclick="pickInlineRevCode('${uid}','C')">C</button>
                <div class="inline-rev-code-hint">${T('revCodeHintC')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="D" onclick="pickInlineRevCode('${uid}','D')">D</button>
                <div class="inline-rev-code-hint">${T('revCodeHintD')}</div>
            </div>
        </div>
        <button type="button" class="inline-rev-send" id="rs-${uid}" disabled onclick="submitInlineRevUpload('${uid}')">📨 ${T('revCodeSend')}</button>
        <div class="inline-rev-hint" id="rh-${uid}"></div>
    </div>
    `;
}

function onInlineRevFileChange(uid, input) {
    if (input.files.length > 0) {
        let validationError = validateFile(input.files[0]);
        if (validationError) {
            notify.error(validationError);
            input.value = '';
        }
    }

    let nameEl = document.getElementById(`rfname-${uid}`);
    if (nameEl) {
        if (input.files.length > 0) {
            nameEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${escapeHtml(input.files[0].name)}`;
            nameEl.classList.add('has-file');
        } else {
            nameEl.innerHTML = `<i class="fa-regular fa-circle"></i> ${T('revCodeNoFileYet')}`;
            nameEl.classList.remove('has-file');
        }
    }

    updateInlineRevSendState(uid);
}

function pickInlineRevCode(uid, code) {
    inlineRevCode[uid] = code;
    let card = document.querySelector(`.inline-rev-upload[data-uid="${uid}"]`);
    if (card) {
        card.querySelectorAll('.inline-rev-codes button').forEach(b => {
            b.classList.toggle('selected', b.getAttribute('data-code') === code);
        });
    }
    updateInlineRevSendState(uid);
}

function updateInlineRevSendState(uid) {
    let fileInput = document.getElementById(`rf-${uid}`);
    let hasFile = fileInput && fileInput.files.length > 0;
    let hasCode = !!inlineRevCode[uid];
    let sendBtn = document.getElementById(`rs-${uid}`);
    if (sendBtn) sendBtn.disabled = !(hasFile && hasCode);
    let hint = document.getElementById(`rh-${uid}`);
    if (hint) hint.textContent = '';

    if (hasFile || hasCode) markRevSelectionActive(uid);
    else clearRevSelectionActive(uid);
}

async function submitInlineRevUpload(uid) {
    let meta = inlineRevMeta[uid];
    if (!meta) return;

    let fileInput = document.getElementById(`rf-${uid}`);
    let file = fileInput && fileInput.files[0];
    let code = inlineRevCode[uid];
    let hint = document.getElementById(`rh-${uid}`);

    if (!file && !code) { if (hint) hint.textContent = T('revCodeMissingBoth'); return; }
    if (!file) { if (hint) hint.textContent = T('revCodeMissingFile'); return; }
    if (!code) { if (hint) hint.textContent = T('revCodeMissingCode'); return; }
    if (isUploadInProgress) return;

    clearRevSelectionActive(uid);

    currentUploadTaskKey = meta.taskKey;
    currentUploadRevName = meta.revName;
    currentUploadRawNo = meta.rawNo;
    currentUploadTaskTitle = meta.taskTitle;
    currentUploadEmployee = meta.employee;
    currentUploadDiscipline = meta.discipline;
    currentUploadActivity = meta.activity;

    openUploadModal(
        T('uploadingFile'),
        `${T('uploadWaitDontClose')}: ${file.name}`
    );

    let columnTarget = "link";
    let revClean = meta.revName.trim().toLowerCase();
    if (revClean === "revision 1") columnTarget = "link_1";
    else if (revClean === "revision 2") columnTarget = "link_2";
    else if (revClean === "revision 3") columnTarget = "link_3";

    try {
        let uploadedUrl = await uploadFileToDrive(file);

        const { data: insertedRows, error: insertError } = await supabaseClient
            .from('upload_requests')
            .insert({
                task_key: meta.taskKey,
                raw_no: meta.rawNo,
                task_title: meta.taskTitle,
                employee: meta.employee,
                discipline: meta.discipline,
                activity: meta.activity,
                revision_name: meta.revName,
                column_target: columnTarget,
                file_name: file.name,
                file_link: uploadedUrl,
                code: code,
                status: 'pending'
            })
            .select();

        if (insertError) {
            console.error("Failed to create approval request:", insertError);
            finishUploadModal(false, T('uploadFailedTitle'), insertError.message || T('uploadSaveApprovalFail'));
            loadPendingRequests();
            return;
        }

        let newReq = (insertedRows && insertedRows[0]) ? insertedRows[0] : {
            task_key: meta.taskKey,
            revision_name: meta.revName,
            discipline: meta.discipline,
            activity: meta.activity,
            file_name: file.name,
            file_link: uploadedUrl,
            code: code,
            status: 'pending'
        };

        let key = `${newReq.task_key}||${newReq.revision_name.trim().toLowerCase()}`;
        pendingMap[key] = newReq;

        render();
        updatePendingBadge(Object.keys(pendingMap).length);

        finishUploadModal(
            true,
            T('uploadSentTitle'),
            T('uploadFileCodeSentMsg')
        );
    } catch (err) {
        console.error("Upload failed for file:", file.name, err);
        finishUploadModal(false, T('uploadFailedTitle'), err && err.message ? err.message : T('uploadUnexpectedFile'));
    }

    loadPendingRequests();
}

const REV_COLUMN_SUFFIXES = ['', '_1', '_2', '_3'];

function runWithSuperAdminGuard(action) {
    if (window.currentUserRole !== 'super_admin') return;
    if (typeof window.guardUpload === 'function') {
        try {
            window.guardUpload(action);
        } catch (e) {
            console.error('guardUpload failed:', e);
        }
    } else {
        action();
    }
}

function deleteTaskCompletely(rowId, taskKey, employeeKey) {
    if (window.currentUserRole !== 'super_admin') return;
    notify.confirm(T('confirmDeleteTask')).then(ok => {
        if (!ok) return;
        runWithSuperAdminGuard(async () => {
            try {
                const { error } = await supabaseClient.from('submittals').delete().eq('id', rowId);
                if (error) throw error;

                if (data[employeeKey]) {
                    data[employeeKey] = data[employeeKey].filter(t => t.taskKey !== taskKey);
                    if (data[employeeKey].length === 0) delete data[employeeKey];
                }
                if (currentEmployee === employeeKey) {
                    selected = data[employeeKey] || [];
                }
                renderSidebar();
                render();
            } catch (e) {
                console.error('deleteTaskCompletely failed:', e);
                notify.error(T('deleteTaskErr'));
            }
        });
    });
}

function deleteRevisionData(rowId, taskKey, employeeKey, revIndex, revName) {
    if (window.currentUserRole !== 'super_admin') return;
    notify.confirm(T('confirmDeleteRevision')).then(ok => {
        if (!ok) return;

        let suffix = REV_COLUMN_SUFFIXES[revIndex] || '';
        let payload = {};
        payload['submitted_on' + suffix] = null;
        payload['received_on' + suffix] = null;
        payload['duration' + suffix] = null;
        payload['code' + suffix] = null;
        payload['link' + suffix] = null;

        runWithSuperAdminGuard(async () => {
            try {
                const { error } = await supabaseClient.from('submittals').update(payload).eq('id', rowId);
                if (error) throw error;

                let taskList = data[employeeKey];
                let task = taskList && taskList.find(t => t.taskKey === taskKey);
                if (task && task.revisions[revIndex]) {
                    task.revisions[revIndex].submitted = "";
                    task.revisions[revIndex].received = "";
                    task.revisions[revIndex].duration = "";
                    task.revisions[revIndex].code = "";
                    task.revisions[revIndex].link = "";
                }
                render();
            } catch (e) {
                console.error('deleteRevisionData failed:', e);
                notify.error(T('deleteRevisionErr'));
            }
        });
    });
}

function updateStats() {
    let total = selected.length;
    let openCount = 0, closedCount = 0, delayCount = 0;

    selected.forEach(t => {
        let status = computeTaskStatus(t);
        if (status === "OPEN") openCount++;
        else if (status === "CLOSED") closedCount++;
        else if (status === "DELAY") delayCount++;
    });

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statOpen').textContent = openCount;
    document.getElementById('statClosed').textContent = closedCount;
    document.getElementById('statDelay').textContent = delayCount;
}

function getTaskOpenTime(t) {
    let earliest = null;
    (t.revisions || []).forEach(rev => {
        let raw = (rev.submitted || "").trim();
        if (!raw) return;
        let time = new Date(raw).getTime();
        if (isNaN(time)) return;
        if (earliest === null || time < earliest) earliest = time;
    });
    return earliest;
}

function render() {
    let html = "";
    let keyword = document.getElementById('search').value.toLowerCase();
    let tasksContainer = document.getElementById('tasks');

    updateStats();

    let orderedTasks = [...selected].sort((a, b) => {
        let timeA = getTaskOpenTime(a);
        let timeB = getTaskOpenTime(b);
        if (timeA === null && timeB === null) return 0;
        if (timeA === null) return 1;
        if (timeB === null) return -1;
        return timeB - timeA;
    });

    let cardIndex = 0;

    orderedTasks.forEach(t => {
        if (t.type === 'contractor') {
            let searchText = ((t.title || "") + " " + (t.submittal_no || "") + " " + (t.discipline || "") + " " + (t.activity || "") + " " + (t.contractor_username || "")).toLowerCase();
            if (keyword && !searchText.includes(keyword)) return;
            let animDelay = Math.min(cardIndex, 12) * 0.05;
            cardIndex++;
            html += buildContractorCard(t, animDelay);
            return;
        }

        let revHTML = "";
        let activeRevisions = [];

        t.revisions.forEach((rev, revIdx) => {
            let result = buildRevision(rev, t.taskKey, t.no, t.title, t.employee, t.discipline, t.activity, t.rowId, revIdx);
            if (result.hasData) {
                revHTML += result.html;
                activeRevisions.push({
                    code: (rev.code || "").trim(),
                    received: (rev.received || "").trim(),
                    delay: Number(rev.duration) || 0
                });
            }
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

        if (filter == "closed" && status != "CLOSED") return;
        if (filter == "open" && status != "OPEN") return;
        if (filter == "delay" && status != "DELAY") return;

        let text = ((t.no || "") + " " + (t.title || "") + " " + (t.discipline || "") + " " + (t.activity || "")).toLowerCase();
        if (keyword && !text.includes(keyword)) return;

        let statusLabel = status === "OPEN" ? T('statusOpen') : status === "CLOSED" ? T('statusClosed') : T('statusDelay');

        let isSuperAdmin = window.currentUserRole === 'super_admin';
        let rowIdLiteral = (typeof t.rowId === 'string') ? `'${escapeForJsAttr(t.rowId)}'` : t.rowId;
        let deleteTaskBtnHtml = isSuperAdmin
            ? `<button class="task-delete-btn" onclick="deleteTaskCompletely(${rowIdLiteral}, '${escapeForJsAttr(t.taskKey || '')}', '${escapeForJsAttr(t.employee || '')}')">🗑️ ${T('deleteTaskBtn')}</button>`
            : "";

        let animDelay = Math.min(cardIndex, 12) * 0.05;
        cardIndex++;

        html += `
        <div class="task" style="animation-delay:${animDelay}s;">
            <div class="task-header-row">
                <div class="task-activity">${escapeHtml(t.activity)}</div>
                ${deleteTaskBtnHtml}
            </div>
            <div class="title">${escapeHtml(t.title)}</div>
            <div class="meta-tags">
                <span class="tag">${T('no')}: ${escapeHtml(t.no || "-")}</span>
                <span class="tag">${T('discipline')}: ${escapeHtml(t.discipline || "-")}</span>
                <span class="tag">${T('rev')}: ${escapeHtml(t.rev || "-")}</span>
            </div>
            ${revHTML}
            ${buildAttachmentsSection(t, status)}
            <div class="status-container">
                <b>${T('status')}:</b>
                <span class="status-badge ${status.toLowerCase()}">${statusLabel}</span>
            </div>
        </div>
        `;
    });

    tasksContainer.innerHTML = html || `<div class="empty-state"><i class="fa-solid fa-inbox" aria-hidden="true"></i> ${T('noSubmittals')}</div>`;
}

function myTaskBucketKey() {
    let myName = (window.currentUsername || '').trim().toLowerCase();
    if (!myName) return null;
    let matchedKey = Object.keys(data).find(emp => emp !== CONTRACTOR_BUCKET_KEY && emp.trim().toLowerCase() === myName);
    return matchedKey || window.currentUsername;
}

async function loadContractorRequests() {
    try {
        let session = window.__guardSession || (await supabaseClient.auth.getSession()).data.session;
        if (!session || !session.user) { contractorRequests = []; renderSidebar(); return; }

        // الأدمن يشوف ريكوستات كل المهندسين (كل واحد تحت اسمه)، والمهندس يشوف بتاعته بس
        const adminView = isAdminRole();
        let reqQuery = supabaseClient
            .from('contractor_requests')
            .select('*')
            .eq('status', 'pending_engineer')
            .is('deleted_at', null)
            .order('requested_at', { ascending: true });
        if (!adminView) reqQuery = reqQuery.eq('engineer_id', session.user.id);
        const { data: rows, error } = await reqQuery;
        if (error) throw error;

        contractorRequests = (rows || []).map(r => Object.assign({ type: 'contractor', attachments: [] }, r));

        // مرفقات المقاول الإضافية (بتتحمل بزرار "تحميل المرفقات" في كارت المهندس)
        if (contractorRequests.length) {
            const { data: atts, error: attErr } = await supabaseClient
                .from('contractor_request_attachments')
                .select('id, request_id, file_name, file_path, file_size')
                .in('request_id', contractorRequests.map(r => r.id))
                .order('created_at', { ascending: true });
            if (attErr) {
                console.warn('Could not load contractor attachments:', attErr);
            } else {
                contractorRequests.forEach(r => {
                    r.attachments = (atts || []).filter(a => String(a.request_id) === String(r.id));
                });
            }
        }

        if (adminView) {
            // اسم كل مهندس من جدول profiles
            let nameById = {};
            const engIds = [...new Set(contractorRequests.map(r => r.engineer_id).filter(Boolean))];
            if (engIds.length) {
                const { data: profs, error: profErr } = await supabaseClient
                    .from('profiles')
                    .select('id, username')
                    .in('id', engIds);
                if (profErr) console.warn('Could not load engineer names:', profErr);
                (profs || []).forEach(p => { nameById[p.id] = (p.username || '').trim(); });
            }
            // شيل أي ريكوستات مقاول قديمة من كل المهندسين قبل ما نضيفها من جديد
            Object.keys(data).forEach(k => { data[k] = (data[k] || []).filter(t => t.type !== 'contractor'); });
            contractorRequests.forEach(r => {
                const name = nameById[r.engineer_id];
                if (!name) { console.warn('Contractor request without engineer name:', r.id); return; }
                const key = Object.keys(data).find(e => e !== CONTRACTOR_BUCKET_KEY && e.trim().toLowerCase() === name.toLowerCase()) || name;
                if (!data[key]) data[key] = [];
                data[key].push(r);
            });
            if (currentEmployee && data[currentEmployee]) selected = data[currentEmployee];
        } else {
            let key = myTaskBucketKey();
            if (key) {
                let myOtherTasks = (data[key] || []).filter(t => t.type !== 'contractor');
                data[key] = myOtherTasks.concat(contractorRequests);
                if (currentEmployee === key) selected = data[key];
                else if (!currentEmployee) selectEmployee(key);
            }
        }

        if (Routes.keyFor(location.href) === 'engineer-review' && !engineerRouteShown) {
            engineerRouteShown = true;
            selectEmployee(CONTRACTOR_BUCKET_KEY);
        }
        renderIfNoActiveSelections();
        renderSidebar();
    } catch (err) {
        console.error("Error loading contractor requests:", err);
    }
}

function pickContractorCode(id, code) {
    selectedContractorCode[id] = code;
    render();
}

function toggleContractorCard(id, event) {
    if (event) event.stopPropagation();
    expandedContractorCards[id] = !expandedContractorCards[id];
    render();
}

function getFileExtensionRev(filename) {
    let parts = (filename || "").toString().trim().split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

async function resolveFileLinkForDisplay(fileLink) {
    if (!fileLink || fileLink.indexOf('drive.google.com') !== -1) return fileLink;
    // 5-minute expiry: link is regenerated fresh every time a file is opened,
    // so this only limits how long a copied/shared link stays valid.
    return await window.getAttachmentSignedUrl(fileLink, ATTACHMENTS_BUCKET, 300);
}

async function openContractorReviewFile(id) {
    let req = contractorRequests.find(r => r.id === id);
    if (!req) return;

    document.getElementById('reviewModalTitle').textContent = `${T('contractorReviewFile')}: ${req.file_name || ''}`;

    let displayLink = await resolveFileLinkForDisplay(req.file_link);
    let ext = getFileExtensionRev(req.file_name);
    let bodyEl = document.getElementById('reviewModalBody');

    if (ext === 'pdf') {
        bodyEl.innerHTML = `<iframe src="${escapeHtml(displayLink)}"></iframe>`;
    } else {
        bodyEl.innerHTML = `
            <div class="review-fallback">
                <div style="font-size:var(--fs-3xl); margin-bottom:10px;">📄</div>
                <div>${T('reviewNoPreview')}</div>
            </div>
        `;
    }

    document.getElementById('reviewModalFooter').innerHTML = `
        <a class="link-btn view-btn" href="${escapeHtml(displayLink)}" target="_blank" rel="noopener noreferrer">🔗 ${T('reviewOpenInNewTab')}</a>
        <button class="link-btn" style="background:var(--border); color:var(--text-main);" onclick="closeReviewModal()">${T('reviewClose')}</button>
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

// The browser never receives the Drive URL. The Edge Function first verifies
// this signed-in viewer can access the request, then creates a 20-minute token.
function saveBlobAs(blob, fileName) {
    let objUrl = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = objUrl;
    a.download = fileName || 'file';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(objUrl); a.remove(); }, 1500);
}

// تنزيل مباشر: الملف بينزل على طول من غير ما يفتح تاب جديد
async function openContractorDownload(id) {
    const req = contractorRequests.find(r => String(r.id) === String(id));
    if (!req || !(req.drive_file_url || req.file_link)) {
        notify.error(T('contractorDownloadUnavailable'));
        return;
    }

    // 1) الملف متخزن في التخزين المؤقت (مسار مش رابط): نجيب رابط موقّع وننزّله كملف مباشرة
    let storedPath = req.file_link;
    if (storedPath && !/^https?:/i.test(storedPath) && !req.drive_file_url) {
        try {
            let signed = await resolveFileLinkForDisplay(storedPath);
            let resp = await fetch(signed);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            saveBlobAs(await resp.blob(), req.file_name);
            return;
        } catch (err) {
            console.warn('Direct blob download failed, falling back to download link:', err);
        }
    }

    // 2) الملف على درايف: رابط التنزيل المؤقت بيرجّع الملف كـ attachment فينزل مباشرة
    const session = window.__guardSession || (await supabaseClient.auth.getSession()).data.session;
    if (!session?.access_token) {
        notify.error(T('contractorDownloadExpired'));
        return;
    }
    const response = await fetch(`${SUPABASE_URL}/functions/v1/contractor-download`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': SUPABASE_KEY
        },
        body: JSON.stringify({ request_id: id })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.url) {
        notify.error(() => T(result.code ? window.portalErrorKey(result) : 'contractorDownloadExpired'));
        return;
    }
    let a = document.createElement('a');
    a.href = result.url;
    a.download = req.file_name || 'file';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1500);
}

// زرار المهندس: بينزّل كل المرفقات الإضافية اللي المقاول بعتها مع الطلب (حد أقصى 2)
function buildContractorAttachmentsBtn(r) {
    let list = r.attachments || [];
    if (!list.length) {
        return `<button type="button" class="link-btn" disabled style="opacity:.55; cursor:not-allowed;">
            <i class="fa-solid fa-paperclip"></i> ${T('contractorNoAttachments')}
        </button>`;
    }
    let names = list.map(a => a.file_name).join(' | ');
    return `<button type="button" class="link-btn view-btn" style="background:var(--purple);" title="${escapeHtml(names)}" onclick="downloadContractorAttachments(${r.id}, this)">
        <i class="fa-solid fa-paperclip"></i> ${T('contractorDownloadAttachments')} (${list.length})
    </button>`;
}

async function downloadContractorAttachments(id, btn) {
    const req = contractorRequests.find(r => String(r.id) === String(id));
    const list = (req && req.attachments) || [];
    if (!list.length) { notify.error(T('contractorNoAttachments')); return; }
    if (btn) btn.disabled = true;
    let failed = 0;
    for (const att of list) {
        try {
            const { data: signed, error } = await supabaseClient.storage
                .from(REQUEST_ATTACHMENTS_BUCKET)
                .createSignedUrl(att.file_path, 300, { download: att.file_name });
            if (error || !signed || !signed.signedUrl) throw (error || new Error('no url'));
            const resp = await fetch(signed.signedUrl);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            saveBlobAs(await resp.blob(), att.file_name);
            await new Promise(res => setTimeout(res, 400)); // فاصل بسيط عشان المتصفح ما يمنعش التحميل المتتابع
        } catch (err) {
            console.error('Attachment download failed:', att.file_name, err);
            failed++;
        }
    }
    if (btn) btn.disabled = false;
    if (failed) notify.error(T('contractorAttachmentsErr'));
}

function openLock(msg) {
    document.getElementById('lockMsg').textContent = msg;
    document.getElementById('lockOverlay').classList.add('active');
}
function closeLock() {
    document.getElementById('lockOverlay').classList.remove('active');
}

function extractStoragePath(publicUrl) {
    let marker = `/storage/v1/object/public/${ATTACHMENTS_BUCKET}/`;
    let idx = (publicUrl || "").indexOf(marker);
    if (idx === -1) return publicUrl;
    return decodeURIComponent(publicUrl.substring(idx + marker.length));
}

function dataUrlToUint8Array(dataUrl) {
    let base64 = dataUrl.split(',')[1];
    let binary = atob(base64);
    let bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function isAdminRole() {
    let role = (window.currentUserRole || '').toString().trim().toLowerCase();
    return role === 'admin' || role === 'administrator' || role === 'super_admin';
}

// حذف ريكوست المقاول نهائيًا (للأدمن بس) مع ملفاته
async function deleteContractorRequest(id) {
    if (!isAdminRole()) return;
    let req = contractorRequests.find(r => String(r.id) === String(id));
    if (!req) return;
    if (!(await notify.confirm(T('confirmDeleteTask')))) return;

    openLock(T('contractorWorking'));
    try {
        // الحذف بقى "soft delete" على الخادم (الصف والتاريخ بيفضلوا محفوظين)، فمش بنمسح الملفات من التخزين/درايف
        const { error } = await supabaseClient.rpc('admin_delete_contractor_request', { p_request_id: id });
        if (error) throw error;

        contractorRequests = contractorRequests.filter(r => String(r.id) !== String(id));
        let key = myTaskBucketKey();
        if (key && data[key]) {
            data[key] = data[key].filter(t => !(t.type === 'contractor' && String(t.id) === String(id)));
            if (currentEmployee === key) selected = data[key];
        }
        delete inlineRevCode['creq_' + id];
        clearRevSelectionActive('creq_' + id);
        renderSidebar();
        render();
    } catch (err) {
        console.error('deleteContractorRequest failed:', err);
        notify.error(err.message || T('deleteTaskErr'));
    } finally {
        closeLock();
    }
}

function buildContractorUploadHtml(id) {
    let uid = 'creq_' + id;
    return `
    <div class="inline-rev-upload" data-uid="${uid}">
        <label class="inline-rev-file-label" for="rf-${uid}">
            <i class="fa-solid fa-paperclip"></i> ${T('revCodeChooseFile')}
        </label>
        <input type="file" id="rf-${uid}" class="inline-rev-file-input"
               accept=".pdf,.xls,.xlsx,.xlsm,.csv,.doc,.docx,.dwg,.dxf,.dwf,.zip"
               onchange="onInlineRevFileChange('${uid}', this)">
        <div class="inline-rev-filename" id="rfname-${uid}">
            <i class="fa-regular fa-circle"></i> ${T('revCodeNoFileYet')}
        </div>
        <div class="inline-rev-codes">
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="A" onclick="pickInlineRevCode('${uid}','A')">A</button>
                <div class="inline-rev-code-hint">${T('revCodeHintA')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="B" onclick="pickInlineRevCode('${uid}','B')">B</button>
                <div class="inline-rev-code-hint">${T('revCodeHintB')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="C" onclick="pickInlineRevCode('${uid}','C')">C</button>
                <div class="inline-rev-code-hint">${T('revCodeHintC')}</div>
            </div>
            <div class="inline-rev-code-wrap">
                <button type="button" data-code="D" onclick="pickInlineRevCode('${uid}','D')">D</button>
                <div class="inline-rev-code-hint">${T('revCodeHintD')}</div>
            </div>
        </div>
        <button type="button" class="inline-rev-send" id="rs-${uid}" disabled onclick="submitContractorInlineUpload(${id})">📨 ${T('revCodeSend')}</button>
        <div class="inline-rev-hint" id="rh-${uid}"></div>
    </div>`;
}

// ريكوست المقاول المفتوح بيظهر فيه كارت "مرفقات التاسك" زي أي تاسك مفتوح.
// المفتاح = رقم الـ Submittal (نفس مفتاح التاسك اللي هيتعمل بعد الموافقة النهائية)،
// فالمرفقات بتتربط بيه تلقائيًا.
function contractorTaskAttachmentsHtml(r) {
    if (!r || !r.submittal_no) return '';
    const pseudo = {
        taskKey: generateTaskKey({ no: r.submittal_no, title: r.title, discipline: r.discipline, activity: r.activity }),
        no: r.submittal_no,
        title: r.title || '',
        employee: (typeof currentEmployee !== 'undefined' && currentEmployee) ? currentEmployee : '',
        discipline: r.discipline || '',
        activity: r.activity || ''
    };
    return buildAttachmentsSection(pseudo, 'OPEN');
}

function buildContractorCard(r, animDelay) {
    let currentLang = (typeof window.getCurrentLang === 'function') ? window.getCurrentLang() : 'ar';
    let submittedAtStr = r.requested_at ? new Date(r.requested_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US') : '-';

    let notesHtml = r.notes
        ? `<div class="contractor-notes-box"><b>${T('contractorNotesLabel')}:</b> ${escapeHtml(r.notes)}</div>`
        : "";
    let adminNoteHtml = r.admin_final_note
        ? `<div class="contractor-notes-box admin-note"><b>${T('contractorAdminNote')}:</b> ${escapeHtml(r.admin_final_note)}</div>`
        : "";

    let revLabel = r.revision_number ? T('revRevisionN').replace('{n}', r.revision_number) : T('revOriginal');

    let deleteBtnHtml = isAdminRole()
        ? `<button class="task-delete-btn" onclick="deleteContractorRequest(${r.id})">🗑️ ${T('deleteTaskBtn')}</button>`
        : '';

    return `
    <div class="task contractor-task" style="animation-delay:${animDelay}s;" id="contractor-task-${r.id}">
        <div class="task-header-row">
            <div class="task-activity">${T('contractorChipLabel')}</div>
            ${deleteBtnHtml}
        </div>
        <div class="title">${escapeHtml(r.title || '')}${r.submittal_no ? ' - ' + escapeHtml(r.submittal_no) : ''}</div>
        <div class="meta-tags">
            <span class="tag">${T('no')}: ${escapeHtml(r.submittal_no || '-')}</span>
            <span class="tag">${T('discipline')}: ${escapeHtml(r.discipline || '-')}</span>
            <span class="tag">${T('contractorContractor')}: ${escapeHtml(r.contractor_username || '-')}</span>
        </div>
        ${notesHtml}
        ${adminNoteHtml}
        <div class="revision-box">
            <div class="revision-header">
                <span>${escapeHtml(revLabel)}</span>
                <span class="code-tag code-open">${T('codeOpenPending')}</span>
            </div>
            <div class="small">${T('contractorSubmittedAt')}: ${escapeHtml(submittedAtStr)}</div>
            <div style="margin-top:8px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                ${buildContractorUploadHtml(r.id)}
                <button type="button" class="link-btn view-btn" title="${escapeHtml(r.file_name || '')}" onclick="openContractorDownload(${r.id})">
                    <i class="fa-solid fa-download"></i> ${T('contractorDownloadFile')}
                </button>
                ${buildContractorAttachmentsBtn(r)}
            </div>
        </div>
        ${contractorTaskAttachmentsHtml(r)}
        <div class="status-container">
            <b>${T('status')}:</b>
            <span class="status-badge open">${T('statusOpen')}</span>
        </div>
    </div>
    `;
}

// المهندس يرفع الملف الجديد + الكود => الطلب يروح للأدمن، وملف الريكوست القديم بيتمسح
async function submitContractorInlineUpload(id) {
    let uid = 'creq_' + id;
    let req = contractorRequests.find(r => String(r.id) === String(id));
    if (!req) return;

    let input = document.getElementById(`rf-${uid}`);
    let file = input && input.files && input.files[0];
    let code = inlineRevCode[uid];
    if (!file) { notify.error(T('revCodeNoFileYet')); return; }
    if (!code) { notify.error(T('contractorErrNoCode')); return; }

    let validationError = validateFile(file);
    if (validationError) { notify.error(validationError); return; }

    openLock(T('contractorWorking'));
    try {
        let safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        let path = `contractor-requests/${Date.now()}_final_${safeName}`;
        const { error: uploadError } = await supabaseClient.storage
            .from(ATTACHMENTS_BUCKET)
            .upload(path, file, { upsert: false, contentType: file.type || undefined });
        if (uploadError) throw uploadError;

        await finishSubmitForFinalApproval(id, code, path, { fileName: file.name, oldReq: req });

        delete inlineRevCode[uid];
        clearRevSelectionActive(uid);
        render();
        notify.success(T('sentToAdminFinal'));
    } catch (err) {
        console.error('submitContractorInlineUpload error:', err);
        notify.error(err.message || T('contractorErrSubmit'));
    } finally {
        closeLock();
    }
}

// بعد ما الملف الجديد يتحفظ: امسح ملف الريكوست القديم (من التخزين ومن درايف)
async function removeOldContractorFile(oldReq, newPath) {
    try {
        let oldLink = oldReq && oldReq.file_link;
        if (oldLink && oldLink !== newPath && !/^https?:/i.test(oldLink)) {
            await supabaseClient.storage.from(ATTACHMENTS_BUCKET).remove([oldLink]);
        }
    } catch (e) { console.warn('Could not remove old storage file:', e); }
    try {
        let oldDrive = oldReq && oldReq.drive_file_url;
        if (oldDrive) {
            await fetch(GOOGLE_SCRIPT_UPLOAD_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: JSON.stringify({ action: 'delete', fileUrl: oldDrive })
            });
        }
    } catch (e) { console.warn('Could not remove old Drive file:', e); }
}

async function finishSubmitForFinalApproval(id, code, finalFileLink, opts) {
    opts = opts || {};
    let commentEl = document.getElementById(`contractor-comment-${id}`);
    let comment = (commentEl && commentEl.value ? commentEl.value : '').trim();
    let sentAt = new Date().toISOString();

    // مراجعة المهندس بتتسجل عبر دالة الخادم (بتتأكد إن الريكوست متعيّن له وإن الملف موجود ونوعه مسموح)
    const { error: updateError } = await supabaseClient.rpc('submit_contractor_engineer_review', {
        p_request_id: id,
        p_code: code,
        p_comment: comment || null,
        p_final_file_link: finalFileLink,
        p_file_name: (opts.fileName || null)
    });
    if (updateError) throw updateError;

    if (opts.oldReq) await removeOldContractorFile(opts.oldReq, finalFileLink);

    contractorRequests = contractorRequests.filter(r => r.id !== id);
    let key = myTaskBucketKey();
    if (key && data[key]) {
        data[key] = data[key].filter(t => !(t.type === 'contractor' && t.id === id));
        if (currentEmployee === key) selected = data[key];
    }
    delete selectedContractorCode[id];
    delete expandedContractorCards[id];
    renderSidebar();
    render();
}

let authGuardReadyFired = false;

document.addEventListener('authguard:ready', function () {
    authGuardReadyFired = true;
    loadContractorRequests();
});
