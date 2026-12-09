const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const supabaseClient = window.__guardClient;
// currentLang was referenced by this page but never defined; derive it from lang.js
Object.defineProperty(window, 'currentLang', { get: function () { return (window.getCurrentLang ? window.getCurrentLang() : (localStorage.getItem('portalLang') || 'ar')); } });
const ATTACHMENTS_BUCKET = "task-attachments";
const REQUEST_ATTACHMENTS_BUCKET = "contractor-request-attachments";

const ALLOWED_UPLOAD_EXTENSIONS = ["pdf", "xls", "xlsx", "xlsm", "csv", "doc", "docx", "dwg", "dxf", "dwf"];

const dictionary = {
    ar: {
        pageTitle: "رفع ريكوست جديد",
        formTitle: "بيانات الريكوست الجديد",
        formSub: "املأ البيانات، اختار القسم والمهندس المختص، وارفع الملف - هيتراجع من الأدمن الأول قبل ما يوصل للمهندس.",
        lblNo: "رقم الريكوست (Submittal No.)",
        lblTitle: "العنوان",
        lblDiscipline: "القسم",
        lblEngineer: "المهندس المختص",
        lblActivity: "النشاط (Activity)",
        lblCompany: "اسم الشركة",
        welcomeMsg: "أهلاً بيك، {company} 👋",
        errNoCompanyOnAccount: "حسابك لسه ملوش اسم شركة مسجل - كلم الأدمن يضيفه من صفحة الصلاحيات الأول عشان تقدر تبعت ريكوستات.",
        lblNotes: "ملاحظات / وصف الريكوست",
        lblRevision: "الريفيجن (Revision) *",
        revOriginal: "Original (أول تقديم)",
        hintRevAuto: "تم اختيار الريفيجن تلقائيًا حسب سجل الرقم ده.",
        errRevisionMismatch: "الرقم ده متقدم قبل كده - لازم تختار Revision {n}.",
        lblFile: "الملف",
        extraFilesHint: "يمكن إرفاق ملفين كحد أقصى بأي امتداد. المرفقات للتنزيل فقط ولا يتم فتحها أو تشغيلها داخل البوابة.",
        requestAttachments: "مرفقات الطلب",
        noRequestAttachments: "لا توجد مرفقات إضافية.",
        addRequestAttachments: "إضافة مرفقات",
        uploadRequestAttachments: "رفع المرفقات",
        requestAttachmentUploadSuccess: "تم رفع المرفقات وربطها بالطلب.",
        requestAttachmentUploadError: "تعذر رفع المرفقات. تحقق من الصلاحيات ثم حاول مرة أخرى.",
        requestAttachmentMigrationRequired: "ميزة مرفقات الطلب تحتاج تطبيق ترحيل contractor_request_attachments.sql على Supabase.",
        requestAttachmentDownloadError: "تعذر إنشاء رابط آمن لتنزيل المرفق.",
        dropHint: "اضغط لاختيار الملف (PDF / Word / Excel / CAD)",
        lblExtraFiles: "مرفقات إضافية (اختياري - حد أقصى 2)",
        extraDropHint: "اضغط لإضافة مرفقات بأي نوع ملف (حد أقصى ملفين)",
        errMaxAttachments: "الحد الأقصى للمرفقات الإضافية ملفين فقط لكل ريكوست.",
        extraUploadPartial: "تم إرسال الريكوست، لكن تعذر رفع بعض المرفقات. تقدر تضيفها من زر \"إضافة مرفقات\" تحت الريكوست.",
        removeFile: "إزالة",
        loadingOption: "جاري التحميل...",
        chooseOption: "اختار...",
        btnSubmit: "إرسال الريكوست",
        myReqTitle: "ريكوستاتي المرسلة",
        myReqSub: "متابعة حالة كل الريكوستات اللي رفعتها.",
        loading: "جاري التحميل...",
        uploading: "جاري رفع الريكوست...",
        uploadRetrying: "تعذّر الاتصال مؤقتًا - جاري إعادة المحاولة...",
        uploadWaiting: "لا يوجد اتصال بالإنترنت - سيستكمل الرفع تلقائيًا عند عودته...",
        uploadCancel: "إلغاء الرفع",
        uploadCancelled: "تم إلغاء الرفع ولم يتم إرسال الريكوست.",
        checkingDuplicate: "جاري التحقق من رقم الريكوست...",
        errDuplicateActive: "رقم الريكوست ده لسه قيد المراجعة (متبعتوش تاني لحد ما يتحسم).",
        errDuplicateApproved: "رقم الريكوست ده معتمد بالفعل - مينفعش يتبعت تاني بنفس الرقم.",
        errNoRevisionSlots: "رقم الريكوست ده وصل لأقصى عدد مراجعات مسموح (4). كلم الأدمن.",
        hintIsRevision: "الرقم ده اترفض قبل كده - هيتسجل كمراجعة جديدة (Revision) لو بعتّه.",
        hintNewNo: "رقم جديد ✓",
        noRequests: "مفيش ريكوستات اتبعتت لسه.",
        errFile: "من فضلك اختار ملف.",
        errBadExt: "مسموح برفع ملفات PDF / Excel / Word / CAD بس.",
        errNoDiscipline: "من فضلك اختار القسم.",
        errNoEngineer: "من فضلك اختار المهندس المختص.",
        errNoTitle: "من فضلك اكتب العنوان.",
        errNoSubmittalNo: "من فضلك اكتب رقم الريكوست (Submittal No.).",
        errNoActivity: "من فضلك اكتب النشاط (Activity).",
        errNoNotes: "من فضلك اكتب ملاحظات / وصف الريكوست.",
        errUpload: "حصل خطأ أثناء رفع الملف، حاول تاني.",
        errSave: "حصل خطأ أثناء حفظ الريكوست، حاول تاني.",
        successMsg: "تم إرسال الريكوست بنجاح، هيتراجع من الأدمن.",
        statusPendingAdmin: "بانتظار مراجعة الأدمن",
        statusPendingEngineer: "بانتظار مراجعة المهندس",
        statusPendingFinalAdmin: "بانتظار الموافقة النهائية من الأدمن",
        statusCompleted: "تم الاعتماد",
        statusRejectedAdmin: "مرفوض من الأدمن",
        statusRejectedEngineer: "مرفوض من المهندس",
        trackingStage: "المرحلة الحالية",
        trackingOwner: "الطلب عند",
        trackingUpdated: "آخر تحديث",
        trackingAdminInitial: "مراجعة الأدمن الأولية",
        trackingEngineer: "مراجعة المهندس",
        trackingAdminFinal: "الاعتماد النهائي من الأدمن",
        trackingCompleted: "مكتمل",
        trackingRejected: "مرفوض ومغلق",
        trackingUnknown: "الحالة الحالية",
        statusWithdrawn: "تم سحب الطلب",
        trackingClosedByYou: "تم سحبه منك",
        stepSent: "تم الإرسال",
        stepAdmin: "مراجعة الأدمن",
        stepEngineer: "مراجعة المهندس",
        stepFinal: "الاعتماد النهائي",
        stepDone: "مكتمل",
        trackBtn: "تتبع الطلب",
        hideTrackBtn: "إخفاء التتبع",
        withdrawBtn: "سحب الطلب",
        withdrawPrompt: "هتسحب الطلب ده وهيتوقف عند الأدمن/المهندس، وتقدر تبعته تاني بعد كده. اكتب سبب السحب (اختياري) واضغط تأكيد:",
        withdrawOk: "تم سحب الطلب.",
        withdrawFail: "تعذر سحب الطلب، ممكن يكون اتراجع عليه بالفعل.",
        tlLoading: "جاري تحميل سجل الطلب...",
        tlEmpty: "لا توجد حركات مسجلة بعد.",
        tlError: "تعذر تحميل سجل الطلب.",
        tlSubmitted: "تم إرسال الطلب",
        tlAdminApproved: "الأدمن وافق وحوّل الطلب للمهندس",
        tlReturnedToEngineer: "الأدمن أعاد الطلب للمهندس لتعديل المراجعة",
        tlEngineerDone: "المهندس أنهى المراجعة - بانتظار الاعتماد النهائي",
        tlCompleted: "تم اعتماد الطلب نهائيًا",
        tlRejectedAdmin: "الأدمن رفض الطلب",
        tlRejectedEngineer: "المهندس رفض الطلب",
        tlWithdrawn: "تم سحب الطلب",
        tlBy: "بواسطة",
        tlReason: "السبب",
        tlCode: "كود المراجعة",
        trackingAdminTeam: "فريق الأدمن",
        trackingNoAction: "لا يوجد إجراء معلّق",
        trackingDrivePending: "الأدمن - رفع Google Drive",
        trackingDriveFailed: "الأدمن - إعادة رفع Google Drive",
        trackingClosedByAdmin: "أُغلق بعد رفض الأدمن",
        trackingClosedByEngineer: "أُغلق بعد رفض المهندس",
        engineerLabel: "المهندس",
        codeLabel: "الكود",
        commentLabel: "تعليق المهندس",
        driveUploading: "جاري الرفع النهائي على جوجل درايف...",
        driveFailed: "حصل خطأ في الرفع النهائي - هيتم إعادة المحاولة"
    },
    en: {
        pageTitle: "Submit New Request",
        formTitle: "New Request Details",
        formSub: "Fill in the details, pick the discipline and the responsible engineer, and upload the file - it will be reviewed by the admin before it reaches the engineer.",
        lblNo: "Submittal No.",
        lblTitle: "Title",
        lblDiscipline: "Discipline",
        lblEngineer: "Responsible Engineer",
        lblActivity: "Activity",
        lblCompany: "Company Name",
        welcomeMsg: "Welcome, {company} 👋",
        errNoCompanyOnAccount: "Your account doesn't have a company name set yet - ask the admin to add it from the Permissions page before you can submit requests.",
        lblNotes: "Notes / Request Description",
        lblRevision: "Revision *",
        revOriginal: "Original (first submission)",
        hintRevAuto: "Revision was selected automatically based on this number's history.",
        errRevisionMismatch: "This number was submitted before - you must select Revision {n}.",
        lblFile: "File",
        extraFilesHint: "Attach up to 2 files with any extension. Attachments are download-only and are not opened or executed in the portal.",
        requestAttachments: "Request attachments",
        noRequestAttachments: "No additional attachments.",
        addRequestAttachments: "Add attachments",
        uploadRequestAttachments: "Upload attachments",
        requestAttachmentUploadSuccess: "Attachments uploaded and linked to the request.",
        requestAttachmentUploadError: "Could not upload attachments. Check permissions and try again.",
        requestAttachmentMigrationRequired: "Request attachments require applying contractor_request_attachments.sql to Supabase.",
        requestAttachmentDownloadError: "Could not create a secure download link for the attachment.",
        dropHint: "Click to choose file (PDF / Word / Excel / CAD)",
        lblExtraFiles: "Additional attachments (optional - max 2)",
        extraDropHint: "Click to add attachments of any file type (maximum 2 files)",
        errMaxAttachments: "You can attach at most 2 additional files per request.",
        extraUploadPartial: "The request was sent, but some attachments could not be uploaded. You can add them with the \"Add attachments\" button under the request.",
        removeFile: "Remove",
        loadingOption: "Loading...",
        chooseOption: "Choose...",
        btnSubmit: "Submit Request",
        myReqTitle: "My Submitted Requests",
        myReqSub: "Track the status of every request you've submitted.",
        loading: "Loading...",
        uploading: "Uploading request...",
        uploadRetrying: "Connection problem - retrying...",
        uploadWaiting: "You are offline - the upload will resume automatically when the connection returns...",
        uploadCancel: "Cancel upload",
        uploadCancelled: "Upload cancelled - the request was not submitted.",
        checkingDuplicate: "Checking the Submittal No...",
        errDuplicateActive: "This Submittal No. is still under review (please wait until it's resolved).",
        errDuplicateApproved: "This Submittal No. has already been approved - it can't be submitted again with the same number.",
        errNoRevisionSlots: "This Submittal No. has reached the maximum number of revisions (4). Please contact the admin.",
        hintIsRevision: "This number was rejected before - submitting will register it as a new Revision.",
        hintNewNo: "New number ✓",
        noRequests: "No requests submitted yet.",
        errFile: "Please choose a file.",
        errBadExt: "Only PDF / Excel / Word / CAD files are allowed.",
        errNoDiscipline: "Please choose a discipline.",
        errNoEngineer: "Please choose the responsible engineer.",
        errNoTitle: "Please enter the title.",
        errNoSubmittalNo: "Please enter the Submittal No.",
        errNoActivity: "Please enter the Activity.",
        errNoNotes: "Please enter notes / a description of the request.",
        errUpload: "An error occurred while uploading the file, please try again.",
        errSave: "An error occurred while saving the request, please try again.",
        successMsg: "Request submitted successfully - it will be reviewed by the admin.",
        statusPendingAdmin: "Awaiting admin review",
        statusPendingEngineer: "Awaiting engineer review",
        statusPendingFinalAdmin: "Awaiting final admin approval",
        statusCompleted: "Approved",
        statusRejectedAdmin: "Rejected by admin",
        statusRejectedEngineer: "Rejected by engineer",
        trackingStage: "Current stage",
        trackingOwner: "Currently with",
        trackingUpdated: "Last updated",
        trackingAdminInitial: "Initial admin review",
        trackingEngineer: "Engineer review",
        trackingAdminFinal: "Final admin approval",
        trackingCompleted: "Completed",
        trackingRejected: "Rejected and closed",
        trackingUnknown: "Current status",
        statusWithdrawn: "Withdrawn",
        trackingClosedByYou: "Withdrawn by you",
        stepSent: "Submitted",
        stepAdmin: "Admin review",
        stepEngineer: "Engineer review",
        stepFinal: "Final approval",
        stepDone: "Completed",
        trackBtn: "Track request",
        hideTrackBtn: "Hide tracking",
        withdrawBtn: "Withdraw request",
        withdrawPrompt: "This will pull the request back from the admin/engineer. You can submit it again afterwards. Enter a reason (optional) and confirm:",
        withdrawOk: "Request withdrawn.",
        withdrawFail: "Could not withdraw the request - it may already have moved on.",
        tlLoading: "Loading request history...",
        tlEmpty: "No activity recorded yet.",
        tlError: "Could not load the request history.",
        tlSubmitted: "Request submitted",
        tlAdminApproved: "Admin approved and sent it to the engineer",
        tlReturnedToEngineer: "Admin sent it back to the engineer to redo the review",
        tlEngineerDone: "Engineer finished the review - awaiting final approval",
        tlCompleted: "Request approved",
        tlRejectedAdmin: "Admin rejected the request",
        tlRejectedEngineer: "Engineer rejected the request",
        tlWithdrawn: "Request withdrawn",
        tlBy: "by",
        tlReason: "Reason",
        tlCode: "Review code",
        trackingAdminTeam: "Admin team",
        trackingNoAction: "No action pending",
        trackingDrivePending: "Admin - Google Drive upload",
        trackingDriveFailed: "Admin - Google Drive retry",
        trackingClosedByAdmin: "Closed after admin rejection",
        trackingClosedByEngineer: "Closed after engineer rejection",
        engineerLabel: "Engineer",
        codeLabel: "Code",
        commentLabel: "Engineer's comment",
        driveUploading: "Finishing upload to Google Drive...",
        driveFailed: "The final upload failed - it will be retried"
    }
};
window.registerDictionary(dictionary);
window.onLanguageChanged = function () { renderMyRequests(); };

