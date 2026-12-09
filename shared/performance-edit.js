/* Shared edit panel for project_performance (Individual + Group Performance).
   Each page sets window.performanceEditHooks = { getData, getCompanyId, viewId, viewDisplay?, canOpen? } */
window.registerDictionary({
  "en": {
    "performance.edit": "Edit Data",
    "performance.view": "View Dashboard",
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
    "performance.saveError": "Could not save the data."
  },
  "ar": {
    "performance.edit": "تعديل البيانات",
    "performance.view": "عرض لوحة التحكم",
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
    "performance.saveError": "تعذر حفظ البيانات."
  }
});
function setPerformanceText(id, key) {
  const el = document.getElementById(id);
  el.setAttribute('data-i18n', 'performance.' + key);
  window.applyTranslations(el);
}
const escAttr = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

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
  const hooks = window.performanceEditHooks;
  const dash = document.getElementById(hooks.viewId || 'dashboard');
  const panel = document.getElementById('editPanel');
  const opening = panel.style.display !== 'block';
  if (opening) {
    const data = hooks.getData();
    if (hooks.canOpen && !hooks.canOpen()) return;
    if (data) populateEditForm(data);
    dash.style.display = 'none';
    panel.style.display = 'block';
    setPerformanceText('editToggleBtn', 'view');
  } else {
    dash.style.display = hooks.viewDisplay ?? 'block';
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
    id: window.performanceEditHooks.getCompanyId(),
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

      const { error } = await window.__guardClient.from('project_performance').upsert(payload);

      if (error) {
        setPerformanceText('saveStatus', 'saveError');
        statusEl.style.color = 'var(--red)';
        statusEl.style.fontWeight = '800';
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
    }
  }

  if (typeof window.guardUpload === 'function') {
    try {
      window.guardUpload(doSave);
    } catch (e) {
      // guardUpload itself failed - don't leave the user without feedback, just save directly
      
      doSave();
    }
  } else {
    doSave();
  }
}
