const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
// auth-guard.js is loaded before this script and owns the authenticated client.
// Never fall back to a separate client: that can lose the verified session.
const supabaseClient = window.__guardClient;
if (!supabaseClient) {
    throw new Error('Authenticated Supabase client is unavailable. Please sign in again.');
}
const GOOGLE_SCRIPT_UPLOAD_URL = "https://script.google.com/macros/s/AKfycbxP9S7qbgK888SHhCejIGZUx-wXN7pFtJ0OHbFvAUV9ARbtfxtI1_KwUNaU3c-LTubKnw/exec";

const ATTACHMENTS_BUCKET = "task-attachments";

let currentLang = (typeof window.getCurrentLang === 'function') ? window.getCurrentLang() : 'ar';

const dictionary = {
    ar: {
        navReportView: "عرض التقرير",
        pageTitle: "طلبات الموافقة على الملفات المرفوعة",
        tabPending: "قيد المراجعة",
        tabApproved: "تمت الموافقة",
        tabRejected: "مرفوضة",
        tabContractor: "طلبات المقاولين",
        tabFinal: "الموافقة النهائية",
        finalEmpty: "مفيش ريكوستات محتاجة موافقتك النهائية دلوقتي.",
        finalDiscipline: "القسم",
        finalEngineer: "المهندس",
        finalContractor: "المقاول",
        finalSentAt: "تاريخ إرسال المهندس",
        finalCode: "الكود",
        finalEngComment: "تعليق المهندس",
        finalPreview: "معاينة الملف",
        finalReturn: "رفض ورجّعه للمهندس",
        finalApprove: "اعتماد نهائي وإرسال لجوجل درايف",
        noContractorPending: "لا يوجد ريكوستات جديدة من المقاولين بانتظار المراجعة.",
        contractorNo: "رقم الريكوست",
        contractorTitle: "العنوان",
        contractorName: "المقاول",
        companyLabel: "الشركة",
        engineerAssigned: "المهندس المختص",
        engineerOverride: "تغيير المهندس (اختياري)",
        notesLabel: "ملاحظات المقاول",
        statusPendingAdmin: "بانتظار مراجعة الأدمن",
        statusPendingEngineer: "بانتظار مراجعة المهندس",
        statusCompleted: "تم الاعتماد",
        statusRejectedAdmin: "مرفوض من الأدمن",
        statusRejectedEngineer: "مرفوض من المهندس",
        confirmApproveContractor: "تأكيد توجيه الطلب إلى المهندس المختار؟",
        confirmRejectContractor: "تأكيد رفض هذا الطلب؟",
        errApproveContractor: "فشل توجيه الطلب إلى المهندس.",
        errRejectContractor: "فشل رفض الطلب.",
        loading: "جاري التحميل...",
        loadError: "حدث خطأ أثناء تحميل الطلبات.",
        noPending: "لا يوجد طلبات معلّقة.",
        noApproved: "لا يوجد طلبات تمت الموافقة عليها.",
        noRejected: "لا يوجد طلبات مرفوضة.",
        taskNo: "رقم التاسك",
        employee: "الموظف",
        discipline: "التخصص",
        activity: "النشاط",
        revision: "المراجعة",
        fileLabel: "الملف",
        requestedAt: "تاريخ الطلب",
        reviewedAt: "تمت المراجعة",
        viewFile: "عرض الملف",
        approve: "موافقة",
        reject: "رفض",
        statusPending: "قيد المراجعة",
        statusApproved: "تمت الموافقة",
        statusRejected: "مرفوض",
        missingClassification: "⚠️ تصنيف ناقص - راجع قبل الموافقة",
        attachmentTag: "📎 مرفق إضافي",
        download: "تنزيل",
        downloadAttachments: "تنزيل المرفقات",
        noRequestAttachments: "لا يوجد مرفقات لهذا الطلب.",
        downloadFailed: "تعذر تنزيل الملف. حاول مرة أخرى.",
        confirmApprove: "تأكيد الموافقة على ملف",
        confirmApproveEnd: "وتحديث الرابط الرسمي؟",
        confirmApproveMissingClassification: "تنبيه: التصنيف (Discipline/Activity) ناقص لهذا الطلب. هل تريد الموافقة رغم ذلك؟",
        confirmReject: "تأكيد رفض هذا الملف؟",
        errUpdateRow: "تعذر تحديد الصف المطلوب تحديثه في جدول submittals.",
        errUpdateLink: "فشل تحديث الرابط الرسمي.",
        errUpdateStatusAfterLink: "تم تحديث الرابط الرسمي، لكن فشل تحديث حالة الطلب.",
        errReject: "فشل رفض الطلب.",
        review: "مراجعة",
        reviewModalTitle: "معاينة الملف",
        reviewNoPreview: "معاينة مباشرة غير متاحة لنوع الملف ده. تقدر تفتحه في تاب جديد.",
        reviewOpenInNewTab: "فتح الملف",
        reviewClose: "إغلاق",
        approvingInProgress: "جاري رفع الملف لجوجل درايف واعتماده...",
        errDriveUpload: "فشل رفع الملف على جوجل درايف. حاول مرة أخرى."
    },
    en: {
        navReportView: "View Report",
        pageTitle: "Uploaded Files Approval Requests",
        tabPending: "Pending",
        tabApproved: "Approved",
        tabRejected: "Rejected",
        tabContractor: "Contractor Requests",
        tabFinal: "Final Approval",
        finalEmpty: "No requests are waiting for your final approval.",
        finalDiscipline: "Discipline",
        finalEngineer: "Engineer",
        finalContractor: "Contractor",
        finalSentAt: "Engineer sent on",
        finalCode: "Code",
        finalEngComment: "Engineer's comment",
        finalPreview: "Preview file",
        finalReturn: "Reject & return to engineer",
        finalApprove: "Final approve & send to Google Drive",
        noContractorPending: "No new contractor requests awaiting review.",
        contractorNo: "Submittal No.",
        contractorTitle: "Title",
        contractorName: "Contractor",
        companyLabel: "Company",
        engineerAssigned: "Responsible Engineer",
        engineerOverride: "Change engineer (optional)",
        notesLabel: "Contractor notes",
        statusPendingAdmin: "Awaiting admin review",
        statusPendingEngineer: "Awaiting engineer review",
        statusCompleted: "Approved",
        statusRejectedAdmin: "Rejected by admin",
        statusRejectedEngineer: "Rejected by engineer",
        confirmApproveContractor: "Confirm routing this request to the chosen engineer?",
        confirmRejectContractor: "Confirm rejecting this request?",
        errApproveContractor: "Failed to route the request to the engineer.",
        errRejectContractor: "Failed to reject the request.",
        loading: "Loading...",
        loadError: "An error occurred while loading the requests.",
        noPending: "No pending requests.",
        noApproved: "No approved requests.",
        noRejected: "No rejected requests.",
        taskNo: "Task No.",
        employee: "Employee",
        discipline: "Discipline",
        activity: "Activity",
        revision: "Revision",
        fileLabel: "File",
        requestedAt: "Requested at",
        reviewedAt: "Reviewed at",
        viewFile: "View File",
        approve: "Approve",
        reject: "Reject",
        statusPending: "Pending",
        statusApproved: "Approved",
        statusRejected: "Rejected",
        missingClassification: "⚠️ Missing classification - review before approving",
        attachmentTag: "📎 Extra Attachment",
        download: "Download",
        downloadAttachments: "Download attachments",
        noRequestAttachments: "This request has no attachments.",
        downloadFailed: "Could not download the file. Please try again.",
        confirmApprove: "Confirm approving the file",
        confirmApproveEnd: "and updating the official link?",
        confirmApproveMissingClassification: "Warning: Discipline/Activity classification is missing for this request. Approve anyway?",
        confirmReject: "Confirm rejecting this file?",
        errUpdateRow: "Could not determine which row to update in the submittals table.",
        errUpdateLink: "Failed to update the official link.",
        errUpdateStatusAfterLink: "The official link was updated, but updating the request status failed.",
        errReject: "Failed to reject the request.",
        review: "Review",
        reviewModalTitle: "File Preview",
        reviewNoPreview: "Live preview isn't available for this file type. You can open it in a new tab instead.",
        reviewOpenInNewTab: "Open File",
        reviewClose: "Close",
        approvingInProgress: "Uploading the file to Google Drive and approving...",
        errDriveUpload: "Failed to upload the file to Google Drive. Please try again."
    }
};
window.registerDictionary(dictionary);