let selectedFile = null;
let engineersList = [];

function getFileExtension(filename) {
    let parts = (filename || "").toString().trim().split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function onFileChosen(input) {
    if (input.files.length === 0) { selectedFile = null; return; }
    let file = input.files[0];
    if (!ALLOWED_UPLOAD_EXTENSIONS.includes(getFileExtension(file.name))) {
        notify.error(T('errBadExt'));
        input.value = "";
        selectedFile = null;
        document.getElementById('chosenFileName').textContent = '';
        return;
    }
    selectedFile = file;
    document.getElementById('chosenFileName').textContent = file.name;
}

// مرفقات إضافية على الريكوست الجديد - أي امتداد، بدون أي قيود على النوع
const MAX_EXTRA_ATTACHMENTS = 2;
let extraFiles = [];

function renderExtraFiles() {
    const list = document.getElementById('chosenExtraFiles');
    if (!list) return;
    list.innerHTML = extraFiles.map((f, i) => `
        <li>
            <span><span class="fname">${escapeHtml(f.name)}</span><span class="fsize">${escapeHtml(formatAttachmentSize(f.size))}</span></span>
            <button type="button" title="${escapeHtml(T('removeFile'))}" aria-label="${escapeHtml(T('removeFile'))}" onclick="removeExtraFile(${i})">&#10005;</button>
        </li>`).join('');
}

function onExtraFilesChosen(input) {
    let overflow = false;
    Array.from(input.files || []).forEach(f => {
        if (extraFiles.some(x => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified)) return;
        if (extraFiles.length >= MAX_EXTRA_ATTACHMENTS) { overflow = true; return; }
        extraFiles.push(f);
    });
    input.value = '';
    if (overflow) notify.error(T('errMaxAttachments'));
    renderExtraFiles();
}

function removeExtraFile(index) {
    extraFiles.splice(index, 1);
    renderExtraFiles();
}

// ============================================
// Resilient uploads: temporary failures retry automatically (backoff), waiting for the
// network when offline, until success or the user cancels. Paths are generated once per
// file and every step is idempotent, so retries never create duplicate files or rows.
// ============================================
const RETRY_DELAYS = [1000, 2000, 4000, 8000, 15000];
const UPLOAD_CONCURRENCY = 3;
class UploadCancelled extends Error {}
let currentJob = null;

function newJob(onStatus) { return { cancelled: false, wake: null, onStatus: onStatus || (() => {}) }; }
function cancelJob(job) { if (!job) return; job.cancelled = true; if (job.wake) job.wake(); }

function isTemporaryError(err) {
    if (!err) return false;
    const status = Number(err.status || err.statusCode || (err.originalError && err.originalError.status));
    if (status) return status === 408 || status === 425 || status === 429 || status >= 500;
    if (typeof err.code === 'string' && err.code) return false; // database / policy errors are final
    return err.name === 'TypeError' || /failed to fetch|network|load failed|timeout|timed out|aborted|bad gateway|unavailable|gateway|ECONN|ERR_/i.test(String(err.message || err));
}

function waitFor(ms, job) {
    return new Promise(resolve => {
        const done = () => { clearTimeout(timer); window.removeEventListener('online', done); job.wake = null; resolve(); };
        const timer = setTimeout(done, ms);
        job.wake = done;
        window.addEventListener('online', done);
    });
}

async function withRetry(job, fn) {
    for (let attempt = 0; ; attempt++) {
        if (job.cancelled) throw new UploadCancelled();
        if (navigator.onLine === false) { job.onStatus('uploadWaiting'); await waitFor(30000, job); attempt = 0; continue; }
        job.onStatus('uploading');
        try { return await fn(attempt); }
        catch (err) {
            if (job.cancelled) throw new UploadCancelled();
            if (!isTemporaryError(err)) throw err;
            job.onStatus('uploadRetrying');
            await waitFor(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)], job);
        }
    }
}

