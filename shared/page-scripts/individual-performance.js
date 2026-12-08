window.registerDictionary({
  "en": {
    "ip.title": "Individual Performance",
    "ui.ecodanProject": "ECODAN Offices Complex — SPARK Project",
    "ip.subtitle": "Single project dashboard: progress, schedule, manpower and cash flow",
    "performance.title": "Project Performance Dashboard",
    "performance.portal": "PROJECT PORTAL",
    "performance.print": "Print",
    "performance.edit": "Edit Data",
    "performance.view": "View Dashboard",
    "performance.chartDescription": "Weekly planned and actual completion percentages. Values are available in the tables below.",
    "performance.firstHalf": "First half of reporting periods",
    "performance.remaining": "Remaining reporting periods",
    "performance.period": "Date / Period",
    "performance.variancePercent": "Variance %",
    "performance.changeOrder": "Change Order (with VAT)",
    "performance.phaseOneEdit": "Contract Finish Date (Phase 1)",
    "performance.directPlannedCount": "Direct Planned (Person)",
    "performance.directActualCount": "Direct Actual (Person)",
    "performance.manpowerSpi": "Manpower & SPI",
    "performance.cashSar": "Cash Flow (SAR)",
    "performance.weeklyTable": "Weekly Table (Planned vs Actual) — Percentages",
    "performance.addWeek": "+ Add Week",
    "performance.weeklyCost": "S-Curve — Weekly Cost",
    "performance.weeklyHistogram": "Manpower Histogram — Weekly",
    "performance.cancel": "Cancel",
    "performance.save": "Save Changes",
    "performance.planPercent": "Plan %",
    "performance.weekNumeric": "Week (e.g. 07.07.2026)",
    "performance.weekShort": "Week (e.g. 29-Jun-20)",
    "performance.plannedCost": "Planned Cost",
    "performance.actualCost": "Actual Cost",
    "performance.saving": "Saving...",
    "performance.saved": "Saved successfully",
    "performance.noSave": "You do not have permission to save the data",
    "performance.saveError": "Could not save the data.",
    "performance.updated": "Updated: {date}",
    "performance.lastUpdated": "Last updated: {date}",
    "performance.missing": "Not available",
    "performance.logoPlaceholder": "Logo placeholder",
    "performance.logo": "Company Logo",
    "performance.originalLogo": "Original MDCEO company logo",
    "performance.reportLabel": "MDCEO project performance report"
  },
  "ar": {
    "ip.title": "الأداء الفردي",
    "ui.ecodanProject": "مجمع مكاتب ECODAN — مشروع SPARK",
    "ip.subtitle": "لوحة مشروع واحد: الإنجاز والجدول الزمني والعمالة والتدفق النقدي",
    "performance.title": "لوحة أداء المشروع",
    "performance.portal": "بوابة المشروع",
    "performance.print": "طباعة",
    "performance.edit": "تعديل البيانات",
    "performance.view": "عرض لوحة التحكم",
    "performance.chartDescription": "نسب الإنجاز الأسبوعية المخططة والفعلية. القيم متاحة في الجداول أدناه.",
    "performance.firstHalf": "النصف الأول من فترات التقرير",
    "performance.remaining": "فترات التقرير المتبقية",
    "performance.period": "التاريخ / الفترة",
    "performance.variancePercent": "الانحراف %",
    "performance.changeOrder": "أمر التغيير (شامل ضريبة القيمة المضافة)",
    "performance.phaseOneEdit": "تاريخ الانتهاء التعاقدي (المرحلة الأولى)",
    "performance.directPlannedCount": "العمالة المباشرة المخططة (عدد الأفراد)",
    "performance.directActualCount": "العمالة المباشرة الفعلية (عدد الأفراد)",
    "performance.manpowerSpi": "العمالة ومؤشر أداء الجدول الزمني (SPI)",
    "performance.cashSar": "التدفق النقدي (ريال سعودي)",
    "performance.weeklyTable": "الجدول الأسبوعي (المخطط والفعلي) — النسب المئوية",
    "performance.addWeek": "+ إضافة أسبوع",
    "performance.weeklyCost": "المنحنى التراكمي — التكلفة الأسبوعية",
    "performance.weeklyHistogram": "مخطط توزيع العمالة — أسبوعي",
    "performance.cancel": "إلغاء",
    "performance.save": "حفظ التغييرات",
    "performance.planPercent": "المخطط %",
    "performance.weekNumeric": "الأسبوع (مثال: 07.07.2026)",
    "performance.weekShort": "الأسبوع (مثال: 29-يونيو-20)",
    "performance.plannedCost": "التكلفة المخططة",
    "performance.actualCost": "التكلفة الفعلية",
    "performance.saving": "جارٍ الحفظ...",
    "performance.saved": "تم الحفظ بنجاح",
    "performance.noSave": "ليست لديك صلاحية حفظ البيانات",
    "performance.saveError": "تعذر حفظ البيانات.",
    "performance.updated": "تاريخ التحديث: {date}",
    "performance.lastUpdated": "آخر تحديث: {date}",
    "performance.missing": "غير متاح",
    "performance.logoPlaceholder": "موضع الشعار",
    "performance.logo": "شعار الشركة",
    "performance.originalLogo": "شعار شركة MDCEO",
    "performance.reportLabel": "تقرير أداء مشروع MDCEO"
  }
});

