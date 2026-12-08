const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const client = window.__guardClient;

// ---------- Performance snapshot data ----------
// Keep the live/saved performance snapshot available for report saving and
// pass that exact snapshot to performance.html when building the print copy.
function perfFmtNum(n, dec) {
  if (n === null || n === undefined) return '-';
  return portalFormatNumber(n, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
function perfFmtDate(d) {
  return portalFormatDate(d, { day: '2-digit', month: '2-digit', year: 'numeric' }) || '-';
}

function destroyPerfChart(canvasId) {
  if (perfChartInstances[canvasId]) {
    perfChartInstances[canvasId].destroy();
    delete perfChartInstances[canvasId];
  }
}

function perfDrawSpiGauge(spi) {
  destroyPerfChart('perfSpiGauge');
  const ctx = document.getElementById('perfSpiGauge').getContext('2d');
  perfChartInstances['perfSpiGauge'] = new Chart(ctx, {
    type: 'doughnut',
    data: { datasets: [{ data: [40, 20, 40], backgroundColor: ['#ef4444', '#f59e0b', '#10b981'], borderWidth: 0, circumference: 180, rotation: 270 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { display: false }, tooltip: { enabled: false } }, animation: false }
  });
  document.getElementById('perfSpiValue').textContent = 'SPI = ' + Number(spi).toFixed(2);
}

function perfRenderWeeklyTable(rows) {
  const tbody = document.querySelector('#perfWeeklyTable tbody');
  tbody.innerHTML = '';
  rows.forEach(r => {
    const variance = (r.actual - r.plan);
    const up = variance >= 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.week}</td>
      <td style="color:var(--blue-600);font-weight:700;">${r.actual.toFixed(2)}%</td>
      <td style="color:var(--green);font-weight:700;">${r.plan.toFixed(2)}%</td>
      <td class="${up ? 'var-up' : 'var-down'}">${up ? '▲' : '▼'} ${Math.abs(variance).toFixed(2)}%</td>
    `;
    tbody.appendChild(tr);
  });
}

function perfRenderPlannedActualChart(rows) {
  destroyPerfChart('perfPlannedActualChart');
  const ctx = document.getElementById('perfPlannedActualChart').getContext('2d');
  perfChartInstances['perfPlannedActualChart'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.plannedThisPeriod'), data: rows.map(r => r.plan), backgroundColor: '#10b981', barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actualThisPeriod'), data: rows.map(r => r.actual), backgroundColor: '#1e40af', barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, animation: false, scales: { y: { display: false }, x: { grid: { display: false } } } }
  });
}

function perfRenderScurve(rows) {
  destroyPerfChart('perfScurveChart');
  const ctx = document.getElementById('perfScurveChart').getContext('2d');
  perfChartInstances['perfScurveChart'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.plannedValueCost'), data: rows.map(r => r.planned_cost), backgroundColor: '#10b981', barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actualValueCost'), data: rows.map(r => r.actual_cost), backgroundColor: '#1e40af', barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 12 } } } },
      scales: { y: { ticks: { font: { size: 12 } } }, x: { ticks: { font: { size: 12 }, maxRotation: 90, minRotation: 90 } } }
    }
  });
}

function perfRenderManpower(rows) {
  destroyPerfChart('perfManpowerChart');
  const ctx = document.getElementById('perfManpowerChart').getContext('2d');
  perfChartInstances['perfManpowerChart'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.planned'), data: rows.map(r => r.planned), backgroundColor: '#10b981', barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actual'), data: rows.map(r => r.actual), backgroundColor: '#1e40af', barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 12 } } } },
      scales: { y: { ticks: { font: { size: 12 } } }, x: { ticks: { font: { size: 12 }, maxRotation: 90, minRotation: 90 } } }
    }
  });
}

// Pure fetch — talks to Supabase only, no DOM/chart work. Used both for the
// initial live load and to grab a fresh snapshot right before Save.
async function fetchPerfData() {
  const { data, error } = await client.from('project_performance').select('*').eq('id', ((window.getSelectedCompanyId && window.getSelectedCompanyId()) || 1)).single();
  if (error) throw error;
  if (!data) throw new Error('no data');
  return data;
}

// Pure render — takes a plain data object (either freshly fetched from
// Supabase, or a frozen performance_snapshot pulled back out of a saved
// weekly_reports row) and paints the whole embedded dashboard + its charts.
// Never touches the network itself, so it can be called as many times as
// needed (report switch, save, print) without re-querying Supabase.
let displayedPerformanceData;
function perfFormatPeople(count) {
  return count == null ? '-' : T(count === 1 ? 'performance.person' : 'performance.people', { count: perfFmtNum(count) });
}
document.addEventListener('portal:languagechange', () => {
  if (displayedPerformanceData) applyPerfData(displayedPerformanceData);
});
function applyPerfData(data, drawCharts = false) {
  displayedPerformanceData = data;
  if (!data) return;

  document.getElementById('perfLoadingMsg').style.display = 'none';
  document.getElementById('perfDashboard').style.display = 'block';

  document.getElementById('perfValNoVat').textContent = perfFmtNum(data.contract_value_no_vat, 2);
  document.getElementById('perfValVat').textContent = perfFmtNum(data.contract_value_vat, 2);
  document.getElementById('perfValChangeOrder').textContent = data.approved_change_order || '-';
  document.getElementById('perfValPhase1').textContent = perfFmtDate(data.contract_finish_phase1);
  document.getElementById('perfValEot').textContent = perfFmtDate(data.finish_date_after_eot);
  document.getElementById('perfValExpected').textContent = perfFmtDate(data.expected_finish_date);

  const weekly = data.weekly_table || [];
  perfRenderWeeklyTable(weekly);
  if (drawCharts) {
    const latest = weekly[weekly.length - 1] || { actual: 0, plan: 0 };
    perfRenderPlannedActualChart(weekly);
    perfDrawDonutGauge('perfActualGauge', latest.actual, '#1e40af');
    perfDrawDonutGauge('perfPlannedGauge', latest.plan, '#10b981');
    perfDrawSpiGauge(data.spi ?? 0);
    perfRenderScurve(data.scurve_data || []);
    perfRenderManpower(data.manpower_data || []);
  }

  document.getElementById('perfManpowerPlanned').textContent = data.manpower_planned ?? '-';
  document.getElementById('perfManpowerPlannedTag').textContent = perfFormatPeople(data.manpower_planned);
  document.getElementById('perfManpowerActual').textContent = data.manpower_actual ?? '-';
  document.getElementById('perfManpowerActualTag').textContent = perfFormatPeople(data.manpower_actual);

  const ev = data.cash_flow_ev ?? 0, ai = data.cash_flow_ai ?? 0, pv = data.cash_flow_pv ?? 0;
  document.getElementById('perfCfEv1').textContent = T('performance.currency', { amount: perfFmtNum(ev) });
  document.getElementById('perfCfEv2').textContent = T('performance.currency', { amount: perfFmtNum(ev) });
  document.getElementById('perfCfAi').textContent = T('performance.currency', { amount: perfFmtNum(ai) });
  document.getElementById('perfCfPv').textContent = T('performance.currency', { amount: perfFmtNum(pv) });
  const varAiEv = ai - ev, varEvPv = ev - pv;
  document.getElementById('perfCfVarAiEv').textContent = T('performance.currency', { amount: perfFmtNum(varAiEv) });
  document.getElementById('perfCfVarEvPv').textContent = T('performance.currency', { amount: perfFmtNum(varEvPv) });
}

// Initial page load: fetch live data once, remember it in perfLiveData, and
// show it (nothing has been selected/frozen yet, so live is the right
// default for a brand-new report). Any report the user then opens that has
// its own performance_snapshot will override this via applyPerfData() —
// see onSelectReport() below.
async function loadPerformanceDashboard() {
  try {
    const data = await fetchPerfData();
    perfLiveData = data;
    if (!perfSnapshotData) applyPerfData(data);
  } catch (e) {

    document.getElementById('perfLoadingMsg').setAttribute('data-i18n', 'performance.loadError');
    console.error('[perf-embed] load failed', e);
  }
}

// Start the snapshot fetch now. Build the offscreen charts only when printing.
const stopInitialPerformanceLoading = window.PageLoader?.start();
let perfDashboardReadyPromise = loadPerformanceDashboard().finally(() => stopInitialPerformanceLoading?.());


let perfLiveData = null;
let perfSnapshotData = null;
let perfChartInstances = {}; // canvasId -> Chart.js instance

window.registerDictionary({
  ar: {
    navReportView: 'عرض التقرير',
    btnPrintTop: 'طباعة التقرير الكامل',
    viewOnlyBanner: '👁️ أنت في وضع العرض فقط — التعديل والحفظ متاحين فقط لحساب السوبر أدمن',
    accessDeniedTitle: 'هذه الصفحة متاحة فقط للسوبر أدمن والأدمن',
    accessDeniedSub: 'جاري تحويلك للصفحة الرئيسية...',
    savedReportsTitle: 'التقارير المحفوظة',
    chooseReport: 'اختر تقرير محفوظ',
    newReportOption: '-- تقرير جديد --',
    newReportBtn: 'تقرير جديد',
    deleteReportBtn: 'حذف التقرير', confirmDeleteReport: 'هل أنت متأكدة إنك عايزة تحذفي هذا التقرير؟ لا يمكن التراجع عن هذا الإجراء.',
    deleteSuccess: 'تم حذف التقرير بنجاح.', deleteErr: 'تعذر حذف التقرير. حاولي مرة أخرى.', noReportSelectedToDelete: 'اختاري تقرير محفوظ الأول عشان تقدري تحذفيه.',
    pageOrderTitle: 'ترتيب صفحات التقرير عند الطباعة',
    reportInfoTitle: 'بيانات التقرير',
    reportNoLabel: 'رقم التقرير الأسبوعي',
    reportNoPlaceholder: 'مثال: 02',
    periodFromLabel: 'من تاريخ',
    periodToLabel: 'إلى تاريخ',
    worksDoneTitle: 'الأعمال المنفذة بالموقع خلال الأسبوع',
    addWorkBtn: '+ إضافة عمل',
    photosTitle: 'صور تقدم الأعمال بالموقع',
    btnPrintFull: 'طباعة التقرير الكامل',
    btnSaveReport: '💾 حفظ التقرير (بكلمة المرور)',
    printPreparing: 'جاري تجهيز التقرير الكامل للطباعة...',
    catPlaceholder: 'القسم (مثال: Civil Works)',
    activityPlaceholder: 'الفعالية / العمل المنفذ',
    locationPlaceholder: 'الموقع',
    defaultLocation: 'General Site',
    captionPlaceholder: 'وصف الصورة',
    addPhoto: 'إضافة صورة',
    pageLabelPerformance: '📊 Performance Dashboard',
    pageLabelRegister: '⚠️ Issues & Risks Register',
    pageLabelSummary: '📋 Submittals Summary',
    pageLabelWork: '📝 الأعمال والصور (هذا التقرير)',
    loadingReport: 'جاري التحميل...',
    saving: 'جاري الحفظ...',
    savedOk: '✅ تم الحفظ بنجاح',
    saveErr: '❌ خطأ أثناء الحفظ: ',
    loadErr: '❌ تعذر تحميل التقرير',
    saveOnlySuperAdmin: '❌ الحفظ متاح فقط لحساب السوبر أدمن',
    needReportNo: '❌ من فضلك اكتب رقم التقرير',
    reportOptionLabel: 'تقرير رقم',
    lastSaved: 'آخر تقرير محفوظ: رقم',
    noSavedReports: 'لا يوجد تقارير محفوظة بعد',
    loadListErr: 'تعذر تحميل قائمة التقارير — تأكد من إنشاء جدول weekly_reports في Supabase',
    noWorksAdded: 'لا توجد أعمال مضافة.'
  },
  en: {
    navReportView: 'View Report',
    btnPrintTop: 'Print Full Report',
    viewOnlyBanner: '👁️ You are in view-only mode — editing and saving are available to the super admin account only',
    accessDeniedTitle: 'This page is available to the super admin and admin accounts only',
    accessDeniedSub: 'Redirecting you to the home page...',
    savedReportsTitle: 'Saved Reports',
    chooseReport: 'Choose a saved report',
    newReportOption: '-- New report --',
    newReportBtn: 'New Report',
    deleteReportBtn: 'Delete Report', confirmDeleteReport: 'Are you sure you want to delete this report? This action cannot be undone.',
    deleteSuccess: 'Report deleted successfully.', deleteErr: 'Could not delete the report. Please try again.', noReportSelectedToDelete: 'Choose a saved report first to delete it.',
    pageOrderTitle: 'Report Pages Print Order',
    reportInfoTitle: 'Report Details',
    reportNoLabel: 'Weekly Report No.',
    reportNoPlaceholder: 'e.g. 02',
    periodFromLabel: 'From date',
    periodToLabel: 'To date',
    worksDoneTitle: 'Site Works Completed This Week',
    addWorkBtn: '+ Add Work',
    photosTitle: 'Site Progress Photos',
    btnPrintFull: 'Print Full Report',
    btnSaveReport: '💾 Save Report (password required)',
    printPreparing: 'Preparing the full report for print...',
    catPlaceholder: 'Category (e.g. Civil Works)',
    activityPlaceholder: 'Activity / Work Performed',
    locationPlaceholder: 'Location',
    defaultLocation: 'General Site',
    captionPlaceholder: 'Photo caption',
    addPhoto: 'Add Photo',
    pageLabelPerformance: '📊 Performance Dashboard',
    pageLabelRegister: '⚠️ Issues & Risks Register',
    pageLabelSummary: '📋 Submittals Summary',
    pageLabelWork: '📝 Work & Photos (this report)',
    loadingReport: 'Loading...',
    saving: 'Saving...',
    savedOk: '✅ Saved successfully',
    saveErr: '❌ Error while saving: ',
    loadErr: '❌ Could not load the report',
    saveOnlySuperAdmin: '❌ Saving is available to the super admin account only',
    needReportNo: '❌ Please enter the report number',
    reportOptionLabel: 'Report No.',
    lastSaved: 'Last saved report: No.',
    noSavedReports: 'No saved reports yet',
    loadListErr: 'Could not load the reports list — make sure the weekly_reports table exists in Supabase',
    noWorksAdded: 'No works added yet.'
  }
});

let currentReportId = null; // null = new report
let photos = []; // {caption, dataUrl}
let allReports = [];

// ---------- Performance dashboard: live vs frozen (saved-in-report) data ----------
// perfLiveData   = latest data actually fetched from project_performance (Supabase).
// perfSnapshotData = the frozen snapshot stored inside the currently loaded report's
//                     own row (weekly_reports.performance_snapshot), if any.
// Whenever a report is loaded, printed, or saved we prefer perfSnapshotData over
// perfLiveData so old reports always show the numbers as they were *at save time*,
// not whatever the live dashboard shows today.

// ---------- Permissions: page is open to everyone (any logged-in role); ----------
// ---------- editing/saving/deleting requires re-entering YOUR OWN account ----------
// ---------- password, verified by Supabase Auth (see auth-guard.js).     ----------
// SECURITY FIX (Aug 2026): this used to be one shared password
// ('2662002') hardcoded in plain text right here, visible to anyone who
// viewed this file's source on the public GitHub repo - effectively a
// master key to edit/delete every weekly report. It's been replaced with
// window.reauthPassword(), which re-checks the CURRENT LOGGED-IN USER's
// own password against Supabase Auth (never reads or stores the password
// itself), and additionally requires that user to hold an editor role
// (window.canEditDashboard, set by auth-guard.js from the server-side
// `profiles` table) - so a "limited"/"no_files" account can't unlock
// editing even with a correct password.
window.isSuperAdmin = false; // "isSuperAdmin" here now just means "edit mode unlocked"

function applyPermissions() {
  // No role check / redirect anymore — every logged-in role can open and
  // view this page. Editing is gated separately by the password prompt
  // (see unlockEditMode / checkEditPassword below), not by role.
  window.isSuperAdmin = false;
  document.querySelectorAll('.superadmin-only').forEach(el => el.style.display = 'none');
  document.getElementById('viewOnlyBanner').style.display = 'flex';
  ['f_report_no', 'f_period_from', 'f_period_to'].forEach(id => {
    const el = document.getElementById(id);
    el.setAttribute('readonly', 'readonly');
    el.style.background = '#f1f5f9';
    el.style.pointerEvents = 'none';
  });
}

// Password modal - now verifies against the CURRENT USER's real account
// password via Supabase Auth (window.reauthPassword, defined in
// auth-guard.js), instead of comparing to one shared hardcoded string.
function checkEditPassword(onConfirmed) {
  if (window.canEditDashboard === false) {
    notify.error('ليست لديك صلاحية لتعديل أو حذف هذه البيانات.');
    return;
  }

  let modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);' +
    'display:flex;align-items:center;justify-content:center;z-index:9999;';
  modal.innerHTML = `
    <div style="background:#fff;padding:28px;border-radius:14px;max-width:360px;width:90%;
                box-shadow:0 20px 40px rgba(0,0,0,0.2);font-family:var(--font-ui);">
      <div style="font-weight:700;font-size:var(--fs-md);margin-bottom:6px;color:var(--ink);">كلمة مرور التعديل</div>
      <div style="color:var(--muted);font-size:var(--fs-sm);margin-bottom:16px;">من فضلك أدخل كلمة مرور حسابك للتعديل أو الحذف</div>
      <input type="password" id="edit-pass-input" style="width:100%;box-sizing:border-box;padding:10px 12px;
             border:1px solid #e2e8f0;border-radius:8px;font-size:14px;margin-bottom:8px;" placeholder="كلمة المرور">
      <div id="edit-pass-error" style="color:var(--red);font-size:var(--fs-xs);min-height:16px;margin-bottom:10px;"></div>
      <div style="display:flex;gap:8px;">
        <button id="edit-pass-cancel" style="flex:1;padding:10px;border-radius:8px;border:1px solid #e2e8f0;
                background:#f8fafc;cursor:pointer;font-weight:700;">إلغاء</button>
        <button id="edit-pass-confirm" style="flex:1;padding:10px;border-radius:8px;border:none;
                background:#2563eb;color:#fff;cursor:pointer;font-weight:700;">تأكيد</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const input = modal.querySelector('#edit-pass-input');
  const errBox = modal.querySelector('#edit-pass-error');
  input.focus();

  modal.querySelector('#edit-pass-cancel').onclick = function () { modal.remove(); };
  modal.querySelector('#edit-pass-confirm').onclick = async function () {
    const typed = input.value.trim();
    errBox.innerText = '';
    if (!typed) { errBox.innerText = 'اكتب كلمة المرور'; return; }
    try {
      const ok = await window.reauthPassword(typed);
      if (ok) {
        modal.remove();
        onConfirmed();
      } else {
        errBox.innerText = 'كلمة المرور غير صحيحة';
      }
    } catch (e) {
      errBox.innerText = 'خطأ في الاتصال، حاول تاني';
    }
  };
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') modal.querySelector('#edit-pass-confirm').click();
  });
}

// Called by the "🔓 تعديل" button. Unlocks add/remove/save/delete controls
// for the rest of this page session once the correct password is entered.
function unlockEditMode() {
  if (window.isSuperAdmin) return; // already unlocked
  checkEditPassword(function () {
    window.isSuperAdmin = true;
    document.querySelectorAll('.superadmin-only').forEach(el => el.style.display = '');
    document.getElementById('viewOnlyBanner').style.display = 'none';
    const unlockBtn = document.getElementById('unlockEditBtn');
    if (unlockBtn) unlockBtn.style.display = 'none';

    ['f_report_no', 'f_period_from', 'f_period_to'].forEach(id => {
      const el = document.getElementById(id);
      el.removeAttribute('readonly');
      el.style.background = '';
      el.style.pointerEvents = '';
    });

    // Existing work rows were rendered readonly before unlock — re-enable them.
    document.querySelectorAll('#workRowsContainer .work-row-line').forEach(row => {
      row.querySelector('.w-category')?.removeAttribute('readonly');
      row.querySelector('.w-activity')?.removeAttribute('readonly');
      row.querySelector('.w-location')?.removeAttribute('readonly');
      const rm = row.querySelector('.row-remove');
      if (rm) rm.style.visibility = 'visible';
    });

    // Re-render photos so remove buttons / add-photo card appear.
    renderPhotoGrid();
  });
}

// ---------- Page order (for print) ----------
// The weekly report printout contains only this report's work and photos.
let pageOrder = ['work'];
function pageLabel(key) {
  return { performance: T('pageLabelPerformance'), register: T('pageLabelRegister'), summary: T('pageLabelSummary'), work: T('pageLabelWork') }[key];
}

function renderPageOrderList() {
  const list = document.getElementById('pageOrderList');
  if (!list) return;
  list.innerHTML = '';
  pageOrder.forEach((key, idx) => {
    const item = document.createElement('div');
    item.className = 'page-order-item';
    item.innerHTML = `
      <span>${idx + 1}. ${pageLabel(key)}</span>
      <div class="po-controls">
        <button type="button" class="po-btn" onclick="movePageOrder(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>▲</button>
        <button type="button" class="po-btn" onclick="movePageOrder(${idx}, 1)" ${idx === pageOrder.length - 1 ? 'disabled' : ''}>▼</button>
      </div>`;
    list.appendChild(item);
  });
}

function movePageOrder(idx, dir) {
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= pageOrder.length) return;
  [pageOrder[idx], pageOrder[newIdx]] = [pageOrder[newIdx], pageOrder[idx]];
  renderPageOrderList();
}

// ---------- Work rows ----------
function addWorkRow(data) {
  const container = document.getElementById('workRowsContainer');
  const row = document.createElement('div');
  row.className = 'work-row-line';
  row.style.cssText = 'display:grid;grid-template-columns:1.2fr 2fr 1.4fr 36px;gap:8px;margin-bottom:8px;align-items:center;';
  const ro = window.isSuperAdmin ? '' : 'readonly';
  row.innerHTML = `
    <input type="text" class="w-category" placeholder="${T('catPlaceholder')}" value="${data?.category ? escapeHtml(data.category) : ''}" ${ro}>
    <textarea class="w-activity" rows="3" placeholder="${T('activityPlaceholder')}" ${ro}>${data?.activity ? escapeHtml(data.activity) : ''}</textarea>
    <input type="text" class="w-location" placeholder="${T('locationPlaceholder')}" value="${data?.location ? escapeHtml(data.location) : T('defaultLocation')}" ${ro}>
    <button type="button" class="row-remove" onclick="this.closest('.work-row-line').remove()" style="border:none;background:var(--red-tint);color:var(--red);border-radius:6px;height:34px;cursor:pointer;font-weight:700;${window.isSuperAdmin ? '' : 'visibility:hidden;'}">✕</button>
  `;
  container.appendChild(row);
}

function collectWorks() {
  return [...document.querySelectorAll('#workRowsContainer .work-row-line')].map(row => {
    const activity = row.querySelector('.w-activity').value.trim();
    if (!activity) return null;
    return {
      category: row.querySelector('.w-category').value.trim() || 'General',
      activity,
      location: row.querySelector('.w-location').value.trim() || 'General Site'
    };
  }).filter(Boolean);
}

function loadWorksIntoForm(works) {
  document.getElementById('workRowsContainer').innerHTML = '';
  (works || []).forEach(w => addWorkRow(w));
  if (!works || works.length === 0) addWorkRow();
}

// ---------- Photos ----------
// Photos live in the private Supabase Storage bucket "report-photos".
// The database only stores {caption, path} per photo. Legacy rows that still
// hold {caption, dataUrl} (base64) keep working: photoSrc() falls back to it.
const PHOTO_BUCKET = 'report-photos';
const PHOTO_URL_TTL = 6 * 60 * 60; // signed-URL lifetime (seconds)

function photoSrc(p) { return p.url || p.dataUrl || ''; }

// What actually gets written to the database: never the signed URL, and
// never base64 for photos that already have a Storage path.
function cleanPhotosForSave(list) {
  return (list || []).map(p => p.path
    ? { caption: p.caption || '', path: p.path }
    : { caption: p.caption || '', dataUrl: p.dataUrl });
}

// Fill p.url (temporary signed URL, in memory only) for photos stored in Storage.
async function resolvePhotoUrls(list, force = false) {
  const targets = (list || []).filter(p => p.path && (force || !p.url));
  if (!targets.length) return;
  const { data, error } = await client.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(targets.map(p => p.path), PHOTO_URL_TTL);
  if (error) { console.error('createSignedUrls failed', error); return; }
  const byPath = {};
  (data || []).forEach(r => { if (r.signedUrl) byPath[r.path] = r.signedUrl; });
  targets.forEach(p => { if (byPath[p.path]) p.url = byPath[p.path]; });
}

function resizeImageToBlob(file, maxWidth = 1280, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxWidth) { h = Math.round(h * (maxWidth / w)); w = maxWidth; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/jpeg', quality);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadPhotoToStorage(blob) {
  const now = new Date();
  const folder = now.getFullYear() + '/' + String(now.getMonth() + 1).padStart(2, '0');
  const path = window.getCompanyFolder() + '/' + folder + '/' + crypto.randomUUID() + '.jpg';
  const { error } = await client.storage
    .from(PHOTO_BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  return path;
}

async function onPhotoFilesSelected(event) {
  const files = [...event.target.files];
  for (const file of files) {
    try {
      const blob = await resizeImageToBlob(file);
      const path = await uploadPhotoToStorage(blob);
      const photo = { caption: '', path };
      await resolvePhotoUrls([photo]);
      photos.push(photo);
    } catch (e) {
      console.error('photo upload failed', e);
      alert('تعذر رفع الصورة: ' + (e.message || e));
    }
  }
  event.target.value = '';
  renderPhotoGrid();
}

function removePhoto(idx) {
  photos.splice(idx, 1);
  renderPhotoGrid();
}

function updatePhotoCaption(idx, val) {
  photos[idx].caption = val;
}

function renderPhotoGrid() {
  const grid = document.getElementById('photoGrid');
  grid.innerHTML = '';
  const ro = window.isSuperAdmin ? '' : 'readonly';
  photos.forEach((p, idx) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.innerHTML = `
      ${window.isSuperAdmin ? `<button type="button" class="rm-photo" onclick="removePhoto(${idx})">✕</button>` : ''}
      <img src="${photoSrc(p)}">
      <input type="text" class="cap-input" placeholder="${T('captionPlaceholder')}" value="${escapeHtml(p.caption || '')}" oninput="updatePhotoCaption(${idx}, this.value)" ${ro}>
    `;
    grid.appendChild(card);
  });
  if (window.isSuperAdmin) {
    const addCard = document.createElement('div');
    addCard.className = 'add-photo-card';
    addCard.onclick = () => document.getElementById('photoFileInput').click();
    addCard.innerHTML = `<i class="fa-solid fa-camera"></i><span>${T('addPhoto')}</span>`;
    grid.appendChild(addCard);
  }
}

function escapeHtml(str) {
  return (str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- Reports list / load / new ----------
async function loadReportsList() {
  try {
    const { data, error } = await client
      .from('weekly_reports')
      .select('id, report_no, period_from, period_to')
      .order('report_no', { ascending: false });
    if (error) throw error;
    allReports = data || [];
    const sel = document.getElementById('reportsSelect');
    sel.innerHTML = `<option value="">${T('newReportOption')}</option>`;
    allReports.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = `${T('reportOptionLabel')} ${r.report_no} (${r.period_from || '-'} → ${r.period_to || '-'})`;
      sel.appendChild(opt);
    });
    document.getElementById('updatedMeta').textContent = allReports.length ? `${T('lastSaved')} ${allReports[0].report_no}` : T('noSavedReports');
  } catch (e) {
    console.error(e);
    document.getElementById('updatedMeta').textContent = T('loadListErr');
  }
}

function suggestNextReportNo() {
  if (!allReports.length) return '01';
  const nums = allReports.map(r => parseInt(r.report_no)).filter(n => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return String(next).padStart(2, '0');
}

function newReport() {
  currentReportId = null;
  document.getElementById('reportsSelect').value = '';
  document.getElementById('f_report_no').value = suggestNextReportNo();
  document.getElementById('f_period_from').value = '';
  document.getElementById('f_period_to').value = '';
  photos = [];
  renderPhotoGrid();
  loadWorksIntoForm([]);
  document.getElementById('saveStatus').textContent = '';

  // A brand-new report has no frozen performance data of its own yet — show
  // whatever is currently live; it'll get frozen into this report the
  // moment it's actually saved (see saveReport()).
  perfSnapshotData = null;
  if (perfLiveData) applyPerfData(perfLiveData);
}

async function onSelectReport() {
  const id = document.getElementById('reportsSelect').value;
  if (!id) { newReport(); return; }
  document.getElementById('saveStatus').textContent = T('loadingReport');
  try {
    const { data, error } = await client.from('weekly_reports').select('*').eq('id', id).single();
    if (error) throw error;
    currentReportId = data.id;
    document.getElementById('f_report_no').value = data.report_no || '';
    document.getElementById('f_period_from').value = data.period_from || '';
    document.getElementById('f_period_to').value = data.period_to || '';
    loadWorksIntoForm(data.works || []);
    photos = data.photos || [];
    await resolvePhotoUrls(photos);
    renderPhotoGrid();

    // Show THIS report's own frozen performance numbers (captured at the
    // moment it was saved) instead of whatever the live dashboard says
    // today. Older reports saved before this feature existed simply won't
    // have a performance_snapshot yet, so they fall back to live data.
    perfSnapshotData = data.performance_snapshot || null;
    await perfDashboardReadyPromise;
    applyPerfData(perfSnapshotData || perfLiveData);

    document.getElementById('saveStatus').textContent = '';
  } catch (e) {
    console.error(e);
    document.getElementById('saveStatus').textContent = T('loadErr');
  }
}

// ---------- Delete ----------
async function deleteSelectedReport() {
  // Defense-in-depth: block here too even though the button is already
  // hidden for non-super-admin roles by applyPermissions().
  if (!window.isSuperAdmin) return;

  const statusEl = document.getElementById('saveStatus');
  const id = document.getElementById('reportsSelect').value;
  if (!id) {
    statusEl.textContent = T('noReportSelectedToDelete');
    statusEl.style.color = '#ef4444';
    return;
  }
  if (!(await notify.confirm(T('confirmDeleteReport')))) return;

  const btn = document.getElementById('deleteReportBtn');

  async function doDelete() {
    btn.disabled = true;
    try {
      const { error } = await client.from('weekly_reports').delete().eq('id', id);
      if (error) throw error;
      statusEl.style.color = '';
      statusEl.textContent = T('deleteSuccess');
      if (currentReportId === id) newReport();
      await loadReportsList();
    } catch (e) {
      console.error(e);
      statusEl.textContent = T('deleteErr');
      statusEl.style.color = '#ef4444';
    } finally {
      btn.disabled = false;
    }
  }

  // يتطلب كلمة مرور التعديل المشتركة قبل ما الحذف يتنفذ فعليًا.
  checkEditPassword(doDelete);
}

// ---------- Save ----------
async function saveReport() {
  const statusEl = document.getElementById('saveStatus');

  // Defense-in-depth: block here too even though the Save button is already
  // hidden for non-super-admin roles by applyPermissions().
  if (!window.isSuperAdmin) {
    statusEl.textContent = T('saveOnlySuperAdmin');
    statusEl.style.color = '#ef4444';
    return;
  }

  const report_no = document.getElementById('f_report_no').value.trim();
  if (!report_no) { statusEl.textContent = T('needReportNo'); statusEl.style.color = '#ef4444'; return; }

  async function doSave() {
    statusEl.textContent = T('saving');
    statusEl.style.color = '#334155';
    try {
      // Freeze the performance dashboard into THIS report at the exact
      // moment of saving: pull a fresh copy straight from project_performance
      // (not whatever was last rendered on screen, which could be a bit
      // stale) and store it inside the report row itself. From now on,
      // opening/printing this report shows these exact frozen numbers,
      // even if the live project_performance data changes later.
      let perfToSave = perfSnapshotData || perfLiveData || null;
      try {
        const fresh = await fetchPerfData();
        perfLiveData = fresh;
        perfToSave = fresh;
      } catch (perfErr) {
        console.error('[perf] could not refresh performance data before save, freezing last known values instead', perfErr);
      }

      const payload = {
        report_no,
        period_from: document.getElementById('f_period_from').value || null,
        period_to: document.getElementById('f_period_to').value || null,
        works: collectWorks(),
        photos: cleanPhotosForSave(photos),
        performance_snapshot: perfToSave,
        updated_at: new Date().toISOString()
      };
      if (currentReportId) payload.id = currentReportId;

      const { data, error } = await client
        .from('weekly_reports')
        .upsert(payload, { onConflict: currentReportId ? 'id' : 'report_no' })
        .select()
        .single();
      if (error) throw error;
      currentReportId = data.id;
      perfSnapshotData = perfToSave;
      applyPerfData(perfSnapshotData);
      statusEl.textContent = T('savedOk');
      statusEl.style.color = '#10b981';
      await loadReportsList();
      document.getElementById('reportsSelect').value = currentReportId;
    } catch (e) {
      console.error(e);
      statusEl.textContent = T('saveErr') + (e.message || e);
      statusEl.style.color = '#ef4444';
    }
  }

  // يتطلب كلمة مرور التعديل المشتركة قبل ما الحفظ يتنفذ فعليًا.
  checkEditPassword(doSave);
}

// ---------- Build print-ready view ----------
function fmtDate(d) {
  if (!d) return '-';
  const parts = d.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

function renderPrintView() {
  const reportNo = document.getElementById('f_report_no').value.trim() || '-';
  const from = document.getElementById('f_period_from').value;
  const to = document.getElementById('f_period_to').value;

  document.getElementById('pv-title').textContent = `Weekly Report No ${reportNo}`;
  document.getElementById('pv-period').textContent = `For the period from ${fmtDate(from)} to ${fmtDate(to)}`;

  const works = collectWorks();
  const groups = {};
  works.forEach(w => {
    if (!groups[w.category]) groups[w.category] = [];
    groups[w.category].push(w);
  });

  let catsHtml = '';
  Object.keys(groups).forEach(cat => {
    catsHtml += `<div class="pv-cat-title">${escapeHtml(cat)}</div>`;
    catsHtml += `<table class="pv-work-table"><thead><tr><th style="width:40px;">NO.</th><th style="text-align:${document.dir === 'rtl' ? 'right' : 'left'};">Activity</th><th style="width:180px;">Location</th></tr></thead><tbody>`;
    groups[cat].forEach((w, i) => {
      catsHtml += `<tr><td>${i + 1}</td><td class="pv-activity-cell" style="text-align:${document.dir === 'rtl' ? 'right' : 'left'};">${escapeHtml(w.activity)}</td><td>${escapeHtml(w.location)}</td></tr>`;
    });
    catsHtml += `</tbody></table>`;
  });
  if (!works.length) catsHtml = `<p style="color:var(--muted);">${T('noWorksAdded')}</p>`;
  document.getElementById('pv-categories').innerHTML = catsHtml;

  // Photos are no longer rendered here — they now get their own dedicated
  // print page(s), 4 per page, built by buildPrintPhotoPages() inside
  // printFullReport() so they're never squeezed onto the work-table page.
  document.getElementById('pv-photos-section').innerHTML = '';
}

// Build one or more print-ready pages for the site photos, up to 4 photos
// per page. Returns an array of .report-page elements ready to append to
// #externalPagesContainer (page numbers are left blank — the caller fills
// them in as it knows the running page count).
function buildPrintPhotoPages() {
  const pages = [];
  if (!photos.length) return pages;

  const chunkSize = 4;
  const totalPages = Math.ceil(photos.length / chunkSize);

  for (let i = 0; i < totalPages; i++) {
    const chunk = photos.slice(i * chunkSize, i * chunkSize + chunkSize);

    const wrap = document.createElement('div');
    wrap.className = 'report-page';

    const frame = document.createElement('div');
    frame.className = 'pf-page';
    const body = document.createElement('div');
    body.className = 'pf-body';
    frame.appendChild(body);
    const pageNum = document.createElement('div');
    pageNum.className = 'pf-pagenum';
    frame.appendChild(pageNum);
    wrap.appendChild(frame);

    const title = document.createElement('div');
    title.className = 'pv-photos-title';
    title.textContent = totalPages > 1
      ? `Site Progress Photos for the Week (${i + 1}/${totalPages})`
      : 'Site Progress Photos for the Week';
    body.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'pv-photo-page-grid pv-count-' + chunk.length;
    chunk.forEach(p => {
      const block = document.createElement('div');
      block.className = 'pv-photo-block';
      const img = document.createElement('img');
      img.src = photoSrc(p);
      block.appendChild(img);
      if (p.caption) {
        const cap = document.createElement('div');
        cap.className = 'pv-photo-caption';
        cap.textContent = p.caption;
        block.appendChild(cap);
      }
      grid.appendChild(block);
    });
    body.appendChild(grid);

    pages.push(wrap);
  }

  return pages;
}

function renderPrintCover() {
  const reportNo = document.getElementById('f_report_no').value.trim() || '-';
  const from = document.getElementById('f_period_from').value;
  const to = document.getElementById('f_period_to').value;

  document.getElementById('pf-cover-reportno').textContent = `Weekly Report No ${reportNo}`;
  document.getElementById('pf-cover-period').textContent = `For the period from ${fmtDate(from)} to ${fmtDate(to)}`;
}

// Strip the embedded page's own chrome (header/nav/search/etc.) by removing the
// elements from the DOM entirely — more reliable than CSS display:none, since it
// can't be re-shown or overridden by the embedded page's own later script/CSS.
// Only usable when the parent can access the iframe's document directly (same-origin).
function stripEmbeddedPageChrome(doc) {
  const keepRegisterBrand = doc.body?.classList.contains('register-print-embed');
  const selectors = `.topbar, ${keepRegisterBrand ? '' : '.header, '}.app-sidebar, .app-menu-toggle, .app-section-links, .app-page-header, .search-area-container`;
  doc.querySelectorAll(selectors).forEach(el => el.remove());
  const style = doc.createElement('style');
  style.textContent = `
    body { margin: 0 !important; padding: 0 !important; }
    .dashboard-container { padding: 10px 20px 20px !important; max-width: 100% !important; }
    .wrap { padding: 10px 20px 20px !important; max-width: 100% !important; }
  `;
  doc.head.appendChild(style);
}

// Many embedded pages (dashboard, submittals) fetch their real data asynchronously
// after the iframe's 'load' event fires, so measuring height too early captures an
// empty/loading skeleton. Poll until the content height stops changing (data has
// finished rendering) before treating the page as ready, with a safety cap.
function waitForIframeContentReady(doc, { checkIntervalMs = 400, stableChecksNeeded = 2, maxWaitMs = 7000 } = {}) {
  return new Promise(resolve => {
    const start = Date.now();
    let lastHeight = -1;
    let stableCount = 0;

    const check = () => {
      let height = 0;
      try {
        height = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight, 1);
      } catch (e) { /* ignore, keep polling */ }

      if (height === lastHeight && height > 1) {
        stableCount++;
      } else {
        stableCount = 0;
      }
      lastHeight = height;

      if (stableCount >= stableChecksNeeded || Date.now() - start >= maxWaitMs) {
        resolve();
      } else {
        setTimeout(check, checkIntervalMs);
      }
    };

    setTimeout(check, checkIntervalMs);
  });
}

// Primary path: the embedded page (loaded with ?print=1) hides its own header/nav and
// reports its real content height via postMessage once its data has finished loading.
// postMessage works even when the parent document can't reach into the iframe's DOM
// directly (e.g. when the app is opened locally via file:// and each file is treated
// as its own origin by the browser) — unlike contentDocument, which same-origin
// restrictions can silently block.
function waitForEmbeddedPageReadyMessage(iframe, timeoutMs = 15000) {
  return new Promise(resolve => {
    let settled = false;
    function onMessage(e) {
      if (e.source === iframe.contentWindow && e.data && e.data.type === 'print-page-ready') {
        finish({ height: e.data.height || 0, error: e.data.error || '' });
      }
    }
    function finish(result) {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      resolve(result);
    }
    window.addEventListener('message', onMessage);
    setTimeout(() => finish({ height: 0, error: 'timeout' }), timeoutMs);
  });
}

// ---------- Full print (dashboard + summary + this report) ----------

// The work and cover pages use a measured zoom when necessary; the register
// and Performance Dashboard retain their readable sizes and may paginate.
const A4_CONTENT_BUDGET = 1000;

// We previously tried promoting overly-tall pages to A3 paper via a named
// `@page a3page` rule (`page: a3page`). In testing, Chrome's print pipeline
// did not honor that — the page kept printing on whatever paper size was
// actually selected in the print dialog, so tall content still spilled onto
// a second, mostly-empty page. `zoom` (unlike `transform: scale`, which is
// purely visual) actually makes the browser re-layout the element at the
// smaller size, so the space it takes up when printed shrinks too — this is
// what guarantees a single physical page regardless of paper size.
function applyAutoPageSize(wrap, measureEl) {
  measureEl.style.zoom = '';
  const h = Math.max(measureEl.scrollHeight, measureEl.offsetHeight, 1);
  console.log('[print-debug] applyAutoPageSize: measured height =', h, 'budget =', A4_CONTENT_BUDGET, 'element =', measureEl);
  if (wrap.classList.contains('register-report-page') || wrap.classList.contains('performance-report-page')) return true;
  if (h > A4_CONTENT_BUDGET) {
    const scale = A4_CONTENT_BUDGET / h;
    measureEl.style.zoom = scale;
    console.log('[print-debug] applyAutoPageSize: applied zoom =', scale);
  } else {
    console.log('[print-debug] applyAutoPageSize: no zoom needed (fits within budget)');
  }
}

function fitPerformanceToOnePage(wrap, content) {
  const frame = wrap.querySelector('.pf-page');
  if (!frame || !content) return;
  content.querySelectorAll('*').forEach(el => {
    el.style.breakBefore = el.style.breakAfter = 'auto';
    el.style.pageBreakBefore = el.style.pageBreakAfter = 'auto';
  });
  const mm = 96 / 25.4;
  const pageH = 281 * mm - 6;
  frame.style.minHeight = '0';
  frame.style.height = 'auto';
  let z = 1;
  for (let i = 0; i < 8; i++) {
    content.style.zoom = z;
    const h = frame.offsetHeight;
    if (h <= pageH) break;
    z *= (pageH / h) * 0.985;
  }
  frame.style.height = '279mm';
  frame.style.overflow = 'hidden';
  console.log('[print-debug] performance zoom =', z);
}

// Before cloning an input/textarea/select, bake its *live* value into an
// attribute. cloneNode() only copies attributes (the HTML that was originally
// parsed), not values that were set later via JS as a DOM property — so a
// naive clone of a form-heavy page like performance.html would come out with
// every field blank even though the page shows real numbers on screen.
function bakeFormValuesIntoAttributes(doc) {
  doc.querySelectorAll('input, textarea').forEach(el => {
    el.setAttribute('value', el.value ?? '');
  });
  doc.querySelectorAll('select').forEach(sel => {
    Array.from(sel.options).forEach(opt => {
      if (opt.value === sel.value) opt.setAttribute('selected', '');
      else opt.removeAttribute('selected');
    });
  });
}

// Canvas elements (used by performance.html for all its Chart.js charts and
// gauges) don't survive cloneNode() at all — a <canvas> tag has no DOM
// representation of what's actually drawn on it; the pixels only exist in
// the browser's rendering of that specific canvas element. cloneNode()
// copies the empty <canvas> tag, so every chart/gauge comes out blank in the
// print copy even though it looks correct on the live page. The fix is to
// snapshot each *original* (still-live) canvas as a PNG data URL and swap
// the corresponding *cloned* canvas for a plain <img> showing that snapshot.
function bakeCanvasesIntoImages(doc, contentWrap) {
  const originalCanvases = doc.querySelectorAll('canvas');
  const clonedCanvases = contentWrap.querySelectorAll('canvas');
  console.log('[print-debug] bakeCanvasesIntoImages: found', originalCanvases.length, 'original canvases,', clonedCanvases.length, 'cloned canvases');
  clonedCanvases.forEach((clonedCanvas, i) => {
    const orig = originalCanvases[i];
    if (!orig) return;
    let dataUrl;
    try { dataUrl = orig.toDataURL('image/png'); } catch (e) { return; }
    const img = document.createElement('img');
    img.src = dataUrl;
    img.style.cssText = 'display:block;width:100%;height:100%;max-width:100%;object-fit:contain;';
    if (clonedCanvas.id) img.id = clonedCanvas.id;
    const box = clonedCanvas.parentElement;
    if (box) { box.style.position = 'relative'; box.style.overflow = 'hidden'; }
    clonedCanvas.replaceWith(img);
  });
}

// Chrome (and other Chromium-based browsers) has a long-standing bug where an
// <iframe> that gets its src/content set dynamically via JavaScript — as this
// report does, right before calling window.print() — is silently dropped from
// the print/PDF output. This happens whether or not the iframe has a
// transform or zoom applied; the frame's own box (and sibling elements like
// the page number) still print, but everything inside the iframe comes out
// blank. Neither `transform: scale()` nor `zoom` on the iframe itself fixes
// this — the only reliable workaround is to stop relying on the iframe for
// the actual print output.
//
// Instead, once the embedded page has finished loading its data, we reach
// into it (same-origin access — these pages are always served from the same
// origin as weekly_report.html) and copy its *rendered* markup, complete with
// its own stylesheets, directly into this document as plain DOM nodes. Plain
// DOM content prints reliably (this is the same technique already used for
// the cover and "work" pages, which have always printed correctly).
async function embedExternalReportPage(iframe, wrap, body, readinessPromise) {
  try {
    // Ask the embedded page for its content height once it's done loading;
    // works even if same-origin DOM access were ever unavailable.
    const readiness = await readinessPromise;
    if (wrap.classList.contains('register-report-page') && readiness.error) {
      wrap.dataset.printError = 'register data unavailable';
      wrap.dataset.printErrorDetail = readiness.error;
      throw new Error('Issue & Risks data access or setup failed');
    }
    if (wrap.classList.contains('performance-report-page') && readiness.error) {
      wrap.dataset.printError = 'performance data unavailable';
      wrap.dataset.printErrorDetail = readiness.error;
      throw new Error('Performance data could not be loaded');
    }
    let doc = null;
    try { doc = iframe.contentDocument; } catch (e) { /* cross-origin — shouldn't happen here */ }

    if (doc && doc.body) {
      console.log('[print-debug] embedExternalReportPage: same-origin doc access OK, body scrollHeight (live) =', doc.body.scrollHeight);
      stripEmbeddedPageChrome(doc);
      await waitForIframeContentReady(doc);
      bakeFormValuesIntoAttributes(doc);

      const contentWrap = document.createElement('div');
      contentWrap.className = 'embedded-page-copy';
      // Bring over the embedded page's own stylesheets so its classes still
      // resolve correctly once its markup is moved into this document.
      doc.querySelectorAll('link[rel="stylesheet"], style').forEach(node => contentWrap.appendChild(node.cloneNode(true)));
      const clonedBody = doc.body.cloneNode(true);
      contentWrap.appendChild(clonedBody);
      if (wrap.classList.contains('register-report-page')) {
        contentWrap.querySelector('.register-brand')?.classList.remove('header');
        const registerTitle = contentWrap.querySelector('.register-page-heading h1');
        if (registerTitle) registerTitle.textContent = 'ISSUE & RISK REGISTER — DECISIONS REQUESTED';
      }
      bakeCanvasesIntoImages(doc, contentWrap);
      body.appendChild(contentWrap);
      const registerState = contentWrap.querySelector('#registerState');
      if (wrap.classList.contains('register-report-page') && registerState?.classList.contains('error')) {
        wrap.dataset.printError = 'register data unavailable';
        wrap.dataset.printErrorDetail = registerState.textContent.trim();
        throw new Error('Issue & Risks data access or setup failed');
      }
      const performanceState = contentWrap.querySelector('#loadingMsg');
      const performanceDashboard = contentWrap.querySelector('#dashboard');
      const performanceIsLoading = performanceState && performanceState.style.display !== 'none';
      const performanceDashboardIsHidden = !performanceDashboard || performanceDashboard.style.display === 'none';
      if (wrap.classList.contains('performance-report-page') && (performanceIsLoading || performanceDashboardIsHidden)) {
        wrap.dataset.printError = 'performance data unavailable';
        wrap.dataset.printErrorDetail = performanceIsLoading
          ? performanceState.textContent.trim()
          : 'Dashboard did not finish rendering';
        throw new Error('Performance Dashboard data could not be loaded');
      }
      const requiredStylesheet = contentWrap.querySelector('link[href*="issue-risk-register.css"]');
      if (requiredStylesheet && !requiredStylesheet.sheet) {
        await new Promise((resolve, reject) => {
          let settled = false;
          const finish = error => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            error ? reject(error) : resolve();
          };
          const timeout = setTimeout(() => finish(new Error('Embedded print stylesheet did not load')), 5000);
          requiredStylesheet.addEventListener('load', () => finish(), { once: true });
          requiredStylesheet.addEventListener('error', () => finish(new Error('Embedded print stylesheet failed to load')), { once: true });
          if (requiredStylesheet.sheet) finish();
        });
      }
      iframe.remove();

      console.log('[print-debug] embedExternalReportPage: container display =', getComputedStyle(document.getElementById('externalPagesContainer')).display, '| contentWrap connected =', contentWrap.isConnected, '| contentWrap scrollHeight after attach =', contentWrap.scrollHeight);

      applyAutoPageSize(wrap, contentWrap.querySelector('.register-page') || contentWrap);
      return;
    }

    // Cross-origin fallback (shouldn't be hit in this app, but keeps the page
    // from being left completely empty if it ever is; report the limitation
    // instead of printing an iframe that Chromium may omit.
    iframe.style.width = '100%';
    iframe.style.border = 'none';
    if (wrap.classList.contains('register-report-page')) {
      wrap.dataset.printError = 'register data unavailable';
      wrap.dataset.printFitError = 'embedded page is inaccessible';
    } else if (wrap.classList.contains('performance-report-page')) {
      wrap.dataset.printError = 'performance data unavailable';
      wrap.dataset.printErrorDetail = readiness.error || 'Performance page could not be accessed';
      wrap.dataset.printFitError = 'embedded page is inaccessible';
    }
  } catch (e) {
    console.error('embedExternalReportPage failed', e);
    if (wrap.matches('.register-report-page')) {
      wrap.dataset.printError ||= 'page preparation failed';
      wrap.dataset.printFitError ||= 'embed failed';
    } else if (wrap.matches('.performance-report-page')) {
      wrap.dataset.printError ||= 'performance data unavailable';
      wrap.dataset.printErrorDetail ||= e.message;
      wrap.dataset.printFitError ||= 'embed failed';
    }
  }
}

// ---------- Printed-report archive (Supabase) ----------
// Every time "Print Full Report" runs, save a frozen snapshot into
// printed_reports — separate from weekly_reports, which holds the *editable*
// working copy. This is an append-only log: one new row per print, never
// upserted, so past prints are never overwritten by later edits. Requires
// the printed_reports table to exist first — see printed_reports.sql.
async function logPrintedReport() {
  try {
    const { error } = await client.from('printed_reports').insert({
      report_no: document.getElementById('f_report_no').value.trim() || null,
      period_from: document.getElementById('f_period_from').value || null,
      period_to: document.getElementById('f_period_to').value || null,
      works: collectWorks(),
      photos: cleanPhotosForSave(photos)
    });
    if (error) throw error;
    console.log('[print-debug] logPrintedReport: saved to printed_reports');
  } catch (e) {
    // Never block printing on this — if the archive table isn't set up yet,
    // or the write fails for any reason, just log it and continue.
    console.error('[print-debug] logPrintedReport failed:', e);
  }
}

const reportScript = document.currentScript.src;
let reportChartsPromise;
function loadReportCharts() {
  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error('Report chart script unavailable: ' + url));
      };
      document.head.append(script);
    });
  }
  if (!reportChartsPromise) {
    reportChartsPromise = (async () => {
      if (!window.Chart) await loadScript('https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js');
      if (!window.perfDrawDonutGauge) await loadScript(new URL('../chart-theme.js?v=20261207.4', reportScript).href);
    })().catch(error => {
      reportChartsPromise = null;
      throw error;
    });
  }
  return reportChartsPromise;
}