// An upload that already landed on a previous (lost-response) attempt counts as success.
async function storageUpload(bucket, path, file, options) {
    const { error } = await supabaseClient.storage.from(bucket).upload(path, file, options);
    if (error && !/already exists|duplicate/i.test(String(error.message || ''))) throw error;
}

async function mapLimit(items, limit, fn) {
    const out = new Array(items.length);
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
    }));
    return out;
}

// Uploads one extra attachment and links it to the request. Returns the new row.
async function uploadAttachmentRecord(requestId, userId, file, job) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'attachment';
    const uniqueId = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const filePath = `${userId}/${requestId}/${uniqueId}_${safeName}`;
    const columns = 'id, request_id, file_name, file_path, file_size, created_at';
    const contentType = file.type || 'application/octet-stream';
    try {
        await withRetry(job, () => storageUpload(REQUEST_ATTACHMENTS_BUCKET, filePath, file, { upsert: false, contentType }));
        return await withRetry(job, async attempt => {
            if (attempt > 0) {
                const { data: existing } = await supabaseClient.from('contractor_request_attachments')
                    .select(columns).eq('file_path', filePath).limit(1);
                if (existing && existing.length) return existing[0];
            }
            const { data, error } = await supabaseClient.from('contractor_request_attachments')
                .insert({ request_id: requestId, uploaded_by: userId, file_name: file.name, file_path: filePath, file_size: file.size, content_type: contentType })
                .select(columns).single();
            if (error) throw error;
            return data;
        });
    } catch (err) {
        try { await supabaseClient.storage.from(REQUEST_ATTACHMENTS_BUCKET).remove([filePath]); } catch (_) {}
        throw err;
    }
}