const SUPABASE_URL = "https://uhhtvpxtpayovbtmnstz.supabase.co";
const SUPABASE_KEY = "sb_publishable_QsS0UhLBORy6mOaBDgW62g_9OacC3oO";
// auth-guard creates the shared client asynchronously, so resolve it lazily.
const client = { from: (...args) => window.__guardClient.from(...args) };
function whenGuardReady(fn) {
  let started = false;
  const go = () => { if (started) return; started = true; fn(); };
  document.addEventListener('authguard:ready', go, { once: true });
  if (window.currentUserRole) go();
}

// Colours come from theme.css tokens so charts follow light/dark mode.
function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
const chartPalette = () => ({
  planned: themeColor('--green'),
  actual: themeColor('--blue-600'),
  grid: themeColor('--border'),
  surface: themeColor('--surface'),
  red: themeColor('--red'),
  orange: themeColor('--orange'),
  text: themeColor('--text')
});
const escAttr = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function fmtNum(n, dec) {
  if (n === null || n === undefined) return '-';
  return portalFormatNumber(n, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
function fmtDate(d) {
  return portalFormatDate(d, { day: '2-digit', month: '2-digit', year: 'numeric' }) || '-';
}

function drawDonutGauge(canvasId, percentValue, color) {
  const canvas = document.getElementById(canvasId);
  Chart.getChart(canvas)?.destroy();
  const ctx = canvas.getContext('2d');
  const colors = chartPalette();
  percentValue = Number(percentValue) || 0;
  const pct = Math.max(0, Math.min(100, percentValue));
  const numSegments = 20;
  const filledCount = pct > 0 ? Math.max(1, Math.round((pct / 100) * numSegments)) : 0;
  const segmentData = new Array(numSegments).fill(1);
  const segmentColors = new Array(numSegments).fill(0).map((_, i) => i < filledCount ? color : colors.grid);
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: segmentData,
        backgroundColor: segmentColors,
        borderWidth: 3,
        borderColor: colors.surface,
      }]
    },
    options: {
      responsive: true,
      devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: false,
    },
    plugins: [{
      id: 'centerText',
      afterDraw(chart) {
        const { ctx, chartArea } = chart;
        ctx.save();
        ctx.font = '700 15px ' + Chart.defaults.font.family;
        ctx.fillStyle = colors.text;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const cx = (chartArea.left + chartArea.right) / 2;
        const cy = (chartArea.top + chartArea.bottom) / 2;
        ctx.fillText(percentValue.toFixed(2) + '%', cx, cy);
        ctx.restore();
      }
    }]
  });
}

