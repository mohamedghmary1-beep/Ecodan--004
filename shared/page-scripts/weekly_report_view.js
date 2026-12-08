const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
const client = window.__guardClient;

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
// T() is a global function provided by lang.js (same as weekly_report.html uses) —
// looks up the current-language string for a key registered below.

// Page-specific translations, merged into the shared dictionary lang.js manages
// (same registerDictionary pattern used by weekly_report.html).
window.registerDictionary({
  ar: {
    pageTitle: 'التقرير الأسبوعي — عرض',
    pageSubtitle: '👁️ صفحة عرض فقط — متاحة لأي زائر',
    navHome: 'الرئيسية', navSummary: 'الملخص', navTasks: 'المهام', navGeneral: 'عام',
    navApprovals: 'طلبات الموافقة', navTeam: 'نظرة عامة على الموظفين', navDashboard: 'لوحة التحكم',
    navReport: 'التقرير الأسبوعي', navReportView: 'عرض التقرير', navLogout: 'تسجيل الخروج',
    chooseReport: 'اختاري تقرير', loadingReport: 'جاري التحميل...', loadingReportFull: 'جاري تحميل التقرير...',
    noReports: 'لا يوجد تقارير محفوظة', noReportsYet: 'لا يوجد تقارير محفوظة بعد.',
    loadListErr: 'تعذر تحميل التقارير. حاولي تحديث الصفحة.', loadErr: 'تعذر تحميل هذا التقرير.',
    reportOptionLabel: 'تقرير رقم',
    reportInfoTitle: 'بيانات التقرير', reportNoLabel: 'رقم التقرير', periodFromLabel: 'من تاريخ', periodToLabel: 'إلى تاريخ',
    worksTitle: 'الأعمال المنفذة', worksColCategory: 'البند', worksColActivity: 'وصف العمل', worksColLocation: 'الموقع',
    noWorks: 'لا توجد أعمال مسجلة لهذا التقرير.',
    photosTitle: 'صور الموقع', noPhotos: 'لا توجد صور مرفقة لهذا التقرير.',
    perfTitle: 'لوحة الأداء (Performance Dashboard)',
    perfLiveNote: '* هذا القسم يعرض أحدث بيانات الأداء المتاحة دايمًا، بغض النظر عن التقرير المختار فوق. (هذا تقرير قديم اتحفظ قبل تفعيل حفظ لقطة الأداء لكل تقرير)',
    perfSnapshotNote: '* بيانات الأداء دي محفوظة زي ما كانت بالظبط وقت حفظ هذا التقرير.',
    freezePerfBtn: 'تجميد بيانات الأداء لهذا التقرير',
    confirmFreezePerf: 'هل تريد حفظ بيانات الأداء الحالية بشكل دائم مع التقرير رقم {no}؟ بعد كده هذا التقرير هيعرض دايمًا نفس البيانات دي، ومش هيتحدث تاني حتى لو الأداء الحي اتغيّر.',
    freezePerfSuccess: 'تم تجميد بيانات الأداء لهذا التقرير بنجاح.',
    freezePerfErr: 'تعذر حفظ لقطة الأداء. حاولي مرة أخرى.',
    freezePerfNoData: 'لسه البيانات الحية بتتحمل، حاولي تاني بعد شوية.',
    btnPrint: 'طباعة',
    deleteReportViewBtn: 'حذف التقرير',
    confirmDeleteReportView: 'هل أنتِ متأكدة إنك عايزة تحذفي التقرير رقم {no} نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.',
    noReportSelectedToDeleteView: 'اختاري تقرير محفوظ الأول عشان تقدري تحذفيه.',
    deleteViewSuccess: 'تم حذف التقرير نهائيًا بنجاح.',
    deleteViewErr: 'تعذر حذف التقرير. حاولي مرة أخرى.',
  },
  en: {
    pageTitle: 'Weekly Report — View',
    pageSubtitle: '👁️ View-only page — open to any visitor',
    navHome: 'Home', navSummary: 'Summary', navTasks: 'Tasks', navGeneral: 'General',
    navApprovals: 'Approvals', navTeam: 'Team Overview', navDashboard: 'Dashboard',
    navReport: 'Weekly Report', navReportView: 'View Report', navLogout: 'Logout',
    chooseReport: 'Choose a report', loadingReport: 'Loading...', loadingReportFull: 'Loading report...',
    noReports: 'No saved reports', noReportsYet: 'No saved reports yet.',
    loadListErr: 'Could not load reports. Try refreshing the page.', loadErr: 'Could not load this report.',
    reportOptionLabel: 'Report No.',
    reportInfoTitle: 'Report Details', reportNoLabel: 'Report No.', periodFromLabel: 'From date', periodToLabel: 'To date',
    worksTitle: 'Work Completed', worksColCategory: 'Category', worksColActivity: 'Activity', worksColLocation: 'Location',
    noWorks: 'No works recorded for this report.',
    photosTitle: 'Site Photos', noPhotos: 'No photos attached to this report.',
    perfTitle: 'Performance Dashboard',
    perfLiveNote: '* This section always shows the latest available performance data, regardless of the report selected above. (This is an older report saved before per-report performance snapshots were enabled)',
    perfSnapshotNote: '* This performance data is saved exactly as it was at the time this report was created.',
    freezePerfBtn: 'Freeze performance data for this report',
    confirmFreezePerf: 'Save the current performance data permanently with report No. {no}? After this, the report will always show this same data, even if the live performance data changes later.',
    freezePerfSuccess: 'Performance data has been frozen for this report.',
    freezePerfErr: 'Could not save the performance snapshot. Please try again.',
    freezePerfNoData: 'Live data is still loading, please try again in a moment.',
    btnPrint: 'Print',
    deleteReportViewBtn: 'Delete Report',
    confirmDeleteReportView: 'Are you sure you want to permanently delete report No. {no}? This action cannot be undone.',
    noReportSelectedToDeleteView: 'Choose a saved report first to delete it.',
    deleteViewSuccess: 'Report permanently deleted.',
    deleteViewErr: 'Could not delete the report. Please try again.',
  }
});