// returns the number of files that failed to upload
async function uploadExtraFilesForNewRequest(requestId, userId, files, job) {
    const results = await mapLimit(files, UPLOAD_CONCURRENCY, file =>
        uploadAttachmentRecord(requestId, userId, file, job).then(() => true, () => false));
    return results.filter(ok => !ok).length;
}

function showMsg(text, type) {
    let box = document.getElementById('msgBox');
    box.textContent = text;
    box.className = 'msg-box ' + type;
}

// ============================================
// تحميل قائمة الأقسام (من الأقسام الموجودة فعليًا في submittals)
// وقائمة المهندسين (من profiles اللي عليهم is_engineer = true)
// ============================================
async function loadDropdowns() {
    try {
        // Same lists for every company (a new company has no submittals yet, so the
        // old per-company query would give it empty required lists).
        let disciplines = [], activities = [];
        const shared = await supabaseClient.rpc('request_form_lists');
        if (!shared.error && shared.data) {
            disciplines = (shared.data.disciplines || []).slice().sort((x, y) => x.localeCompare(y));
            activities = (shared.data.activities || []).slice().sort((x, y) => x.localeCompare(y));
        } else {
            const { data: rows, error } = await supabaseClient.from('submittals').select('discipline, activity');
            if (error) throw error;
            const uniq = key => Array.from(new Set((rows || [])
                .map(r => (r[key] || '').toString().trim())
                .filter(v => v)))
                .sort((x, y) => x.localeCompare(y));
            disciplines = uniq('discipline');
            activities = uniq('activity');
        }

        let dSel = document.getElementById('f-discipline');
        dSel.innerHTML = '<option value="">-- ' + T('lblDiscipline') + ' --</option>' +
            disciplines.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');

        // النشاط (Activity) بردو ليستة مقفولة - مش نص حر
        let aSel = document.getElementById('f-activity');
        aSel.innerHTML = '<option value="">-- ' + T('lblActivity') + ' --</option>' +
            activities.map(a => `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`).join('');
    } catch (err) {
        console.error('Error loading disciplines:', err);
    }

    try {
        const { data: rows, error } = await supabaseClient
            .from('profiles')
            .select('id, username')
            .eq('is_engineer', true);
        if (error) throw error;
        engineersList = rows || [];
        engineersList.sort((a, b) => (a.username || '').localeCompare(b.username || ''));

        let eSel = document.getElementById('f-engineer');
        eSel.innerHTML = '<option value="">-- ' + T('lblEngineer') + ' --</option>' +
            engineersList.map(e => `<option value="${e.id}">${e.username}</option>`).join('');
    } catch (err) {
        console.error('Error loading engineers:', err);
    }
}

function setRevisionSelect(n, auto) {
    let sel = document.getElementById('f-revision');
    let hint = document.getElementById('rev-hint');
    if (!sel) return;
    sel.value = String(n || 0);
    if (hint) {
        hint.className = auto ? 'field-hint info' : 'field-hint';
        hint.textContent = auto ? T('hintRevAuto') : '';
    }
}

function openLock(msg) {
    document.getElementById('lockMsg').textContent = msg;
    document.getElementById('lockOverlay').classList.add('active');
}
function closeLock() {
    document.getElementById('lockOverlay').classList.remove('active');
    document.getElementById('lockCancel').hidden = true;
}
document.addEventListener('DOMContentLoaded', () => document.getElementById('lockCancel')?.addEventListener('click', () => cancelJob(currentJob)));
function showUploadStatus(key) { document.getElementById('lockMsg').textContent = T(key); }

// ============================================
// فحص رقم الريكوست (Submittal No.) مقابل الوضع الحالي في contractor_requests
// و submittals - نفس الفحص ده بيستخدم في مكانين: فحص فوري (live) لحظة ما
// المقاول يسيب الخانة، وفحص نهائي إجباري وقت الإرسال الفعلي.
// يرجع: { ok: true }                              -> مسموح يكمل عادي
//        { ok: false, key: 'errXxx' }              -> ممنوع، ويوضح السبب
//        { ok: true, isRevision: true }            -> مسموح، وده Revision جديدة
// ============================================
async function checkSubmittalNoStatus(no) {
    if (!no) return { ok: true };

    // مقارنة الرقم بتتعمل من غير حساسية لحالة الحروف (case-insensitive)
    // ومن غير فراغات زيادة، عشان "IT-MD-CIV-IR-038" و"it-md-civ-ir-038"
    // يتحسبوا نفس الرقم بالظبط. بنعمل escape لأي حرف % أو _ موجود فعلاً
    // في الرقم نفسه، عشان مايتفسرش كـ wildcard في المقارنة.
    let noPattern = no.replace(/[%_]/g, '\\$&');

    const { data: activeReqs, error: activeErr } = await supabaseClient
        .from('contractor_requests')
        .select('id')
        .ilike('submittal_no', noPattern)
        .is('deleted_at', null)
        .in('status', ['pending_admin', 'pending_engineer', 'pending_final_admin'])
        .limit(1);
    if (activeErr) throw activeErr;
    if (activeReqs && activeReqs.length > 0) {
        return { ok: false, key: 'errDuplicateActive' };
    }

    const { data: submittalRows, error: subErr } = await supabaseClient
        .from('submittals')
        .select('submitted_on, code, submitted_on_1, code_1, submitted_on_2, code_2, submitted_on_3, code_3')
        .ilike('no', noPattern)
        .limit(1);
    if (subErr) throw subErr;

    if (submittalRows && submittalRows.length > 0) {
        let row = submittalRows[0];
        let slots = ['', '_1', '_2', '_3'];
        let lastFilled = null;
        slots.forEach(s => { if (row['submitted_on' + s]) lastFilled = s; });

        if (lastFilled !== null) {
            let lastCode = row['code' + lastFilled];
            if (lastCode && lastCode !== 'C') {
                return { ok: false, key: 'errDuplicateApproved' };
            }
            if (lastFilled === '_3') {
                return { ok: false, key: 'errNoRevisionSlots' };
            }
            // slots: '' = Original, '_1' = Rev 1, '_2' = Rev 2, '_3' = Rev 3 -> الريفيجن الجاي = ترتيب آخر خانة + 1
            return { ok: true, isRevision: true, revisionNumber: slots.indexOf(lastFilled) + 1 };
        }
    }

    return { ok: true };
}