function drawSpiGauge(spi) {
  const canvas = document.getElementById('spiGauge');
  Chart.getChart(canvas)?.destroy();
  const ctx = canvas.getContext('2d');
  const colors = chartPalette();
  // Half-donut with red/yellow/green zones (0 - 1 - 1.5 - 2+ scale, clamp to 0-2 range for needle)
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [40, 20, 40],
        backgroundColor: [colors.red, colors.orange, colors.planned],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
      }]
    },
    options: {
      responsive: true,
      devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: false,
    }
  });
  document.getElementById('spiValue').textContent = 'SPI = ' + Number(spi).toFixed(2);
}

function splitWeeklyRecords(rows) {
  const middle = Math.ceil(rows.length / 2);
  return [rows.slice(0, middle), rows.slice(middle)];
}
function renderWeeklyTable(rows) {
  const groups = splitWeeklyRecords(rows);
  const numeric = value => value == null || String(value).trim() === '' || !Number.isFinite(Number(value)) ? null : Number(value);
  const percent = value => value == null ? '?' : value.toFixed(2) + '%';
  ['weeklyTable', 'weeklyTableSecond'].forEach((id, index) => {
    const table = document.getElementById(id), tbody = table.querySelector('tbody');
    tbody.replaceChildren();
    table.parentElement.hidden = index === 1 && groups[index].length === 0;
    groups[index].forEach(row => {
      const planned = numeric(row.plan), actual = numeric(row.actual);
      const variance = planned == null || actual == null ? null : actual - planned;
      const tr = document.createElement('tr');
      [String(row.week ?? '?'), percent(planned), percent(actual), variance == null ? '?' : (variance > 0 ? '+' : '') + percent(variance)].forEach((value, column) => {
        const td = document.createElement('td'); td.textContent = value;
        if (column === 3 && variance != null) td.className = variance >= 0 ? 'pa-positive' : 'pa-negative';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    if (!rows.length && index === 0) {
      const td = document.createElement('td'); td.colSpan = 4; td.textContent = T('performance.empty');
      const tr = document.createElement('tr'); tr.appendChild(td); tbody.appendChild(tr);
    }
  });
}

function renderPlannedActualChart(rows) {
  const ctx = document.getElementById('plannedActualChart').getContext('2d');
  Chart.getChart(ctx.canvas)?.destroy();
  const colors = chartPalette();
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.plannedThisPeriod'), data: rows.map(r => r.plan), backgroundColor: colors.planned, barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actualThisPeriod'), data: rows.map(r => r.actual), backgroundColor: colors.actual, barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: {
      responsive: true,
      devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 12, font: { size: 10 } } }, tooltip: { callbacks: { label: item => item.dataset.label + ': ' + Number(item.raw).toFixed(2) + '%' } } },
      animation: false,
      layout: { padding: { top: 6, right: 8 } },
      scales: { y: { beginAtZero: true, title: { display: true, text: T('performance.completion') }, ticks: { callback: value => value + '%', font: { size: 9 }, maxTicksLimit: 6 }, grid: { color: colors.grid }, border: { display: false } }, x: { grid: { display: false }, border: { color: colors.grid }, ticks: { autoSkip: true, maxTicksLimit: 10, minRotation: 0, maxRotation: 40, font: { size: 9 } } } }
    }
  });
}

function renderScurve(rows) {
  const canvas = document.getElementById('scurveChart');
  Chart.getChart(canvas)?.destroy();
  const ctx = canvas.getContext('2d');
  const colors = chartPalette();
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.plannedValueCost'), data: rows.map(r => r.planned_cost), backgroundColor: colors.planned, barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actualValueCost'), data: rows.map(r => r.actual_cost), backgroundColor: colors.actual, barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: {
      responsive: true,
      devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { position: 'top', labels: { boxWidth: 8, padding: 8, font: { size: 8 } } } },
      scales: {
        y: { beginAtZero: true, border: { display: false }, grid: { color: colors.grid }, ticks: { maxTicksLimit: 5, font: { size: 8 } } },
        x: { grid: { display: false }, ticks: { autoSkip: true, maxTicksLimit: 10, font: { size: 8 }, maxRotation: 45, minRotation: 45 } }
      }
    }
  });
}