// تسجيل الخروج: يُعالَج بالكامل عبر window.logoutUser() في auth-guard.js
// (تُنهي الجلسة فعليًا عبر Supabase). لا تُعرَّف هنا نسخة محلية بديلة.

// ---------- Saved reports list (read-only) ----------
async function loadReportsList() {
  const sel = document.getElementById('reportsSelect');
  try {
    const { data, error } = await client
      .from('weekly_reports')
      .select('id, report_no, period_from, period_to')
      .order('report_no', { ascending: false });
    if (error) throw error;
    const reports = data || [];
    if (!reports.length) {
      sel.innerHTML = `<option value="">${T('noReports')}</option>`;
      document.getElementById('reportContent').innerHTML = `<div class="loading-state">${T('noReportsYet')}</div>`;
      loadPerformanceDashboard();
      return;
    }
    sel.innerHTML = reports.map(r =>
      `<option value="${r.id}">${T('reportOptionLabel')} ${escapeHtml(r.report_no)} (${r.period_from || '-'} → ${r.period_to || '-'})</option>`
    ).join('');
    sel.value = reports[0].id;
    onSelectReport();
  } catch (e) {
    console.error(e);
    sel.innerHTML = `<option value="">${T('loadListErr')}</option>`;
    document.getElementById('reportContent').innerHTML = `<div class="loading-state">${T('loadListErr')}</div>`;
  }
}

let currentViewedReportId = null;
let currentViewedReportNo = '';

async function resolvePhotoUrls(list) {
  const targets = (list || []).filter(p => p.path && !p.url);
  if (!targets.length) return;
  const { data, error } = await client.storage
    .from('report-photos')
    .createSignedUrls(targets.map(p => p.path), 6 * 60 * 60);
  if (error) { console.error('createSignedUrls failed', error); return; }
  const byPath = {};
  (data || []).forEach(r => { if (r.signedUrl) byPath[r.path] = r.signedUrl; });
  targets.forEach(p => { if (byPath[p.path]) p.url = byPath[p.path]; });
}