// فحص فوري: بيحصل لحظة ما المقاول يسيب خانة "رقم الريكوست" (blur)، عشان
// يعرف على طول لو في مشكلة قبل ما يكمل باقي الفورم أو يرفع ملف من غير فايدة.
let liveCheckToken = 0;
async function liveCheckSubmittalNo() {
    let no = document.getElementById('f-no').value.trim();
    let hintEl = document.getElementById('no-live-hint');
    if (!no) { hintEl.className = 'field-hint'; hintEl.textContent = ''; return; }

    let myToken = ++liveCheckToken; // عشان لو المقاول غيّر الرقم بسرعة، النتيجة القديمة تتجاهل
    hintEl.className = 'field-hint checking';
    hintEl.textContent = T('checkingDuplicate');

    try {
        let result = await checkSubmittalNoStatus(no);
        if (myToken !== liveCheckToken) return; // النتيجة دي بقت قديمة

        if (!result.ok) {
            hintEl.className = 'field-hint error';
            hintEl.textContent = T(result.key);
        } else if (result.isRevision) {
            hintEl.className = 'field-hint info';
            hintEl.textContent = T('hintIsRevision');
            setRevisionSelect(result.revisionNumber, true);
        } else {
            hintEl.className = 'field-hint success';
            hintEl.textContent = T('hintNewNo');
        }
    } catch (err) {
        if (myToken !== liveCheckToken) return;
        console.error('Live submittal-no check failed:', err);
        hintEl.className = 'field-hint';
        hintEl.textContent = '';
    }
}

let submitting = false;
async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return; // blocks double clicks / Enter while a submission is in progress
    showMsg('', '');

    if (!selectedFile) { showMsg(T('errFile'), 'error'); return; }
    if (!window.currentCompanyName) { showMsg(T('errNoCompanyOnAccount'), 'error'); return; }

    let discipline = document.getElementById('f-discipline').value;
    let engineerId = document.getElementById('f-engineer').value;
    if (!discipline) { showMsg(T('errNoDiscipline'), 'error'); return; }
    if (!engineerId) { showMsg(T('errNoEngineer'), 'error'); return; }

    let engineerObj = engineersList.find(e => e.id === engineerId);
    let title = document.getElementById('f-title').value.trim();
    let no = document.getElementById('f-no').value.trim();
    let activity = document.getElementById('f-activity').value.trim();
    let notes = document.getElementById('f-notes').value.trim();

    // كل الحقول بقت إجبارية - حتى لو الـ HTML "required" اتخطى لأي سبب
    // (مثلاً حد استخدم الكيبورد بشكل غريب)، نتأكد تاني هنا قبل ما نبعت
    // أي حاجة لقاعدة البيانات.
    if (!title) { showMsg(T('errNoTitle'), 'error'); return; }
    if (!no) { showMsg(T('errNoSubmittalNo'), 'error'); return; }
    if (!activity) { showMsg(T('errNoActivity'), 'error'); return; }

    let submitBtn = document.getElementById('submitBtn');
    submitting = true;
    submitBtn.disabled = true;
    openLock(T('checkingDuplicate'));
    const job = currentJob = newJob(showUploadStatus);
    document.getElementById('lockCancel').hidden = false;
    let uploadedPath = null; // لو الإرسال فشل بعد الرفع، نمسح الملف عشان ما يفضلش يتيم

    try {
        // نفس فحص رقم الريكوست اللي بيحصل فوري (live) وقت ما يسيب الخانة -
        // بنعيده هنا كضمانة أخيرة قبل ما نبعت أي حاجة فعليًا لقاعدة البيانات.
        let statusCheck = await checkSubmittalNoStatus(no);
        if (!statusCheck.ok) {
            showMsg(T(statusCheck.key), 'error');
            submitBtn.disabled = false;
            closeLock();
            return;
        }

        let revisionNumber = parseInt(document.getElementById('f-revision').value, 10) || 0;
        if (statusCheck.isRevision && revisionNumber !== statusCheck.revisionNumber) {
            showMsg(T('errRevisionMismatch').replace('{n}', statusCheck.revisionNumber), 'error');
            setRevisionSelect(statusCheck.revisionNumber, true);
            submitBtn.disabled = false;
            closeLock();
            return;
        }

        openLock(T('uploading'));

        let session = window.__guardSession;
        let userId = session ? session.user.id : (await supabaseClient.auth.getSession()).data.session.user.id;

        let safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        let path = `contractor-requests/${window.getCompanyFolder()}/${Date.now()}_${safeName}`;

        uploadedPath = path;
        await withRetry(job, () => storageUpload(ATTACHMENTS_BUCKET, path, selectedFile, { upsert: false }));

        // الكتابة المباشرة على الجدول اتقفلت في قاعدة البيانات: الإرسال بيمر عبر دالة الخادم
        // (بتتحقق من الرقم والملف والمهندس وبتاخد اسم الشركة من بروفايل المقاول).
        // On a retry the request may already exist (lost response): look it up by its unique
        // file path instead of submitting again.
        const newRequestId = await withRetry(job, async attempt => {
            if (attempt > 0) {
                const { data: existing } = await supabaseClient.from('contractor_requests')
                    .select('id').eq('file_link', path).limit(1);
                if (existing && existing.length) return existing[0].id;
            }
            const { data, error } = await supabaseClient.rpc('submit_contractor_request', {
                p_payload: {
                    submittal_no: no,
                    title: title,
                    discipline: discipline,
                    activity: activity,
                    notes: notes || null,
                    engineer_id: engineerId,
                    file_name: selectedFile.name,
                    file_link: path,
                    revision_number: revisionNumber
                }
            });
            if (error) throw error;
            return data;
        });
        uploadedPath = null;

        // المرفقات الإضافية (أي نوع ملف) بتترفع بعد ما الريكوست يتسجل؛ لو فشل بعضها
        // الريكوست نفسه يفضل مرسل ونعرّف المقاول يضيفها من زر المرفقات.
        let extraFailed = 0;
        if (extraFiles.length && newRequestId) {
            openLock(T('uploading'));
            extraFailed = await uploadExtraFilesForNewRequest(newRequestId, userId, extraFiles, job);
        }

        if (extraFailed) showMsg(T('extraUploadPartial'), 'error');
        else showMsg(T('successMsg'), 'success');
        document.getElementById('reqForm').reset();
        selectedFile = null;
        extraFiles = [];
        renderExtraFiles();
        document.getElementById('chosenFileName').textContent = '';
        setRevisionSelect(0, false);
        loadDropdowns();
        loadMyRequests();
    } catch (err) {
        if (uploadedPath) {
            try { await supabaseClient.storage.from(ATTACHMENTS_BUCKET).remove([uploadedPath]); } catch (_) {}
        }
        if (err instanceof UploadCancelled) { showMsg(T('uploadCancelled'), 'error'); return; }
        const serverMsg = String((err && err.message) || '');
        let friendly = null;
        if (/conflicts with an active/i.test(serverMsg)) friendly = T('errDuplicateActive');
        else if (/permission required/i.test(serverMsg)) friendly = (currentLang === 'ar')
            ? 'حسابك مش متفعّل لإرسال ريكوستات المقاولين. كلّم الأدمن عشان يفعّله.'
            : 'Your account is not enabled to submit contractor requests. Please contact the admin.';
        showMsg(friendly || serverMsg || T('errSave'), 'error');
    } finally {
        submitting = false;
        currentJob = null;
        submitBtn.disabled = false;
        closeLock();
    }
}