function renderManpower(rows) {
  const canvas = document.getElementById('manpowerChart');
  Chart.getChart(canvas)?.destroy();
  const ctx = canvas.getContext('2d');
  const colors = chartPalette();
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.week),
      datasets: [
        { label: T('performance.planned'), data: rows.map(r => r.planned), backgroundColor: colors.planned, barPercentage: 0.6, categoryPercentage: 0.6 },
        { label: T('performance.actual'), data: rows.map(r => r.actual), backgroundColor: colors.actual, barPercentage: 0.6, categoryPercentage: 0.6 },
      ]
    },
    options: {
      responsive: true,
      devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { position: 'top', labels: { boxWidth: 8, padding: 8, font: { size: 8 } } } },
      scales: {
        y: { beginAtZero: true, border: { display: false }, grid: { color: colors.grid }, ticks: { maxTicksLimit: 5, font: { size: 8 } } },
        x: { grid: { display: false }, ticks: { autoSkip: true, maxTicksLimit: 10, font: { size: 8 }, maxRotation: 45, minRotation: 45 } }
      }
    }
  });
}

function setPerformanceText(id, key) {
  const el = document.getElementById(id);
  el.setAttribute('data-i18n', 'performance.' + key);
  window.applyTranslations(el);
}

function formatPeople(count) {
  return count == null ? '-' : T(count === 1 ? 'performance.person' : 'performance.people', { count: fmtNum(count) });
}

let currentData = null;
['portal:languagechange', 'portal:themechange'].forEach(eventName =>
  document.addEventListener(eventName, () => {
    if (currentData && window.performanceDashboardReady) loadDashboard(currentData);
  }));
let dashboardLoadGeneration = 0;

function weeklyRowTemplate(r) {
  r = r || { week: '', actual: '', plan: '' };
  return `
    <input type="text" data-i18n-placeholder="performance.weekNumeric" placeholder="Week (e.g. 07.07.2026)" class="w-week" value="${escAttr(r.week)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.actualPercent" placeholder="Actual %" class="w-actual" value="${escAttr(r.actual)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.planPercent" placeholder="Plan %" class="w-plan" value="${escAttr(r.plan)}">
    <button type="button" class="row-remove" onclick="this.closest('.row-line').remove()">✕</button>
  `;
}
function scurveRowTemplate(r) {
  r = r || { week: '', planned_cost: '', actual_cost: '' };
  return `
    <input type="text" data-i18n-placeholder="performance.weekShort" placeholder="Week (e.g. 29-Jun-20)" class="s-week" value="${escAttr(r.week)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.plannedCost" placeholder="Planned Cost" class="s-planned" value="${escAttr(r.planned_cost)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.actualCost" placeholder="Actual Cost" class="s-actual" value="${escAttr(r.actual_cost)}">
    <button type="button" class="row-remove" onclick="this.closest('.row-line').remove()">✕</button>
  `;
}
function manpowerRowTemplate(r) {
  r = r || { week: '', planned: '', actual: '' };
  return `
    <input type="text" data-i18n-placeholder="performance.weekShort" placeholder="Week (e.g. 29-Jun-20)" class="m-week" value="${escAttr(r.week)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.planned" placeholder="Planned" class="m-planned" value="${escAttr(r.planned)}">
    <input type="number" step="0.01" data-i18n-placeholder="performance.actual" placeholder="Actual" class="m-actual" value="${escAttr(r.actual)}">
    <button type="button" class="row-remove" onclick="this.closest('.row-line').remove()">✕</button>
  `;
}
function addRow(containerId, templateFn, data) {
  const div = document.createElement('div');
  div.className = 'row-line';
  div.innerHTML = templateFn(data);
  document.getElementById(containerId).appendChild(div);
}
function clearAndFillRows(containerId, templateFn, rows) {
  const el = document.getElementById(containerId);
  el.innerHTML = '';
  (rows || []).forEach(r => addRow(containerId, templateFn, r));
}