async function printFullReport() {
  const overlay = document.getElementById('printLoadingOverlay');
  overlay.style.display = 'flex';

  await resolvePhotoUrls(photos, true);
  renderPrintView();
  renderPrintCover();

  await perfDashboardReadyPromise;
  const performanceSnapshot = perfSnapshotData || perfLiveData;
  if (performanceSnapshot) {
    try {
      await loadReportCharts();
      applyPerfData(performanceSnapshot, true);
    } catch (error) {
      console.error(error);
      overlay.style.display = 'none';
      window.notify?.error(T('performance.loadError'));
      return;
    }
  }

  const container = document.getElementById('externalPagesContainer');
  container.innerHTML = '';

  // Reveal the container now (hidden behind the loading overlay) so every
  // page has real layout/height as it's built — measurements taken while
  // display:none always come back as 0.
  document.body.classList.add('printing-full-report');

  let pageCounter = 0;

  // ----- Cover page (always first) -----
  pageCounter++;
  const coverWrap = document.createElement('div');
  coverWrap.className = 'report-page';
  const coverClone = document.getElementById('printCover').firstElementChild.cloneNode(true);
  coverClone.querySelector('.pf-pagenum').textContent = pageCounter;
  coverWrap.appendChild(coverClone);
  container.appendChild(coverWrap);

  const iframeLoadPromises = [];

  // ----- Content pages, each inside the same rounded frame -----
  pageOrder.forEach(key => {
    // Only print this weekly report's work and photos. Ignore any stale
    // dashboard/register entry that may exist in an already-open page.
    if (key !== 'work') return;
    if (key === 'performance' && !(perfSnapshotData || perfLiveData)) return;
    pageCounter++;
    const wrap = document.createElement(key === 'performance' || key === 'register' ? 'section' : 'div');
    wrap.className = 'report-page';

    const frame = document.createElement('div');
    frame.className = 'pf-page';
    const body = document.createElement('div');
    body.className = 'pf-body';
    frame.appendChild(body);
    const pageNum = document.createElement('div');
    pageNum.className = 'pf-pagenum';
    pageNum.textContent = pageCounter;
    frame.appendChild(pageNum);
    wrap.appendChild(frame);

    if (key === 'work') {
      const clone = document.getElementById('printView').cloneNode(true);
      clone.removeAttribute('id');
      clone.style.display = 'block';
      body.appendChild(clone);
      container.appendChild(wrap);
      applyAutoPageSize(wrap, clone);

      // Photos get their own dedicated page(s) — up to 4 per page, at a
      // size that's actually easy to see — instead of being crammed onto
      // the same page as the work table and shrunk to fit.
      buildPrintPhotoPages().forEach(photoWrap => {
        pageCounter++;
        photoWrap.querySelector('.pf-pagenum').textContent = pageCounter;
        container.appendChild(photoWrap);
        applyAutoPageSize(photoWrap, photoWrap.querySelector('.pf-body'));
      });
      return;
    } else if (key === 'performance') {
      wrap.classList.add('performance-report-page');
      container.appendChild(wrap);
      const src = document.getElementById('perfDashboard');
      const host = document.createElement('div');
      host.className = 'perf-embed perf-print-copy';
      const clone = src.cloneNode(true);
      clone.style.display = 'block';
      host.appendChild(clone);
      bakeCanvasesIntoImages(src, clone);
      clone.removeAttribute('id');
      clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));

      clone.querySelectorAll('.chart-logo-slot').forEach((slot, i) => {
        slot.classList.add('has-logo');
        slot.innerHTML = '<img alt="" style="width:100%;height:100%;object-fit:contain" src="' +
          (i % 2 === 0 ? '../images/WhatsApp Image 2025-11-24 at 10.33.58 AM.jpeg' : '../images/afford.jpg') + '">';
      });

      body.appendChild(host);
      fitPerformanceToOnePage(wrap, host);
      return;
    } else if (key === 'register') {
      wrap.classList.add('print-page');
      wrap.classList.add('register-report-page');
      const iframe = document.createElement('iframe');
      iframe.className = 'embedded-page';
      const readinessPromise = waitForEmbeddedPageReadyMessage(iframe);
      iframe.src = Routes.href('issue-risk-register',{ print: 1, project: perfSnapshotData?.id || 1 });
      body.appendChild(iframe);
      iframeLoadPromises.push(new Promise(resolve => {
        let done = false;
        iframe.addEventListener('load', () => {
          if (!done) {
            done = true;
            embedExternalReportPage(iframe, wrap, body, readinessPromise).then(resolve);
          }
        });
        setTimeout(() => {
          if (!done) { done = true; embedExternalReportPage(iframe, wrap, body, readinessPromise).then(resolve); }
        }, 12000);
      }));
    } else {
      wrap.classList.add('embed-page-wrap');
      const iframe = document.createElement('iframe');
      iframe.className = 'embedded-page';
      const readinessPromise = waitForEmbeddedPageReadyMessage(iframe);
      iframe.src = Routes.href(Routes.keyForFile(key + '.html') || 'not-found', { print: 1 });
      body.appendChild(iframe);
      iframeLoadPromises.push(new Promise(resolve => {
        let done = false;
        iframe.addEventListener('load', () => {
          if (!done) {
            done = true;
            embedExternalReportPage(iframe, wrap, body, readinessPromise).then(resolve);
          }
        });
        // Absolute safety net in case 'load' never fires for some reason.
        setTimeout(() => {
          if (!done) { done = true; embedExternalReportPage(iframe, wrap, body, readinessPromise).then(resolve); }
        }, 9000);
      }));
    }

    container.appendChild(wrap);
  });
  await Promise.all(iframeLoadPromises);
  await Promise.all([...container.querySelectorAll('img')].map(img =>
    img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));

  await document.fonts.ready;
  paginateRegisterReport(container);

  const oversizedPages = [...container.querySelectorAll('[data-print-fit-error], [data-print-error]')];
  if (oversizedPages.length) {
    overlay.style.display = 'none';
    document.body.classList.remove('printing-full-report');
    container.innerHTML = '';
    const registerUnavailable = oversizedPages.some(page => page.dataset.printError === 'register data unavailable');
    const performanceUnavailable = oversizedPages.some(page => page.dataset.printError === 'performance data unavailable');
    const preparationFailed = oversizedPages.some(page => page.dataset.printError === 'page preparation failed');
    const registerErrorDetail = oversizedPages.find(page => page.dataset.printError === 'register data unavailable')?.dataset.printErrorDetail;
    const performanceErrorDetail = oversizedPages.find(page => page.dataset.printError === 'performance data unavailable')?.dataset.printErrorDetail;
    alert(registerUnavailable
      ? 'The Issues & Risks data could not be loaded (permission or setup failure). Printing was stopped so the report does not omit register records.' + (registerErrorDetail ? `\n\nDetails: ${registerErrorDetail}` : '')
      : performanceUnavailable
        ? 'The Performance Dashboard could not be loaded. Printing was stopped so the report does not omit performance data.' + (performanceErrorDetail ? `\n\nDetails: ${performanceErrorDetail}` : '')
      : preparationFailed
        ? 'A report page could not be prepared. Printing was stopped rather than exporting an incomplete report.'
        : 'A report page could not be prepared. Printing was stopped rather than exporting an incomplete report.');
    return;
  }

  console.log('[print-debug] all pages built. report-page count =', container.querySelectorAll('.report-page').length, '| container display =', getComputedStyle(container).display);
  document.querySelectorAll('.report-page').forEach((rp, i) => {
    const inner = rp.querySelector('.pf-body > *');
    console.log('[print-debug] page', i + 1, 'total scrollHeight =', rp.scrollHeight, 'zoom on inner content =', inner ? (inner.style.zoom || '(none)') : '(no .pf-body, likely cover page)');
  });

  overlay.style.display = 'none';

  logPrintedReport();

  setTimeout(() => {
    window.print();
  }, 150);
}

window.addEventListener('afterprint', () => {
  document.body.classList.remove('printing-full-report');
  document.getElementById('externalPagesContainer').innerHTML = '';
});

// ---------- Re-translate dynamic (JS-rendered) content on language toggle ----------
window.onLanguageChanged = function () {
  renderPageOrderList();
  renderPhotoGrid();
  document.querySelectorAll('#workRowsContainer .work-row-line').forEach(row => {
    row.querySelector('.w-category').placeholder = T('catPlaceholder');
    row.querySelector('.w-activity').placeholder = T('activityPlaceholder');
    row.querySelector('.w-location').placeholder = T('locationPlaceholder');
  });
  loadReportsList();
};

// ---------- Init ----------
(async function init() {
  applyPermissions();
  renderPageOrderList();
  await loadReportsList();
  newReport();
})();