// ============================================
// قائمة الريكوستات اللي رفعها نفس المقاول (RLS بترجع صفوفه بس)
// ============================================
let myRequests = [];
let myRequestsLoading = false;
let requestAttachmentLoadError = null;
const requestAttachmentUploads = new Set();

async function loadMyRequests() {
    if (myRequestsLoading) return;
    myRequestsLoading = true;
    try {
        const { data: rows, error } = await supabaseClient
            .from('contractor_requests')
            .select('*')
            .is('deleted_at', null)
            .order('requested_at', { ascending: false });
        if (error) throw error;
        myRequests = rows || [];
        requestAttachmentLoadError = null;
        if (myRequests.length > 0) {
            const { data: attachments, error: attachmentError } = await supabaseClient
                .from('contractor_request_attachments')
                .select('id, request_id, file_name, file_path, file_size, created_at')
                .in('request_id', myRequests.map(row => row.id))
                .order('created_at', { ascending: true });
            if (attachmentError) throw attachmentError;
            myRequests.forEach(request => {
                request.attachments = (attachments || []).filter(file => String(file.request_id) === String(request.id));
            });
        } else {
            myRequests = [];
        }
        // Opened from a notification (?request=ID): expand that request's tracking once.
        if (!deepLinkHandled) {
            deepLinkHandled = true;
            const wanted = new URLSearchParams(window.location.search).get('request');
            if (wanted && myRequests.some(row => String(row.id) === String(wanted))) {
                openTimelines.add(String(wanted));
                setTimeout(() => {
                    const el = document.getElementById('timeline-' + wanted);
                    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
            }
        }
        renderMyRequests();
        openTimelines.forEach(id => { loadRequestHistory(id); });
    } catch (err) {
        console.error('Error loading my requests:', err);
        requestAttachmentLoadError = err;
        renderMyRequests();
    } finally {
        myRequestsLoading = false;
    }
}

function statusLabel(status) {
    switch (status) {
        case 'pending_admin': return T('statusPendingAdmin');
        case 'pending_engineer': return T('statusPendingEngineer');
        case 'pending_final_admin': return T('statusPendingFinalAdmin');
        case 'completed': return T('statusCompleted');
        case 'rejected_admin': return T('statusRejectedAdmin');
        case 'rejected_engineer': return T('statusRejectedEngineer');
        case 'withdrawn': return T('statusWithdrawn');
        default: return status;
    }
}

function getRequestTracking(request) {
    const status = request.status;
    const updatedAt = request.updated_at || request.admin_final_reviewed_at
        || request.engineer_reviewed_at || request.admin_reviewed_at || request.requested_at;

    if (status === 'pending_admin') {
        return { stage: T('trackingAdminInitial'), owner: T('trackingAdminTeam'), updatedAt, className: '' };
    }
    if (status === 'pending_engineer') {
        return {
            stage: T('trackingEngineer'),
            owner: request.engineer_username || T('engineerLabel'),
            updatedAt,
            className: ''
        };
    }
    if (status === 'pending_final_admin') {
        return { stage: T('trackingAdminFinal'), owner: T('trackingAdminTeam'), updatedAt, className: '' };
    }
    if (status === 'completed') {
        if (request.drive_status === 'failed') {
            return { stage: T('trackingCompleted'), owner: T('trackingDriveFailed'), updatedAt, className: 'is-complete' };
        }
        if (request.drive_status === 'pending') {
            return { stage: T('trackingCompleted'), owner: T('trackingDrivePending'), updatedAt, className: 'is-complete' };
        }
        return { stage: T('trackingCompleted'), owner: T('trackingNoAction'), updatedAt, className: 'is-complete' };
    }
    if (status === 'rejected_admin') {
        return { stage: T('trackingRejected'), owner: T('trackingClosedByAdmin'), updatedAt, className: 'is-closed' };
    }
    if (status === 'rejected_engineer') {
        return { stage: T('trackingRejected'), owner: T('trackingClosedByEngineer'), updatedAt, className: 'is-closed' };
    }
    if (status === 'withdrawn') {
        return { stage: T('statusWithdrawn'), owner: T('trackingClosedByYou'), updatedAt, className: 'is-closed' };
    }
    return { stage: statusLabel(status) || T('trackingUnknown'), owner: T('trackingNoAction'), updatedAt, className: '' };
}

// ============================================
// تتبع الطلب: ستيبر المراحل + سجل الحركات (contractor_request_history)
// + سحب الطلب (withdraw_contractor_request)
// ============================================
const openTimelines = new Set();
const historyCache = {};
let deepLinkHandled = false;

function renderRequestSteps(request) {
    const labels = [T('stepSent'), T('stepAdmin'), T('stepEngineer'), T('stepFinal'), T('stepDone')];
    // index of the step the request is currently at (-1 = withdrawn, no stepper)
    const positions = { pending_admin: 1, pending_engineer: 2, pending_final_admin: 3, completed: 4, rejected_admin: 1, rejected_engineer: 2 };
    const current = positions[request.status];
    if (current === undefined) return '';
    const failed = request.status === 'rejected_admin' || request.status === 'rejected_engineer';
    return `<ol class="req-steps" aria-label="${escapeHtml(T('trackingStage'))}">${labels.map((label, i) => {
        let cls = '';
        let mark = i + 1;
        if (failed && i === current) { cls = 'fail'; mark = '✕'; }
        else if (i < current || (request.status === 'completed' && i === current)) { cls = 'done'; mark = '✓'; }
        else if (i === current) { cls = 'current'; }
        return `<li class="req-step ${cls}"><span class="dot">${mark}</span>${escapeHtml(label)}</li>`;
    }).join('')}</ol>`;
}

function timelineEvent(h, request) {
    const d = h.details || {};
    const status = h.new_status;
    let title = null, note = '', cls = '';
    if (h.event_type === 'submitted') {
        title = T('tlSubmitted');
    } else if (h.event_type === 'status_changed') {
        if (status === 'pending_engineer') {
            if (h.old_status === 'pending_final_admin') {
                title = T('tlReturnedToEngineer'); note = d.admin_final_note || ''; cls = 'neutral';
            } else {
                title = T('tlAdminApproved'); cls = 'ok';
                if (request.engineer_username) title += ` (${request.engineer_username})`;
            }
        } else if (status === 'pending_final_admin') {
            title = T('tlEngineerDone'); cls = 'ok';
            if (d.code) note = `${T('tlCode')}: ${d.code}`;
            if (d.engineer_comment) note += (note ? '\n' : '') + d.engineer_comment;
        } else if (status === 'completed') {
            title = T('tlCompleted'); cls = 'ok';
        } else if (status === 'rejected_admin') {
            title = T('tlRejectedAdmin'); note = d.admin_note || ''; cls = 'bad';
        } else if (status === 'rejected_engineer') {
            title = T('tlRejectedEngineer'); note = d.engineer_comment || ''; cls = 'bad';
        } else if (status === 'withdrawn') {
            title = T('tlWithdrawn'); cls = 'neutral';
            if (d.withdraw_reason) note = `${T('tlReason')}: ${d.withdraw_reason}`;
        } else {
            title = statusLabel(status);
        }
    }
    return title ? { title, note, cls, actor: h.actor_username, at: h.created_at } : null;
}

function renderTimeline(request) {
    const rows = historyCache[request.id];
    if (rows === undefined) return `<div class="req-meta">${T('tlLoading')}</div>`;
    if (rows === null) return `<div class="req-meta" style="color:var(--danger);">${T('tlError')}</div>`;
    const events = rows.map(h => timelineEvent(h, request)).filter(Boolean);
    if (!events.length) return `<div class="req-meta">${T('tlEmpty')}</div>`;
    const locale = currentLang === 'ar' ? 'ar-EG' : 'en-US';
    return `<ul class="tl-list">${events.map(e => `
        <li class="tl-item ${e.cls}">
            <span class="tl-dot"></span>
            <div class="tl-title">${escapeHtml(e.title)}</div>
            ${e.note ? `<div class="tl-note">${escapeHtml(e.note)}</div>` : ''}
            <div class="tl-meta">${escapeHtml(new Date(e.at).toLocaleString(locale))}${e.actor ? ` &middot; ${T('tlBy')} ${escapeHtml(e.actor)}` : ''}</div>
        </li>`).join('')}</ul>`;
}

async function loadRequestHistory(requestId) {
    const { data, error } = await supabaseClient
        .from('contractor_request_history')
        .select('id, event_type, old_status, new_status, actor_username, details, created_at')
        .eq('request_id', requestId)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });
    if (error) {
        console.error('Error loading request history:', error);
        historyCache[requestId] = null;
    } else {
        historyCache[requestId] = data || [];
    }
    const request = myRequests.find(row => String(row.id) === String(requestId));
    const box = document.getElementById('timeline-' + requestId);
    if (box && request) box.innerHTML = renderTimeline(request);
}