function toDateInput(d) {
  if (!d) return '';
  return new Date(d).toISOString().slice(0, 10);
}

function populateEditForm(data) {
  document.getElementById('f_contract_value_no_vat').value = data.contract_value_no_vat ?? '';
  document.getElementById('f_contract_value_vat').value = data.contract_value_vat ?? '';
  document.getElementById('f_approved_change_order').value = data.approved_change_order ?? '';
  document.getElementById('f_contract_finish_phase1').value = toDateInput(data.contract_finish_phase1);
  document.getElementById('f_finish_date_after_eot').value = toDateInput(data.finish_date_after_eot);
  document.getElementById('f_expected_finish_date').value = toDateInput(data.expected_finish_date);
  document.getElementById('f_manpower_planned').value = data.manpower_planned ?? '';
  document.getElementById('f_manpower_actual').value = data.manpower_actual ?? '';
  document.getElementById('f_spi').value = data.spi ?? '';
  document.getElementById('f_cash_flow_ev').value = data.cash_flow_ev ?? '';
  document.getElementById('f_cash_flow_ai').value = data.cash_flow_ai ?? '';
  document.getElementById('f_cash_flow_pv').value = data.cash_flow_pv ?? '';

  clearAndFillRows('weeklyRows', weeklyRowTemplate, data.weekly_table);
  clearAndFillRows('scurveRows', scurveRowTemplate, data.scurve_data);
  clearAndFillRows('manpowerRows', manpowerRowTemplate, data.manpower_data);
}

function toggleEditMode() {
  const dash = document.getElementById('dashboard');
  const panel = document.getElementById('editPanel');
  const opening = panel.style.display !== 'block';
  if (opening) {
    if (currentData) populateEditForm(currentData);
    dash.style.display = 'none';
    panel.style.display = 'block';
    setPerformanceText('editToggleBtn', 'view');
  } else {
    dash.style.display = 'block';
    panel.style.display = 'none';
    setPerformanceText('editToggleBtn', 'edit');
  }
}

function collectRows(containerId, mapFn) {
  return [...document.querySelectorAll('#' + containerId + ' .row-line')].map(mapFn).filter(Boolean);
}