async function onSelectReport() {
  const id = document.getElementById('reportsSelect').value;
  const content = document.getElementById('reportContent');
  if (!id) { currentViewedReportId = null; currentViewedReportNo = ''; return; }
  content.innerHTML = `<div class="loading-state"><i class="fa-solid fa-spinner fa-spin"></i> ${T('loadingReportFull')}</div>`;
  try {
    const { data, error } = await client.from('weekly_reports').select('*').eq('id', id).single();
    if (error) throw error;
    currentViewedReportId = data.id;
    currentViewedReportNo = data.report_no || '';
    await resolvePhotoUrls(data.photos || []);
    renderReport(data);

    // بيانات الأداء: لو التقرير ده فيه لقطة محفوظة وقت حفظه بنعرضها، ولو
    // تقرير قديم اتحفظ قبل تفعيل الميزة دي بنرجع لأحدث بيانات حية كحل بديل
    if (data.performance_snapshot) {
      renderPerformanceSnapshot(data.performance_snapshot);
    } else {
      loadPerformanceDashboard();
    }
  } catch (e) {
    console.error(e);
    currentViewedReportId = null;
    currentViewedReportNo = '';
    content.innerHTML = `<div class="loading-state">${T('loadErr')}</div>`;
  }
}

// ---------- Permissions: delete restricted to admin / super_admin ----------
window.isPrivilegedViewer = false;
function applyViewPermissions() {
  const role = window.currentUserRole; // set by auth-guard.js
  window.isPrivilegedViewer = (role === 'super_admin' || role === 'admin');
  document.querySelectorAll('.privileged-only').forEach(el => {
    el.style.display = window.isPrivilegedViewer ? '' : 'none';
  });
  // The freeze button has extra conditions (must be an old report currently
  // showing *live* data) on top of the privileged-only check above, so
  // re-apply that logic every time permissions are (re)computed.
  updateFreezeBtnVisibility();
}

// ---------- Freeze (permanently snapshot) old reports that fall back to live data ----------
// Holds whatever live performance row was last fetched from `project_performance`,
// so freezePerformanceSnapshot() can save that exact payload without re-fetching
// (avoids a race where live data changes between render and save).
let lastLoadedLivePerfData = null;
let currentPerfNoteMode = 'live';

function updateFreezeBtnVisibility() {
  const btn = document.getElementById('freezePerfBtn');
  if (!btn) return;
  const shouldShow = window.isPrivilegedViewer
    && currentPerfNoteMode === 'live'
    && !!currentViewedReportId;
  btn.style.display = shouldShow ? '' : 'none';
}

async function freezePerformanceSnapshot() {
  if (!window.isPrivilegedViewer) return;
  if (!currentViewedReportId) {
    notify.error(T('noReportSelectedToDeleteView'));
    return;
  }
  if (!lastLoadedLivePerfData) {
    notify.error(T('freezePerfNoData'));
    return;
  }

  const idToFreeze = currentViewedReportId;
  const noToFreeze = currentViewedReportNo;
  const snapshotToSave = lastLoadedLivePerfData;
  const confirmMsg = T('confirmFreezePerf').replace('{no}', noToFreeze || '-');
  if (!(await notify.confirm(confirmMsg))) return;

  const btn = document.getElementById('freezePerfBtn');

  async function doFreeze() {
    btn.disabled = true;
    try {
      const { error } = await client
        .from('weekly_reports')
        .update({ performance_snapshot: snapshotToSave })
        .eq('id', idToFreeze);
      if (error) throw error;
      notify.success(T('freezePerfSuccess'));
      // Re-render this same report so it now reads its freshly-saved
      // snapshot instead of falling back to live data.
      renderPerformanceSnapshot(snapshotToSave);
      updateFreezeBtnVisibility();
    } catch (e) {
      console.error(e);
      notify.error(T('freezePerfErr'));
    } finally {
      btn.disabled = false;
    }
  }

  // Same PIN / password re-confirmation modal used for delete, since this
  // permanently changes what a saved report displays.
  if (typeof window.guardUpload === 'function') {
    try {
      window.guardUpload(doFreeze);
    } catch (e) {
      console.error('guardUpload failed:', e);
    }
  } else {
    console.error('PIN confirmation unavailable — freeze aborted for safety.');
    notify.error(T('freezePerfErr'));
  }
}