async function toggleTimeline(requestId) {
    const key = String(requestId);
    if (openTimelines.has(key)) openTimelines.delete(key);
    else openTimelines.add(key);
    renderMyRequests();
    if (openTimelines.has(key)) await loadRequestHistory(requestId);
}

async function withdrawRequest(requestId) {
    const reason = await notify.prompt(T('withdrawPrompt'), {
        confirmLabel: T('withdrawBtn')
    });
    if (reason === null) return; // cancelled
    const { error } = await supabaseClient.rpc('withdraw_contractor_request', {
        p_request_id: requestId,
        p_reason: reason
    });
    if (error) {
        console.error('Withdraw failed:', error);
        notify.error(T('withdrawFail'));
        await loadMyRequests();
        return;
    }
    notify.success(T('withdrawOk'));
    delete historyCache[requestId];
    openTimelines.add(String(requestId));
    await loadMyRequests();
}

function formatAttachmentSize(bytes) {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size < 0) return '';
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function renderRequestAttachments(request) {
    const attachments = request.attachments || [];
    const canAddAttachments = ['pending_admin', 'pending_engineer', 'pending_final_admin'].includes(request.status)
        && attachments.length < MAX_EXTRA_ATTACHMENTS;
    const filesHtml = attachments.length
        ? attachments.map((file, index) => {
            const size = formatAttachmentSize(file.file_size);
            return `<button type="button" class="link-btn request-attachment-button"
                onclick="downloadRequestAttachment(${Number(request.id)}, ${index})">
                <i class="fa-solid fa-paperclip"></i> ${escapeHtml(file.file_name)}
                ${size ? `<span>(${escapeHtml(size)})</span>` : ''}
            </button>`;
        }).join('')
        : `<span class="req-meta">${T('noRequestAttachments')}</span>`;
    const uploadInProgress = requestAttachmentUploads.has(String(request.id));
    const migrationMessage = requestAttachmentLoadError
        ? `<div class="field-hint error" role="alert">${T('requestAttachmentMigrationRequired')}</div>`
        : '';
    return `<section class="request-attachments" aria-label="${T('requestAttachments')}">
        <div class="request-attachments-title">${T('requestAttachments')} (${attachments.length})</div>
        <div class="request-attachment-list">${filesHtml}</div>
        ${migrationMessage}
        ${canAddAttachments ? `<input type="file" id="request-attachments-${Number(request.id)}" multiple hidden
            onchange="uploadRequestAttachments(${Number(request.id)}, this)">
        <button type="button" class="link-btn" ${uploadInProgress || requestAttachmentLoadError ? 'disabled' : ''}
            onclick="document.getElementById('request-attachments-${Number(request.id)}').click()">
            <i class="fa-solid fa-paperclip"></i> ${uploadInProgress ? T('uploading') : T('addRequestAttachments')}
        </button>` : ''}
        <span class="request-attachment-hint">${T('extraFilesHint')}</span>
    </section>`;
}