async function saveDashboard() {
  const statusEl = document.getElementById('saveStatus');

  // Extra safety net: block saving here too if this role can't edit
  // (the Edit Data button is already hidden for these roles by auth-guard.js)
  if (typeof window.canEditDashboard !== 'undefined' && window.canEditDashboard === false) {
    if (statusEl) {
      setPerformanceText('saveStatus', 'noSave');
      statusEl.style.color = 'var(--red)';
      statusEl.style.fontWeight = '800';
    }
    return;
  }

  const payload = {
    id: ((window.getSelectedCompanyId && window.getSelectedCompanyId()) || 1),
    contract_value_no_vat: parseFloat(document.getElementById('f_contract_value_no_vat').value) || null,
    contract_value_vat: parseFloat(document.getElementById('f_contract_value_vat').value) || null,
    approved_change_order: document.getElementById('f_approved_change_order').value || '-',
    contract_finish_phase1: document.getElementById('f_contract_finish_phase1').value || null,
    finish_date_after_eot: document.getElementById('f_finish_date_after_eot').value || null,
    expected_finish_date: document.getElementById('f_expected_finish_date').value || null,
    manpower_planned: parseInt(document.getElementById('f_manpower_planned').value) || 0,
    manpower_actual: parseInt(document.getElementById('f_manpower_actual').value) || 0,
    spi: parseFloat(document.getElementById('f_spi').value) || 0,
    cash_flow_ev: parseFloat(document.getElementById('f_cash_flow_ev').value) || 0,
    cash_flow_ai: parseFloat(document.getElementById('f_cash_flow_ai').value) || 0,
    cash_flow_pv: parseFloat(document.getElementById('f_cash_flow_pv').value) || 0,
    weekly_table: collectRows('weeklyRows', row => {
      const week = row.querySelector('.w-week').value.trim();
      if (!week) return null;
      return {
        week,
        actual: parseFloat(row.querySelector('.w-actual').value) || 0,
        plan: parseFloat(row.querySelector('.w-plan').value) || 0,
      };
    }),
    scurve_data: collectRows('scurveRows', row => {
      const week = row.querySelector('.s-week').value.trim();
      if (!week) return null;
      return {
        week,
        planned_cost: parseFloat(row.querySelector('.s-planned').value) || 0,
        actual_cost: parseFloat(row.querySelector('.s-actual').value) || 0,
      };
    }),
    manpower_data: collectRows('manpowerRows', row => {
      const week = row.querySelector('.m-week').value.trim();
      if (!week) return null;
      return {
        week,
        planned: parseFloat(row.querySelector('.m-planned').value) || 0,
        actual: parseFloat(row.querySelector('.m-actual').value) || 0,
      };
    }),
    updated_at: new Date().toISOString(),
  };

  async function doSave() {
    try {
      setPerformanceText('saveStatus', 'saving');
      statusEl.style.color = 'var(--text)';
      statusEl.style.fontWeight = '700';

      const { error } = await client.from('project_performance').upsert(payload);

      if (error) {
        setPerformanceText('saveStatus', 'saveError');
        statusEl.style.color = 'var(--red)';
        statusEl.style.fontWeight = '800';
        console.error(error);
        return;
      }

      setPerformanceText('saveStatus', 'saved');
      statusEl.style.color = 'var(--green)';
      statusEl.style.fontWeight = '800';
      setTimeout(() => location.reload(), 1500);
    } catch (e) {
      setPerformanceText('saveStatus', 'saveError');
      statusEl.style.color = 'var(--red)';
      statusEl.style.fontWeight = '800';
      console.error(e);
    }
  }

  if (typeof window.guardUpload === 'function') {
    try {
      window.guardUpload(doSave);
    } catch (e) {
      // guardUpload itself failed - don't leave the user without feedback, just save directly
      console.error('guardUpload failed, saving directly:', e);
      doSave();
    }
  } else {
    doSave();
  }
}