// ---------- Delete (permanent, admin / super_admin only, PIN re-confirmation) ----------
async function deleteViewedReport() {
  // Defense-in-depth: block here too even though the button is already
  // hidden for non-privileged roles by applyViewPermissions().
  if (!window.isPrivilegedViewer) return;

  if (!currentViewedReportId) {
    notify.error(T('noReportSelectedToDeleteView'));
    return;
  }

  const idToDelete = currentViewedReportId;
  const noToDelete = currentViewedReportNo;
  const confirmMsg = T('confirmDeleteReportView').replace('{no}', noToDelete || '-');
  if (!(await notify.confirm(confirmMsg))) return;

  const btn = document.getElementById('deleteReportViewBtn');

  async function doDelete() {
    btn.disabled = true;
    try {
      const { error } = await client.from('weekly_reports').delete().eq('id', idToDelete);
      if (error) throw error;
      notify.success(T('deleteViewSuccess'));
      currentViewedReportId = null;
      currentViewedReportNo = '';
      document.getElementById('reportContent').innerHTML = `<div class="loading-state">${T('noReportsYet')}</div>`;
      // Re-load the list from Supabase so the deleted report is gone for good
      // and never appears again for any visitor.
      await loadReportsList();
    } catch (e) {
      console.error(e);
      notify.error(T('deleteViewErr'));
    } finally {
      btn.disabled = false;
    }
  }

  // Same PIN / password re-confirmation modal used across the app (e.g. when
  // saving a report in weekly_report.html) — requires the admin/super_admin
  // secret code before the delete actually goes through.
  if (typeof window.guardUpload === 'function') {
    try {
      window.guardUpload(doDelete);
    } catch (e) {
      console.error('guardUpload failed:', e);
    }
  } else {
    // If auth-guard.js hasn't loaded its PIN modal for some reason, do not
    // silently delete without the extra confirmation layer.
    console.error('PIN confirmation unavailable — delete aborted for safety.');
    notify.error(T('deleteViewErr'));
  }
}