window.onLanguageChanged = function (lang) {
    currentLang = lang;
    render();
};

let currentTab = "pending";
let requests = [];

async function loadRequests() {
    document.getElementById('list').innerHTML = `<div class="empty-state" dir="auto">${dictionary[currentLang].loading}</div>`;
    const { data: rows, error } = await supabaseClient
        .from('upload_requests')
        .select('*')
        .order('requested_at', { ascending: false });

    if (error) {
        console.error(error);
        document.getElementById('list').innerHTML = `<div class="empty-state" dir="auto">${dictionary[currentLang].loadError}</div>`;
        return;
    }
    requests = rows || [];
    render();
}

function setTab(tab) {
    currentTab = tab;
    ['pending', 'approved', 'rejected', 'contractor', 'final'].forEach(t => {
        document.getElementById(`tab-${t}`).classList.toggle('active', t === tab);
    });
    render();
}

function showFinalApprovalTab() {
    if (window.currentUserRole === 'super_admin') {
        document.getElementById('tab-final').style.display = '';
        if (Routes.keyFor(location.href) === 'final-approval') setTab('final');
        finalLoadRequests();
    }
}
if (window.currentUserRole) queueMicrotask(showFinalApprovalTab);
else document.addEventListener('authguard:ready', showFinalApprovalTab, { once: true });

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

function isClassificationMissing(r) {
    return !r.discipline || !r.discipline.toString().trim() || !r.activity || !r.activity.toString().trim();
}