async function loadDashboard(snapshot) {
  const loadGeneration = ++dashboardLoadGeneration;
  try {
    let data = snapshot;
    if (!data) {
      const result = await client
        .from('project_performance')
        .select('*')
        .eq('id', ((window.getSelectedCompanyId && window.getSelectedCompanyId()) || 1))
        .single();
      if (result.error) throw result.error;
      data = result.data;
    }
    if (!data) throw new Error('no data');
    if (loadGeneration !== dashboardLoadGeneration) return;

    currentData = data;
    document.getElementById('reportProjectName').textContent = T('ui.ecodanProject');
    document.getElementById('reportDate').textContent = T('performance.updated', {
      date: portalFormatDate(data.updated_at, { timeZone: 'Asia/Riyadh', day: '2-digit', month: 'short', year: 'numeric' }) || T('performance.missing')
    });
    document.getElementById('loadingMsg').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('updatedMeta').textContent = T('performance.lastUpdated', {
      date: portalFormatDate(data.updated_at, { dateStyle: 'medium', timeStyle: 'short' }) || '-'
    });

    // Contract info
    document.getElementById('valNoVat').textContent = fmtNum(data.contract_value_no_vat, 2);
    document.getElementById('valVat').textContent = fmtNum(data.contract_value_vat, 2);
    document.getElementById('valChangeOrder').textContent = data.approved_change_order || '-';
    document.getElementById('valPhase1').textContent = fmtDate(data.contract_finish_phase1);
    document.getElementById('valEot').textContent = fmtDate(data.finish_date_after_eot);
    document.getElementById('valExpected').textContent = fmtDate(data.expected_finish_date);

    // Weekly table + planned/actual chart
    const weekly = data.weekly_table || [];
    renderWeeklyTable(weekly);
    renderPlannedActualChart(weekly);

    // Gauges - latest week's actual/planned %
    const latest = weekly[weekly.length - 1] || { actual: 0, plan: 0 };
    drawDonutGauge('actualGauge', latest.actual, chartPalette().actual);
    drawDonutGauge('plannedGauge', latest.plan, chartPalette().planned);

    // Manpower this week
    document.getElementById('manpowerPlanned').textContent = data.manpower_planned ?? '-';
    document.getElementById('manpowerPlannedTag').textContent = formatPeople(data.manpower_planned);
    document.getElementById('manpowerActual').textContent = data.manpower_actual ?? '-';
    document.getElementById('manpowerActualTag').textContent = formatPeople(data.manpower_actual);

    // SPI
    drawSpiGauge(data.spi ?? 0);

    // S-Curve + Manpower histogram
    renderScurve(data.scurve_data || []);
    renderManpower(data.manpower_data || []);

    // Cash flow
    const ev = data.cash_flow_ev ?? 0, ai = data.cash_flow_ai ?? 0, pv = data.cash_flow_pv ?? 0;
    document.getElementById('cfEv1').textContent = T('performance.currency', { amount: fmtNum(ev) });
    document.getElementById('cfEv2').textContent = T('performance.currency', { amount: fmtNum(ev) });
    document.getElementById('cfAi').textContent = T('performance.currency', { amount: fmtNum(ai) });
    document.getElementById('cfPv').textContent = T('performance.currency', { amount: fmtNum(pv) });
    const varAiEv = ai - ev;
    const varEvPv = ev - pv;
    document.getElementById('cfVarAiEv').textContent = T('performance.currency', { amount: fmtNum(varAiEv) });
    document.getElementById('cfVarEvPv').textContent = T('performance.currency', { amount: fmtNum(varEvPv) });
    document.getElementById('cfVarAiEv').classList.toggle('negative', varAiEv < 0);
    document.getElementById('cfVarEvPv').classList.toggle('negative', varEvPv < 0);
    window.performanceDashboardReady = true;
    document.dispatchEvent(new CustomEvent('performance-dashboard-ready'));

  } catch (e) {
    if (loadGeneration !== dashboardLoadGeneration) return;
    setPerformanceText('loadingMsg', 'loadError');
    console.error(e);
    document.dispatchEvent(new CustomEvent('performance-dashboard-ready', {
      detail: { error: e && e.message ? e.message : String(e) }
    }));
  }
}

async function printPerformanceDashboard() {
  if (!window.performanceDashboardReady) return;
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('#dashboard img')].map(img => img.decode().catch(() => {})));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  window.print();
}
// Chart.js needs explicit paper dimensions before printing and screen dimensions afterward.
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('#dashboard canvas').forEach(canvas => {
    const chart = Chart.getChart(canvas), box = canvas.parentElement;
    if (chart) { chart.resize(box.clientWidth, box.clientHeight); chart.update('none'); }
  });
});
window.addEventListener('afterprint', () => {
  document.querySelectorAll('#dashboard canvas').forEach(canvas => Chart.getChart(canvas)?.resize());
});
if (new URLSearchParams(location.search).get('snapshot') === '1') {
  let snapshotReceived = false;
  function receivePerformanceSnapshot(event) {
    if (event.source !== window.parent || !event.data || event.data.type !== 'performance-print-snapshot') return;
    snapshotReceived = true;
    window.removeEventListener('message', receivePerformanceSnapshot);
    clearTimeout(snapshotFallback);
    const snapshot = event.data.snapshot;
    whenGuardReady(() => loadDashboard(snapshot && Number(snapshot.id) === 1 ? snapshot : null));
  }
  window.addEventListener('message', receivePerformanceSnapshot);
  const snapshotFallback = setTimeout(function () {
    if (snapshotReceived) return;
    snapshotReceived = true;
    window.removeEventListener('message', receivePerformanceSnapshot);
    whenGuardReady(() => loadDashboard());
  }, 10000);
} else {
  whenGuardReady(() => loadDashboard());
}