function fmtDate(d) {
  if (!d) return '-';
  const dt = new Date(d);
  const dd = String(dt.getDate()).padStart(2, '0');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${dd}-${months[dt.getMonth()]}-${String(dt.getFullYear()).slice(2)}`;
}

function renderReport(data) {
  const works = data.works || [];
  const photos = data.photos || [];

  // ----- Cover page, same layout as the printed report's cover -----
  const coverHtml = `
    <div class="card cover-card">
      <div class="cover-inner">
        <div class="cover-logos">
          <img src="../images/WhatsApp%20Image%202025-11-24%20at%2010.33.58%20AM.jpeg" alt="MDECO" onerror="this.style.display='none'">
          <img src="../images/afford.jpg" alt="Affordable House" onerror="this.style.display='none'">
        </div>
        <img class="cover-photo" src="../images/spark-building.jpeg" alt="ECODAN Offices' Complex Project" onerror="this.style.display='none'">
        <div class="cover-titlebar">ECODAN Offices' Complex Project - SPARK</div>
        <div class="cover-reportno">Weekly Report No ${escapeHtml(data.report_no || '-')}</div>
        <div class="cover-period">For the period from ${fmtDate(data.period_from)} to ${fmtDate(data.period_to)}</div>
      </div>
    </div>`;

  let worksHtml;
  if (works.length) {
    worksHtml = `
      <table class="works-table">
        <thead><tr><th>${T('worksColCategory')}</th><th>${T('worksColActivity')}</th><th>${T('worksColLocation')}</th></tr></thead>
        <tbody>
          ${works.map(w => `
            <tr>
              <td>${escapeHtml(w.category)}</td>
              <td class="activity-cell">${escapeHtml(w.activity)}</td>
              <td>${escapeHtml(w.location)}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  } else {
    worksHtml = `<div class="empty-note">${T('noWorks')}</div>`;
  }

  let photosHtml;
  if (photos.length) {
    photosHtml = `
      <div class="photo-grid">
        ${photos.map(p => `
          <div class="photo-block">
            <img src="${p.url || p.dataUrl || ''}">
            ${p.caption ? `<div class="photo-caption">${escapeHtml(p.caption)}</div>` : ''}
          </div>`).join('')}
      </div>`;
  } else {
    photosHtml = `<div class="empty-note">${T('noPhotos')}</div>`;
  }

  // Print-only pages: same photos, chunked 4-per-page and sized for easy
  // viewing (see buildPhotoPrintPagesHtml). Hidden on screen, shown instead
  // of .photo-grid-card only when printing (see the @media print rules).
  const photoPrintPagesHtml = buildPhotoPrintPagesHtml(photos);

  document.getElementById('reportContent').innerHTML = `
    ${coverHtml}
    <div class="card">
      <h2 class="section-title"><i class="fa-solid fa-circle-info"></i> ${T('reportInfoTitle')}</h2>
      <div class="meta-row">
        <div class="meta-item"><div class="lbl">${T('reportNoLabel')}</div><div class="val">${escapeHtml(data.report_no || '-')}</div></div>
        <div class="meta-item"><div class="lbl">${T('periodFromLabel')}</div><div class="val">${escapeHtml(data.period_from || '-')}</div></div>
        <div class="meta-item"><div class="lbl">${T('periodToLabel')}</div><div class="val">${escapeHtml(data.period_to || '-')}</div></div>
      </div>
    </div>
    <div class="card">
      <h2 class="section-title"><i class="fa-solid fa-list-check"></i> ${T('worksTitle')}</h2>
      ${worksHtml}
    </div>
    <div class="card photo-grid-card">
      <h2 class="section-title"><i class="fa-solid fa-camera"></i> ${T('photosTitle')}</h2>
      ${photosHtml}
    </div>
    ${photoPrintPagesHtml}
  `;
}

// Build the print-only "4 photos per page" pages as an HTML string. Any
// leftover photos (1–3) on the final page get a modifier class so CSS can
// center and enlarge them instead of leaving a sparse-looking grid.
function buildPhotoPrintPagesHtml(photos) {
  if (!photos.length) return '';
  const chunkSize = 4;
  const totalPages = Math.ceil(photos.length / chunkSize);
  let html = '';
  for (let i = 0; i < totalPages; i++) {
    const chunk = photos.slice(i * chunkSize, i * chunkSize + chunkSize);
    const title = totalPages > 1
      ? `Site Progress Photos for the Week (${i + 1}/${totalPages})`
      : 'Site Progress Photos for the Week';
    html += `
      <div class="photo-print-page">
        <div class="photo-page-title">${escapeHtml(title)}</div>
        <div class="photo-page-grid pv-count-${chunk.length}">
          ${chunk.map(p => `
            <div class="photo-block">
              <img src="${p.url || p.dataUrl || ''}">
              ${p.caption ? `<div class="photo-caption">${escapeHtml(p.caption)}</div>` : ''}
            </div>`).join('')}
        </div>
      </div>`;
  }
  return html;
}

// ---------- Performance dashboard (live data, same as performance.html) ----------
function perfFmtNum(n, dec) {
  if (n === null || n === undefined) return '-';
  return portalFormatNumber(n, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
function perfFmtDate(d) {
  return portalFormatDate(d, { day: '2-digit', month: '2-digit', year: 'numeric' }) || '-';
}

function perfDrawSpiGauge(spi) {
  const ctx = document.getElementById('perfSpiGauge').getContext('2d');
  Chart.getChart(ctx.canvas)?.destroy();
  new Chart(ctx, {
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
  const ctx = document.getElementById('perfPlannedActualChart').getContext('2d');
  Chart.getChart(ctx.canvas)?.destroy();
  new Chart(ctx, {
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
  const ctx = document.getElementById('perfScurveChart').getContext('2d');
  Chart.getChart(ctx.canvas)?.destroy();
  new Chart(ctx, {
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
  const ctx = document.getElementById('perfManpowerChart').getContext('2d');
  Chart.getChart(ctx.canvas)?.destroy();
  new Chart(ctx, {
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

let displayedPerformanceData;
function perfFormatPeople(count) {
  return count == null ? '-' : T(count === 1 ? 'performance.person' : 'performance.people', { count: perfFmtNum(count) });
}
document.addEventListener('portal:languagechange', () => {
  if (displayedPerformanceData) perfApplyData(displayedPerformanceData);
});
function perfApplyData(data) {
  displayedPerformanceData = data;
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
  perfRenderPlannedActualChart(weekly);

  const latest = weekly[weekly.length - 1] || { actual: 0, plan: 0 };
  perfDrawDonutGauge('perfActualGauge', latest.actual, '#1e40af');
  perfDrawDonutGauge('perfPlannedGauge', latest.plan, '#10b981');

  document.getElementById('perfManpowerPlanned').textContent = data.manpower_planned ?? '-';
  document.getElementById('perfManpowerPlannedTag').textContent = perfFormatPeople(data.manpower_planned);
  document.getElementById('perfManpowerActual').textContent = data.manpower_actual ?? '-';
  document.getElementById('perfManpowerActualTag').textContent = perfFormatPeople(data.manpower_actual);

  perfDrawSpiGauge(data.spi ?? 0);

  perfRenderScurve(data.scurve_data || []);
  perfRenderManpower(data.manpower_data || []);

  const ev = data.cash_flow_ev ?? 0, ai = data.cash_flow_ai ?? 0, pv = data.cash_flow_pv ?? 0;
  document.getElementById('perfCfEv1').textContent = T('performance.currency', { amount: perfFmtNum(ev) });
  document.getElementById('perfCfEv2').textContent = T('performance.currency', { amount: perfFmtNum(ev) });
  document.getElementById('perfCfAi').textContent = T('performance.currency', { amount: perfFmtNum(ai) });
  document.getElementById('perfCfPv').textContent = T('performance.currency', { amount: perfFmtNum(pv) });
  const varAiEv = ai - ev, varEvPv = ev - pv;
  document.getElementById('perfCfVarAiEv').textContent = T('performance.currency', { amount: perfFmtNum(varAiEv) });
  document.getElementById('perfCfVarEvPv').textContent = T('performance.currency', { amount: perfFmtNum(varEvPv) });
}

// بيغيّر نص الملاحظة تحت لوحة الأداء حسب المصدر: لقطة محفوظة مع التقرير،
// أو أحدث بيانات حية (للتقارير القديمة اللي اتحفظت قبل تفعيل هذه الميزة)
function perfSetNoteMode(mode) {
  currentPerfNoteMode = mode;
  const el = document.querySelector('[data-i18n="perfLiveNote"], [data-i18n="perfSnapshotNote"]');
  if (el) {
    const key = mode === 'snapshot' ? 'perfSnapshotNote' : 'perfLiveNote';
    el.setAttribute('data-i18n', key);
    el.textContent = T(key);
  }
  updateFreezeBtnVisibility();
}

async function loadPerformanceDashboard() {
  try {
    const { data, error } = await client.from('project_performance').select('*').eq('id', ((window.getSelectedCompanyId && window.getSelectedCompanyId()) || 1)).single();
    if (error) throw error;
    if (!data) throw new Error('no data');
    lastLoadedLivePerfData = data;
    perfApplyData(data);
    perfSetNoteMode('live');
  } catch (e) {

    document.getElementById('perfLoadingMsg').setAttribute('data-i18n', 'performance.loadError');
    console.error('[perf-view] load failed', e);
  }
}

// بيعرض بيانات الأداء المحفوظة مع التقرير نفسه (وقت حفظه) بدل أحدث بيانات حية
function renderPerformanceSnapshot(snapshot) {
  try {
    document.getElementById('perfLoadingMsg').style.display = 'none';
    perfApplyData(snapshot);
    perfSetNoteMode('snapshot');
  } catch (e) {
    console.error('[perf-view] snapshot render failed — falling back to live data', e);
    loadPerformanceDashboard();
  }
}

applyViewPermissions();
loadReportsList();