function render() {
    if (currentTab === 'contractor') { renderContractorTab(); return; }
    if (currentTab === 'final') { renderFinalTab(); return; }
    let filtered = requests.filter(r => r.status === currentTab);
    let listEl = document.getElementById('list');
    let t = dictionary[currentLang];

    if (filtered.length === 0) {
        let emptyMsg = currentTab === 'pending' ? t.noPending : currentTab === 'approved' ? t.noApproved : t.noRejected;
        listEl.innerHTML = `<div class="empty-state" dir="auto">${emptyMsg}</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(r => {
        let missing = isClassificationMissing(r);
        let classificationHtml = missing
            ? `<span class="classification-line missing">${t.missingClassification}</span>`
            : `<span class="classification-line">${t.discipline}: ${escapeHtml(r.discipline)} &nbsp;›&nbsp; ${t.activity}: ${escapeHtml(r.activity)}</span>`;
        let isAttachment = !r.column_target;
        let attachmentHtml = isAttachment
            ? `<span class="classification-line" style="background:var(--bg); color:var(--text-muted); margin-inline-start:6px;">${t.attachmentTag}</span>`
            : '';

        let viewActionHtml = `<button class="btn btn-review" onclick="reviewRequest(${r.id})"><i class="fa-solid fa-eye"></i> ${t.review}</button><button class="btn btn-review" onclick="downloadApprovedFile(${r.id})"><i class="fa-solid fa-download"></i> ${t.download}</button>`;

        return `
        <div class="request-card ${r.status}">
            <div class="request-top">
                <div>
                    <div class="request-title">${escapeHtml(r.task_title || r.task_key)}</div>
                    <div>${classificationHtml}${attachmentHtml}</div>
                    <div class="request-meta">
                        ${t.taskNo}: ${escapeHtml(r.raw_no || '-')} &nbsp;|&nbsp;
                        ${t.employee}: ${escapeHtml(r.employee || '-')} &nbsp;|&nbsp;
                        ${t.revision}: ${escapeHtml(r.revision_name)}<br>
                        ${t.fileLabel}: ${escapeHtml(r.file_name || '-')} &nbsp;|&nbsp;
                        ${t.requestedAt}: ${new Date(r.requested_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US')}
                        ${r.reviewed_at ? `<br>${t.reviewedAt}: ${new Date(r.reviewed_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US')}` : ''}
                    </div>
                </div>
                <span class="status-pill ${r.status}">${r.status === 'pending' ? t.statusPending : r.status === 'approved' ? t.statusApproved : t.statusRejected}</span>
            </div>
            <div class="actions">
                ${viewActionHtml}
                ${r.status === 'pending' ? `
                    <button class="btn btn-approve" onclick="approveRequest(${r.id})"><i class="fa-solid fa-check"></i> ${t.approve}</button>
                    <button class="btn btn-reject" onclick="rejectRequest(${r.id})"><i class="fa-solid fa-xmark"></i> ${t.reject}</button>
                ` : ''}
            </div>
        </div>
    `;
    }).join('');
}

function getFileExtensionApv(filename) {
    let parts = (filename || "").toString().trim().split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function getReviewEmbedSrc(fileName, fileLink) {
    let driveMatch = (fileLink || "").match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
        return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    let ext = getFileExtensionApv(fileName);
    if (ext === 'pdf') {
        return fileLink;
    }
    return null;
}

async function resolveFileLinkForDisplay(fileLink) {
    if (!fileLink || fileLink.indexOf('drive.google.com') !== -1) return fileLink;
    return await window.getAttachmentSignedUrl(fileLink, ATTACHMENTS_BUCKET, 3600);
}

async function reviewRequest(id) {
    let req = requests.find(r => r.id === id);
    if (!req) return;
    let t = dictionary[currentLang];

    document.getElementById('reviewModalTitle').textContent = `${t.reviewModalTitle}: ${req.file_name || ''}`;

    let displayLink = await resolveFileLinkForDisplay(req.file_link);
    let embedSrc = getReviewEmbedSrc(req.file_name, displayLink);
    let bodyEl = document.getElementById('reviewModalBody');

    if (embedSrc) {
        bodyEl.innerHTML = `<iframe src="${embedSrc}"></iframe>`;
    } else {
        bodyEl.innerHTML = `
            <div class="review-fallback">
                <div style="font-size:var(--fs-3xl); margin-bottom:10px;">📄</div>
                <div>${t.reviewNoPreview}</div>
            </div>
        `;
    }

    document.getElementById('reviewModalFooter').innerHTML = `
        <a class="btn btn-view" href="${displayLink}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-up-right-from-square"></i> ${t.reviewOpenInNewTab}</a>
        <button class="btn" style="background:var(--border); color:var(--text-main);" onclick="closeReviewModal()">${t.reviewClose}</button>
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

function reviewAttachment(id) { reviewRequest(id); }

async function downloadApprovedFile(id) {
    const { data, error } = await supabaseClient.functions.invoke('temporary-download', {
        body: { source_table: 'upload_requests', request_id: id }
    });
    if (error || !data?.url) {
        const key = await window.portalDownloadErrorKey(error, data);
        notify.error(() => T(key));
        return;
    }
    window.location.assign(data.url);
}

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

// تنزيل الملف الأساسي لطلب مقاول: source = 'contractor' (تبويب طلبات المقاولين) أو 'final' (الموافقة النهائية)
async function downloadContractorFile(id, source) {
    let t = dictionary[currentLang];
    let list = source === 'final' ? finalRequests : contractorRequests;
    let req = list.find(r => String(r.id) === String(id));
    if (!req) return;
    let link = (source === 'final' && req.final_file_link) || req.drive_file_url || req.file_link;
    if (!link) { notify.error(t.downloadFailed); return; }

    try {
        if (!/^https?:/i.test(link)) {
            // ملف في التخزين المؤقت: رابط موقّع قصير العمر وتنزيل مباشر
            let signed = await window.getAttachmentSignedUrl(link, ATTACHMENTS_BUCKET, 300);
            let resp = await fetch(signed);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            saveBlobAs(await resp.blob(), req.file_name);
            return;
        }
        // ملف على درايف: رابط تنزيل مؤقت من الدالة (بتتأكد من الصلاحية)
        const { data, error } = await supabaseClient.functions.invoke('contractor-download', {
            body: { request_id: id }
        });
        if (error || !data?.url) {
            const key = await window.portalDownloadErrorKey(error, data);
            notify.error(() => T(key));
            return;
        }
        window.location.assign(data.url);
    } catch (err) {
        console.error('downloadContractorFile error:', err);
        notify.error(t.downloadFailed);
    }
}

// تنزيل مرفقات المقاول الإضافية (الأدمن يقدر يقرأها من سياسات القاعدة)
async function downloadContractorAttachments(id) {
    let t = dictionary[currentLang];
    try {
        const { data: atts, error } = await supabaseClient
            .from('contractor_request_attachments')
            .select('file_name, file_path')
            .eq('request_id', id)
            .order('created_at', { ascending: true });
        if (error) throw error;
        if (!atts || !atts.length) { notify.error(t.noRequestAttachments); return; }
        let failed = 0;
        for (const att of atts) {
            try {
                const { data: signed, error: signErr } = await supabaseClient.storage
                    .from('contractor-request-attachments')
                    .createSignedUrl(att.file_path, 300, { download: att.file_name });
                if (signErr || !signed?.signedUrl) throw (signErr || new Error('no url'));
                const resp = await fetch(signed.signedUrl);
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                saveBlobAs(await resp.blob(), att.file_name);
                await new Promise(res => setTimeout(res, 400));
            } catch (e) {
                console.error('Attachment download failed:', att.file_name, e);
                failed++;
            }
        }
        if (failed) notify.error(t.downloadFailed);
    } catch (err) {
        console.error('downloadContractorAttachments error:', err);
        notify.error(t.downloadFailed);
    }
}

function closeReviewModal() {
    document.getElementById('reviewOverlay').classList.remove('active');
    document.getElementById('reviewModalBody').innerHTML = '';
}

function extractStoragePath(publicUrl) {
    let marker = `/storage/v1/object/public/${ATTACHMENTS_BUCKET}/`;
    let idx = (publicUrl || "").indexOf(marker);
    if (idx === -1) return publicUrl || null;
    return decodeURIComponent(publicUrl.substring(idx + marker.length));
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        let reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function uploadAttachmentToDrive(req) {
    let fetchLink = await resolveFileLinkForDisplay(req.file_link);
    let response = await fetch(fetchLink);
    if (!response.ok) throw new Error("تعذر تحميل الملف من التخزين المؤقت.");
    let blob = await response.blob();
    let base64 = await blobToBase64(blob);

    let uploadResponse = await fetch(GOOGLE_SCRIPT_UPLOAD_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
            filename: req.file_name,
            mimeType: blob.type || "application/octet-stream",
            data: base64,
            companyName: window.getCompanyName(req.project_id),
            taskNo: req.task_key,
            revName: req.revision_name,
            notify: false,
            taskTitle: req.task_title,
            employee: req.employee,
            discipline: req.discipline,
            activity: req.activity
        })
    });

    let result = await uploadResponse.json();
    if (!result.url) throw new Error(result.error || "فشل رفع الملف على جوجل درايف.");
    return result.url;
}

async function deleteFromAttachmentsStorage(publicUrl) {
    let path = extractStoragePath(publicUrl);
    if (!path) return;
    try {
        await supabaseClient.storage.from(ATTACHMENTS_BUCKET).remove([path]);
    } catch (e) {
        console.warn('Could not clean up storage file:', e);
    }
}

async function approveRequest(id) {
    let req = requests.find(r => r.id === id);
    if (!req) return;
    let t = dictionary[currentLang];

    if (isClassificationMissing(req)) {
        if (!(await notify.confirm(t.confirmApproveMissingClassification))) return;
    } else {
        if (!(await notify.confirm(`${t.confirmApprove} "${req.file_name}" ${t.confirmApproveEnd}`))) return;
    }

    let originalStorageUrl = req.file_link;
    let listEl = document.getElementById('list');

    let finalFileLink = req.file_link;
    if (!req.column_target) {
        closeReviewModal();
        listEl.style.opacity = '0.6';
        try {
            finalFileLink = await uploadAttachmentToDrive(req);
        } catch (e) {
            console.error(e);
            notify.error(t.errDriveUpload);
            listEl.style.opacity = '1';
            return;
        }
    }

    if (req.column_target) {
        // column_target is one of: link, link_1, link_2, link_3
        // Derive the matching suffix so we also stamp the code + received_on
        // for that same revision slot - previously only the file link was
        // saved here, which is why the reviewer's code never showed up on
        // the submittals table and had to be typed in again by hand.
        let suffix = req.column_target === 'link' ? '' : req.column_target.replace('link', '');
        let today = new Date().toISOString().slice(0, 10);
        let submittalPayload = { [req.column_target]: finalFileLink };
        submittalPayload['code' + suffix] = req.code || null;
        submittalPayload['received_on' + suffix] = today;

        let updateQuery = supabaseClient
            .from('submittals')
            .update(submittalPayload);

        if (req.raw_no && req.raw_no !== '-') {
            updateQuery = updateQuery.eq('no', req.raw_no);
        } else if (req.task_title) {
            updateQuery = updateQuery.eq('title', req.task_title);
        } else {
            notify.error(t.errUpdateRow);
            listEl.style.opacity = '1';
            return;
        }

        const { error: updateError } = await updateQuery;
        if (updateError) {
            console.error(updateError);
            notify.error(t.errUpdateLink);
            listEl.style.opacity = '1';
            return;
        }
    }

    const { error: statusError } = await supabaseClient
        .from('upload_requests')
        .update({ status: 'approved', reviewed_at: new Date().toISOString(), file_link: finalFileLink })
        .eq('id', id);

    if (statusError) {
        console.error(statusError);
        notify.error(t.errUpdateStatusAfterLink);
        listEl.style.opacity = '1';
        return;
    }

    if (!req.column_target) {
        deleteFromAttachmentsStorage(originalStorageUrl);
    }

    listEl.style.opacity = '1';
    loadRequests();
}

async function rejectRequest(id) {
    let req = requests.find(r => r.id === id);
    let t = dictionary[currentLang];
    if (!(await notify.confirm(t.confirmReject))) return;

    const { error } = await supabaseClient
        .from('upload_requests')
        .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
        .eq('id', id);

    if (error) {
        console.error(error);
        notify.error(t.errReject);
        return;
    }

    if (req && !req.column_target) {
        deleteFromAttachmentsStorage(req.file_link);
    }

    closeReviewModal();
    loadRequests();
}

const FINAL_CODE_LABELS = { A: 'Approved', B: 'Approved as Noted', C: 'Rejected' };
const FINAL_REVISION_SLOTS = ['', '_1', '_2', '_3'];

let finalRequests = [];

function finalOpenLock(msg) {
    document.getElementById('lockMsg').textContent = msg;
    document.getElementById('lockOverlay').classList.add('active');
}
function finalCloseLock() {
    document.getElementById('lockOverlay').classList.remove('active');
}

function finalSlotLabel(slot) {
    return 'R0' + (slot === '' ? '0' : slot.replace('_', ''));
}

async function finalLoadRequests() {
    const { data, error } = await supabaseClient
        .from('contractor_requests')
        .select('*')
        .is('deleted_at', null)
        .eq('status', 'pending_final_admin')
        .order('engineer_reviewed_at', { ascending: true });

    if (error) {
        console.error('finalLoadRequests error:', error);
        finalRequests = [];
    } else {
        finalRequests = data || [];
    }

    updateFinalBadge();
    if (currentTab === 'final') render();
}

function updateFinalBadge() {
    let badge = document.getElementById('finalNavBadge');
    if (!badge) return;
    badge.textContent = finalRequests.length;
    badge.style.display = finalRequests.length > 0 ? 'inline-flex' : 'none';
}

function renderFinalTab() {
    let listEl = document.getElementById('list');
    let t = dictionary[currentLang];
    let locale = currentLang === 'ar' ? 'ar-EG' : 'en-US';

    if (finalRequests.length === 0) {
        listEl.innerHTML = `<div class="empty-state" dir="auto">${t.finalEmpty}</div>`;
        return;
    }

    listEl.innerHTML = finalRequests.map(r => `
        <div class="req-card">
            <div class="req-top">
                <div>
                    <div class="req-title">${escapeHtml(r.title)}${r.submittal_no ? ' - ' + escapeHtml(r.submittal_no) : ''}</div>
                    <div class="req-meta">
                        ${t.finalDiscipline}: ${escapeHtml(r.discipline)} &nbsp;|&nbsp; ${t.finalEngineer}: ${escapeHtml(r.engineer_username || '-')} &nbsp;|&nbsp; ${t.finalContractor}: ${escapeHtml(r.contractor_name || r.contractor_username || '-')}<br>
                        ${t.finalSentAt}: ${r.engineer_reviewed_at ? new Date(r.engineer_reviewed_at).toLocaleString(locale) : '-'}<br>
                        ${t.finalCode}: <span class="code-pill">${escapeHtml(r.code || '-')}</span> ${escapeHtml(FINAL_CODE_LABELS[r.code] || '')}
                        ${r.engineer_comment ? `<br>${t.finalEngComment}: ${escapeHtml(r.engineer_comment)}` : ''}
                    </div>
                </div>
            </div>
            <div class="actions-row">
                <button class="btn btn-view" onclick="finalReviewRequest(${r.id})">
                    <i class="fa-solid fa-eye"></i> ${t.finalPreview}
                </button>
                <button class="btn btn-review" onclick="downloadContractorFile(${r.id}, 'final')">
                    <i class="fa-solid fa-download"></i> ${t.download}
                </button>
                <button class="btn btn-review" onclick="downloadContractorAttachments(${r.id})">
                    <i class="fa-solid fa-paperclip"></i> ${t.downloadAttachments}
                </button>
                <button class="btn btn-reject" onclick="finalRejectRequest(${r.id})">
                    <i class="fa-solid fa-xmark"></i> ${t.finalReturn}
                </button>
                <button class="btn btn-approve" onclick="finalApproveRequest(${r.id})">
                    <i class="fa-solid fa-check-double"></i> ${t.finalApprove}
                </button>
            </div>
        </div>
    `).join('');
}

async function finalReviewRequest(id) {
    let req = finalRequests.find(r => r.id === id);
    if (!req) return;

    let fileLink = req.final_file_link || req.file_link;
    document.getElementById('reviewModalTitle').textContent = `معاينة: ${req.title || ''}`;
    let displayLink = await resolveFileLinkForDisplay(fileLink);
    let bodyEl = document.getElementById('reviewModalBody');

    if (displayLink) {
        bodyEl.innerHTML = `<iframe src="${displayLink}"></iframe>`;
    } else {
        bodyEl.innerHTML = `<div class="review-fallback">مفيش نسخة متاحة للمعاينة.</div>`;
    }

    document.getElementById('reviewModalFooter').innerHTML = `
        <a class="btn btn-view" href="${displayLink}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-up-right-from-square"></i> فتح في تاب جديد</a>
        <button class="btn" style="background:var(--border); color:var(--text-main);" onclick="closeReviewModal()">إغلاق</button>
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

async function finalApproveRequest(id) {
    let req = finalRequests.find(r => r.id === id);
    if (!req) return;
    if (!(await notify.confirm('تأكيد الاعتماد النهائي وإرسال الملف على جوجل درايف؟'))) return;

    finalOpenLock('جاري الاعتماد...');
    try {
        // إنشاء/تحديث الـ submittal وتحويل الحالة لـ completed بيتم في دالة واحدة على الخادم
        const { data: finalized, error: finalizeError } = await supabaseClient
            .rpc('finalize_contractor_request', { p_request_id: id });
        if (finalizeError) throw finalizeError;
        const newSubmittalId = finalized && finalized.submittal_id;
        const linkColumn = finalized && finalized.link_column;

        finalRequests = finalRequests.filter(r => r.id !== id);
        updateFinalBadge();
        renderFinalTab();

        finalOpenLock('جاري رفع الملف على جوجل درايف...');
        let driveUploadOk = await finalPushFileToDriveInBackground(req, newSubmittalId, linkColumn, id);
        finalCloseLock();

        if (!driveUploadOk) {
            notify.error('تم الاعتماد، لكن حصل خطأ أثناء رفع الملف على جوجل درايف. راجع الطلب وحاول تاني.');
        }
    } catch (err) {
        console.error('finalApproveRequest error:', err);
        notify.error(err.message || 'حدث خطأ أثناء الاعتماد.');
        finalCloseLock();
    }
}

async function finalPushFileToDriveInBackground(req, newSubmittalId, linkColumn, requestId) {
    try {
        let fileLinkToUpload = req.final_file_link || req.file_link;
        let fetchLink = await resolveFileLinkForDisplay(fileLinkToUpload);
        let response = await fetch(fetchLink);
        if (!response.ok) throw new Error('تعذر تحميل الملف النهائي من التخزين المؤقت.');
        let blob = await response.blob();
        let base64 = await blobToBase64(blob);

        let uploadResponse = await fetch(GOOGLE_SCRIPT_UPLOAD_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify({
                filename: req.file_name,
                mimeType: blob.type || "application/pdf",
                data: base64,
                companyName: window.getCompanyName(req.project_id),
                taskNo: req.submittal_no || req.title,
                revName: "Original",
                notify: false,
                taskTitle: req.title,
                employee: req.engineer_username,
                discipline: req.discipline,
                activity: req.activity
            })
        });
        let result = await uploadResponse.json();
        if (!result.url) throw new Error(result.error || 'فشل رفع الملف على جوجل درايف.');
        let driveUrl = result.url;

        const { error: submittalUpdateError } = await supabaseClient
            .from('submittals')
            .update({ [linkColumn]: driveUrl })
            .eq('id', newSubmittalId);
        if (submittalUpdateError) console.error('Could not update submittals link column:', submittalUpdateError);

        const { error: reqUpdateError } = await supabaseClient
            .rpc('mark_contractor_drive_upload', { p_request_id: requestId, p_status: 'done', p_drive_url: driveUrl });
        if (reqUpdateError) console.error('Could not update contractor_requests.file_link:', reqUpdateError);

        deleteFromAttachmentsStorage(req.file_link);
        if (req.final_file_link) deleteFromAttachmentsStorage(req.final_file_link);
        return true;
    } catch (err) {
        console.error('Background Drive upload failed:', err);
        await supabaseClient
            .rpc('mark_contractor_drive_upload', { p_request_id: requestId, p_status: 'failed', p_drive_url: null });
        return false;
    }
}

async function finalRejectRequest(id) {
    let req = finalRequests.find(r => r.id === id);
    if (!req) return;

    let note = await notify.prompt('يرجى كتابة سبب الرفض ليصل إلى المهندس:');
    if (note === null) return;
    note = note.trim();
    if (!note) { notify.error('يجب كتابة سبب الرفض.'); return; }

    finalOpenLock('جاري الإرسال للمهندس...');
    try {
        const { error } = await supabaseClient
            .rpc('return_contractor_request_to_engineer', { p_request_id: id, p_note: note });
        if (error) throw error;

        finalRequests = finalRequests.filter(r => r.id !== id);
        updateFinalBadge();
        renderFinalTab();
    } catch (err) {
        console.error('finalRejectRequest error:', err);
        notify.error(err.message || 'حدث خطأ أثناء الرفض.');
    } finally {
        finalCloseLock();
    }
}

window.loadFinalApprovalRequests = finalLoadRequests;

let contractorRequests = [];
let contractorEngineers = [];

async function loadContractorEngineers() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('profiles')
            .select('id, username')
            .eq('is_engineer', true);
        if (error) throw error;
        contractorEngineers = rows || [];
        contractorEngineers.sort((a, b) => (a.username || '').localeCompare(b.username || ''));
    } catch (err) {
        console.error('Error loading engineers:', err);
    }
}

async function loadContractorRequests() {
    try {
        const { data: rows, error } = await supabaseClient
            .from('contractor_requests')
            .select('*')
            .is('deleted_at', null)
            .order('requested_at', { ascending: false });
        if (error) throw error;
        contractorRequests = rows || [];

        let pendingCount = contractorRequests.filter(r => r.status === 'pending_admin').length;
        let badge = document.getElementById('contractorNavBadge');
        if (badge) {
            badge.textContent = pendingCount > 99 ? '99+' : String(pendingCount);
            badge.style.display = pendingCount > 0 ? 'inline-flex' : 'none';
        }

        if (currentTab === 'contractor') render();
    } catch (err) {
        console.error('Error loading contractor requests:', err);
    }
}

function contractorStatusLabel(status, t) {
    switch (status) {
        case 'pending_admin': return t.statusPendingAdmin;
        case 'pending_engineer': return t.statusPendingEngineer;
        case 'completed': return t.statusCompleted;
        case 'rejected_admin': return t.statusRejectedAdmin;
        case 'rejected_engineer': return t.statusRejectedEngineer;
        default: return status;
    }
}

function renderContractorTab() {
    let listEl = document.getElementById('list');
    let t = dictionary[currentLang];

    if (contractorRequests.length === 0) {
        listEl.innerHTML = `<div class="empty-state" dir="auto">${t.noContractorPending}</div>`;
        return;
    }

    listEl.innerHTML = contractorRequests.map(r => {
        let engineerOptions = contractorEngineers.map(e =>
            `<option value="${escapeHtml(e.id)}" ${e.id === r.engineer_id ? 'selected' : ''}>${escapeHtml(e.username)}</option>`
        ).join('');

        let isPending = r.status === 'pending_admin';
        let statusClass = isPending ? 'pending' : (r.status === 'completed' ? 'approved' : (r.status.indexOf('rejected') !== -1 ? 'rejected' : 'pending'));

        return `
        <div class="request-card ${statusClass}">
            <div class="request-top">
                <div>
                    <div class="request-title">${escapeHtml(r.title)}${r.submittal_no ? ' - ' + escapeHtml(r.submittal_no) : ''}</div>
                    <span class="classification-line">${t.discipline}: ${escapeHtml(r.discipline)}${r.activity ? ` &nbsp;›&nbsp; ${t.activity}: ${escapeHtml(r.activity)}` : ''}</span>
                    <div class="request-meta">
                        ${t.contractorName}: ${escapeHtml(r.contractor_username || '-')} &nbsp;|&nbsp;
                        ${t.companyLabel}: ${escapeHtml(r.company_name || '-')} &nbsp;|&nbsp;
                        ${t.fileLabel}: ${escapeHtml(r.file_name || '-')} &nbsp;|&nbsp;
                        ${t.requestedAt}: ${new Date(r.requested_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US')}
                    </div>
                    ${r.notes ? `<div class="request-meta"><b>${t.notesLabel}:</b> ${escapeHtml(r.notes)}</div>` : ''}
                    <div class="request-meta" style="margin-top:8px;">
                        <b>${t.engineerOverride}:</b>
                        <select id="eng-override-${r.id}" ${isPending ? '' : 'disabled'} style="padding:4px 8px; border-radius:6px; border:1px solid var(--border);">
                            ${engineerOptions}
                        </select>
                    </div>
                </div>
                <span class="status-pill ${statusClass}">${contractorStatusLabel(r.status, t)}</span>
            </div>
            <div class="actions">
                <button class="btn btn-review" onclick="reviewContractorRequest(${r.id})"><i class="fa-solid fa-eye"></i> ${t.review}</button>
                <button class="btn btn-review" onclick="downloadContractorFile(${r.id}, 'contractor')"><i class="fa-solid fa-download"></i> ${t.download}</button>
                <button class="btn btn-review" onclick="downloadContractorAttachments(${r.id})"><i class="fa-solid fa-paperclip"></i> ${t.downloadAttachments}</button>
                ${isPending ? `
                    <button class="btn btn-approve" onclick="approveContractorRequest(${r.id})"><i class="fa-solid fa-check"></i> ${t.approve}</button>
                    <button class="btn btn-reject" onclick="rejectContractorRequest(${r.id})"><i class="fa-solid fa-xmark"></i> ${t.reject}</button>
                ` : ''}
            </div>
        </div>
        `;
    }).join('');
}

async function reviewContractorRequest(id) {
    let req = contractorRequests.find(r => r.id === id);
    if (!req) return;
    let t = dictionary[currentLang];

    // أول ما الأدمن يفتح المراجعة بنسجّل إن المراجعة بدأت (بعدها المقاول ما يقدرش يعدّل الريكوست مباشرة)
    if (req.status === 'pending_admin') {
        supabaseClient.rpc('begin_contractor_request_review', { p_request_id: id })
            .then(function (r) { if (r.error) console.warn('begin review:', r.error.message); });
    }

    document.getElementById('reviewModalTitle').textContent = `${t.reviewModalTitle}: ${req.file_name || ''}`;

    let displayLink = await resolveFileLinkForDisplay(req.file_link);
    let embedSrc = getReviewEmbedSrc(req.file_name, displayLink);
    let bodyEl = document.getElementById('reviewModalBody');

    if (embedSrc) {
        bodyEl.innerHTML = `<iframe src="${embedSrc}"></iframe>`;
    } else {
        bodyEl.innerHTML = `
            <div class="review-fallback">
                <div style="font-size:var(--fs-3xl); margin-bottom:10px;">📄</div>
                <div>${t.reviewNoPreview}</div>
            </div>
        `;
    }

    document.getElementById('reviewModalFooter').innerHTML = `
        <a class="btn btn-view" href="${displayLink}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-up-right-from-square"></i> ${t.reviewOpenInNewTab}</a>
        <button class="btn" style="background:var(--border); color:var(--text-main);" onclick="closeReviewModal()">${t.reviewClose}</button>
    `;

    document.getElementById('reviewOverlay').classList.add('active');
}

async function approveContractorRequest(id) {
    let req = contractorRequests.find(r => r.id === id);
    if (!req) return;
    let t = dictionary[currentLang];

    if (!(await notify.confirm(t.confirmApproveContractor))) return;

    let overrideSelect = document.getElementById(`eng-override-${id}`);
    let chosenEngineerId = overrideSelect ? overrideSelect.value : req.engineer_id;
    const { error } = await supabaseClient
        .rpc('approve_contractor_request', { p_request_id: id, p_engineer_id: chosenEngineerId });

    if (error) {
        console.error(error);
        notify.error(t.errApproveContractor);
        return;
    }

    closeReviewModal();
    loadContractorRequests();
}

async function rejectContractorRequest(id) {
    let t = dictionary[currentLang];
    // سبب الرفض إجباري (الدالة على الخادم بترفض من غيره) وبيظهر للمقاول
    let note = await notify.prompt(currentLang === 'ar' ? 'اكتب سبب الرفض (هيوصل للمقاول):' : 'Write the rejection reason (the contractor will see it):');
    if (note === null) return;
    note = String(note).trim();
    if (!note) { notify.error(currentLang === 'ar' ? 'لازم تكتب سبب الرفض.' : 'A rejection reason is required.'); return; }

    const { error } = await supabaseClient
        .rpc('reject_contractor_request', { p_request_id: id, p_note: note });

    if (error) {
        console.error(error);
        notify.error(t.errRejectContractor);
        return;
    }

    closeReviewModal();
    loadContractorRequests();
}

loadRequests();
loadContractorEngineers().then(loadContractorRequests);