// SECURITY FIX (Aug 2026): engineer_comment/code/engineer_username are set
// by a different account (the reviewing engineer/admin) and shown here to
// the contractor - escape everything before it goes into innerHTML so a
// malicious comment can't run script in the contractor's session.
function escapeHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderMyRequests() {
    let listEl = document.getElementById('myReqList');
    if (myRequests.length === 0) {
        listEl.innerHTML = requestAttachmentLoadError
            ? `<div class="empty-state" role="alert">${T('requestAttachmentMigrationRequired')}</div>`
            : `<div class="empty-state">${T('noRequests')}</div>`;
        return;
    }
    listEl.innerHTML = myRequests.map(r => `
        <div class="req-card">
            <div class="req-top">
                <div>
                    <div class="req-title">${escapeHtml(r.title)}${r.submittal_no ? ' - ' + escapeHtml(r.submittal_no) : ''}</div>
                    <div class="req-meta">
                        ${T('lblDiscipline')}: ${escapeHtml(r.discipline)} &nbsp;|&nbsp; ${T('engineerLabel')}: ${escapeHtml(r.engineer_username || '-')}<br>
                        ${new Date(r.requested_at).toLocaleString()}
                        ${r.code ? `<br>${T('codeLabel')}: <b>${escapeHtml(r.code)}</b>` : ''}
                        ${r.engineer_comment ? `<br>${T('commentLabel')}: ${escapeHtml(r.engineer_comment)}` : ''}
                        ${r.status === 'completed' && r.drive_status === 'pending' ? `<br><span style="color:var(--warning);">${T('driveUploading')}</span>` : ''}
                        ${r.status === 'completed' && r.drive_status === 'failed' ? `<br><span style="color:var(--danger);">${T('driveFailed')}</span>` : ''}
                    </div>
                </div>
                <span class="status-pill status-${r.status}">${statusLabel(r.status)}</span>
            </div>
            ${renderRequestSteps(r)}
            ${(() => {
                const tracking = getRequestTracking(r);
                const updated = tracking.updatedAt ? new Date(tracking.updatedAt) : null;
                const updatedLabel = updated && !Number.isNaN(updated.getTime())
                    ? updated.toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US')
                    : '-';
                return `<div class="request-tracking ${tracking.className}">
                    <span class="tracking-item"><strong>${T('trackingStage')}:</strong> ${escapeHtml(tracking.stage)}</span>
                    <span class="tracking-item"><strong>${T('trackingOwner')}:</strong> ${escapeHtml(tracking.owner)}</span>
                    <span class="tracking-item"><strong>${T('trackingUpdated')}:</strong> ${escapeHtml(updatedLabel)}</span>
                </div>`;
            })()}
            <div class="req-actions">
                <button type="button" class="link-btn" onclick="toggleTimeline(${Number(r.id)})">
                    <i class="fa-solid fa-route"></i> ${openTimelines.has(String(r.id)) ? T('hideTrackBtn') : T('trackBtn')}
                </button>
                ${['pending_admin', 'pending_engineer'].includes(r.status) ? `<button type="button" class="link-btn danger" onclick="withdrawRequest(${Number(r.id)})">
                    <i class="fa-solid fa-rotate-left"></i> ${T('withdrawBtn')}
                </button>` : ''}
            </div>
            <div class="req-timeline" id="timeline-${Number(r.id)}" ${openTimelines.has(String(r.id)) ? '' : 'hidden'}>${renderTimeline(r)}</div>
            ${renderRequestAttachments(r)}
            <button type="button" class="link-btn" onclick="openMyRequestDownload(${r.id})">
                <i class="fa-solid fa-download"></i> ${currentLang === 'ar' ? 'تحميل الملف' : 'Download file'}
            </button>
        </div>
    `).join('');
}

async function uploadRequestAttachments(requestId, input) {
    const request = myRequests.find(row => String(row.id) === String(requestId));
    let files = Array.from(input.files || []);
    input.value = '';
    if (!request || files.length === 0) return;
    const room = MAX_EXTRA_ATTACHMENTS - (request.attachments || []).length;
    if (room <= 0) { notify.error(T('errMaxAttachments')); return; }
    if (files.length > room) { notify.error(T('errMaxAttachments')); files = files.slice(0, room); }

    const session = window.__guardSession || (await supabaseClient.auth.getSession()).data.session;
    if (!session || !session.user) {
        notify.error(T('requestAttachmentUploadError'));
        return;
    }

    const userId = session.user.id;
    const uploaded = [];
    const job = newJob();
    requestAttachmentUploads.add(String(requestId));
    renderMyRequests();
    try {
        await mapLimit(files, UPLOAD_CONCURRENCY, file =>
            uploadAttachmentRecord(request.id, userId, file, job).then(row => { uploaded.push(row); }, error => { console.error('Request attachment upload failed:', error); throw error; }));
        request.attachments = (request.attachments || []).concat(uploaded);
        notify.success(T('requestAttachmentUploadSuccess'));
    } catch (error) {
        if (uploaded.length) {
            request.attachments = (request.attachments || []).concat(uploaded);
            notify.error(`${error.message || T('requestAttachmentUploadError')} (${uploaded.length}/${files.length})`);
        } else {
            notify.error(error.message || T('requestAttachmentUploadError'));
        }
    } finally {
        requestAttachmentUploads.delete(String(requestId));
        renderMyRequests();
    }
}

async function downloadRequestAttachment(requestId, attachmentIndex) {
    const request = myRequests.find(row => String(row.id) === String(requestId));
    const attachment = request && (request.attachments || [])[attachmentIndex];
    if (!attachment) return;

    const { data, error } = await supabaseClient.storage
        .from(REQUEST_ATTACHMENTS_BUCKET)
        .createSignedUrl(attachment.file_path, 300, { download: attachment.file_name });
    if (error || !data?.signedUrl) {
        console.error('Could not create a signed attachment download URL:', error);
        notify.error(error?.message || T('requestAttachmentDownloadError'));
        return;
    }
    window.open(data.signedUrl, '_blank', 'noopener');
}

async function openMyRequestDownload(id) {
    const { data, error } = await window.__guardClient.functions.invoke('contractor-download', {
        body: { request_id: id }
    });
    if (error || !data?.url) {
        const key = await window.portalDownloadErrorKey(error, data);
        notify.error(() => T(key));
        return;
    }
    window.open(data.url, '_blank', 'noopener');
}

// ============================================
// اسم الشركة بيتجاب من حساب المقاول نفسه (profiles.company_name عن
// طريق auth-guard.js) - مش بيتكتب يدوي هنا. بيظهر كترحيب فوق، وبيتحط
// تلقائيًا مع كل ريكوست بيتبعت عشان الأدمن يقدر يفلتر بيه بعدين.
// ============================================
function applyCompanyInfo() {
    let welcomeEl = document.getElementById('companyWelcome');
    let fieldWrap = document.getElementById('companyFieldWrap');
    let fieldValue = document.getElementById('companyFieldValue');
    let missingMsg = document.getElementById('companyMissingMsg');
    let submitBtn = document.getElementById('submitBtn');
    let company = window.currentCompanyName;

    if (company) {
        welcomeEl.innerHTML = `<i class="fa-solid fa-building-user"></i> ${T('welcomeMsg').replace('{company}', company)}`;
        welcomeEl.style.display = 'flex';
        fieldValue.textContent = company;
        fieldWrap.style.display = 'block';
        missingMsg.style.display = 'none';
        submitBtn.disabled = false;
    } else {
        welcomeEl.style.display = 'none';
        fieldWrap.style.display = 'none';
        missingMsg.style.display = 'block';
        submitBtn.disabled = true;
    }
}
window.onLanguageChanged = (function (orig) {
    return function () {
        if (typeof orig === 'function') orig();
        applyCompanyInfo();
    };
})(window.onLanguageChanged);

document.addEventListener('authguard:ready', function () {
    applyCompanyInfo();
    loadDropdowns();
    loadMyRequests();
});

setInterval(() => {
    if (document.visibilityState !== 'hidden' && window.__guardSession) loadMyRequests();
}, 30000);
