const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const nf = (v, d = 0) => v == null ? '—' : portalFormatNumber(v, { minimumFractionDigits: d, maximumFractionDigits: d });
const PALETTE = ['#1e40af', '#0891b2', '#d97706', '#7c3aed', '#059669', '#dc2626', '#db2777', '#4b5563'];
const charts = {};
function drawChart(id, config) {
  if (charts[id]) { charts[id].destroy(); delete charts[id]; }
  const el = document.getElementById(id);
  if (!el || typeof Chart === 'undefined') return;
  charts[id] = new Chart(el, config);
}
function client() { return window.__guardClient; }
function parseWeek(s) { const m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/.exec(String(s || '').trim()); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; }
function parseISO(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; }
function fmtDay(ms) { return ms == null ? '—' : new Date(ms).toISOString().slice(0, 10); }
function showState(id, text, isError) { const el = document.getElementById(id); if (el) { el.className = 'state' + (isError ? ' error' : ''); el.textContent = text; el.style.display = text ? 'block' : 'none'; } }
function whenReady(fn) {
  let started = false;
  const go = () => { if (started) return; started = true; fn(); };
  document.addEventListener('authguard:ready', go, { once: true });
  if (window.currentUserRole) go();
}

window.registerDictionary({
  en: {
    'common.refresh': 'Refresh', 'common.open': 'Open', 'common.total': 'Total', 'common.average': 'Average',
    'navConsolidated': 'Consolidated Performance', 'navRequestsCount': 'Requests Count',
    'cons.title': 'Consolidated Performance', 'cons.subtitle': 'Project Performance Dashboard — all companies', 'cons.loading': 'Loading data...',
    'cons.error': 'Could not load the data. Please try again.', 'cons.empty': 'No companies found.',
    'cons.p3': 'Last 3 Months', 'cons.p6': 'Last 6 Months', 'cons.p12': 'Last 12 Months', 'cons.pAll': 'All Time', 'cons.allCompanies': 'All Companies',
    'cons.kpiTotalValue': 'Total Contract Value (SAR)', 'cons.kpiBehind': 'Companies Behind Plan', 'cons.kpiBehindSub': 'of {n} with data',
    'cons.kpiVariance': 'Avg. Variance (pts)', 'cons.kpiActual': 'Overall Progress', 'cons.kpiPlanned': 'Planned Progress',
    'cons.kpiCompanies': 'Companies', 'cons.kpiWithData': '{n} with performance data', 'cons.kpiContract': 'Total contract value (no VAT)',
    'cons.kpiManpower': 'Total manpower (actual / planned)', 'cons.vsPrev': 'vs previous week', 'cons.pts': 'pts', 'cons.companiesN': '{n} companies',
    'cons.trendTitle': 'Project Progress Trend', 'cons.actualProgress': 'Actual Progress', 'cons.plannedProgress': 'Planned Progress', 'cons.noTrend': 'No weekly data in this period.',
    'cons.statusTitle': 'Progress by Status', 'cons.complete': 'Complete',
    'cons.byCompanyTitle': 'Performance by Company', 'cons.actualPct': 'Actual %', 'cons.plannedPct': 'Planned %',
    'cons.summaryTitle': 'Project Summary', 'cons.totalWorks': 'Total Works', 'cons.completedWorks': 'Completed Works', 'cons.remainingWorks': 'Remaining Works', 'cons.overallProgress': 'Overall Progress',
    'cons.compareTitle': 'Companies Performance Comparison', 'cons.contractValue': 'Contract Value (SAR)', 'cons.completed': 'Completed (SAR)', 'cons.remaining': 'Remaining (SAR)',
    'cons.insightsTitle': 'Key Insights', 'cons.detailsTitle': 'Detailed breakdown',
    'cons.insOnTrack': 'Overall progress is {a}% against a plan of {p}% — on or ahead of schedule.',
    'cons.insBehindAll': 'Overall progress is {a}% against a plan of {p}% — {v} pts behind.',
    'cons.insNoneBehind': 'All companies are on or ahead of plan.',
    'cons.insSomeBehind': 'Behind plan ({n}): {names}.',
    'cons.insBest': 'Highest progress: {name} ({v}%).',
    'cons.insWorst': 'Largest gap behind plan: {name} ({v} pts).',
    'cons.insDelay': 'Expected to finish after the approved date: {n}.',
    'cons.insNoData': 'No performance data has been entered yet.',
    'cons.scheduleTitle': 'Progress & schedule', 'cons.costTitle': 'Manpower & cash flow (SAR)',
    'cons.company': 'Company', 'cons.planned': 'Planned %', 'cons.actual': 'Actual %', 'cons.variance': 'Variance (pts)', 'cons.spi': 'SPI', 'cons.status': 'Status',
    'cons.behindWeeks': 'Weeks behind', 'cons.contractFinish': 'Approved finish', 'cons.expectedFinish': 'Expected finish', 'cons.delayDays': 'Delay (days)', 'cons.week': 'Latest week', 'cons.updated': 'Updated',
    'cons.mpPlanned': 'Manpower planned', 'cons.mpActual': 'Manpower actual', 'cons.ev': 'EV', 'cons.pv': 'PV', 'cons.ai': 'AI', 'cons.evPv': 'EV − PV', 'cons.aiEv': 'AI − EV',
    'cons.ahead': 'Ahead', 'cons.onplan': 'On plan', 'cons.behind': 'Behind', 'cons.nodata': 'No data',
    'cons.chartManpower': 'Manpower: planned vs actual', 'cons.chartCash': 'Cash flow: PV vs EV vs AI',
    'cons.note': 'Each company keeps its own data; this page only reads and compares them. Open a company to view or edit its full dashboard.'
  },
  ar: {
    'common.refresh': 'تحديث', 'common.open': 'فتح', 'common.total': 'الإجمالي', 'common.average': 'المتوسط',
    'navConsolidated': 'الأداء المجمّع', 'navRequestsCount': 'عدد الطلبات',
    'cons.title': 'الأداء المجمّع', 'cons.subtitle': 'لوحة أداء المشاريع — كل الشركات', 'cons.loading': 'جارٍ تحميل البيانات...',
    'cons.error': 'تعذّر تحميل البيانات. حاول مرة أخرى.', 'cons.empty': 'لا توجد شركات.',
    'cons.p3': 'آخر 3 أشهر', 'cons.p6': 'آخر 6 أشهر', 'cons.p12': 'آخر 12 شهرًا', 'cons.pAll': 'كل الفترات', 'cons.allCompanies': 'كل الشركات',
    'cons.kpiTotalValue': 'إجمالي قيمة العقود (ريال)', 'cons.kpiBehind': 'شركات متأخرة عن الخطة', 'cons.kpiBehindSub': 'من {n} لديها بيانات',
    'cons.kpiVariance': 'متوسط الفرق (نقطة)', 'cons.kpiActual': 'الإنجاز الإجمالي', 'cons.kpiPlanned': 'الإنجاز المخطط',
    'cons.kpiCompanies': 'الشركات', 'cons.kpiWithData': '{n} لديها بيانات أداء', 'cons.kpiContract': 'إجمالي قيمة العقود (بدون ضريبة)',
    'cons.kpiManpower': 'إجمالي العمالة (فعلي / مخطط)', 'cons.vsPrev': 'مقارنة بالأسبوع السابق', 'cons.pts': 'نقطة', 'cons.companiesN': '{n} شركات',
    'cons.trendTitle': 'اتجاه تقدم المشروع', 'cons.actualProgress': 'الإنجاز الفعلي', 'cons.plannedProgress': 'الإنجاز المخطط', 'cons.noTrend': 'لا توجد بيانات أسبوعية في هذه الفترة.',
    'cons.statusTitle': 'الإنجاز حسب الحالة', 'cons.complete': 'مكتمل',
    'cons.byCompanyTitle': 'الأداء حسب الشركة', 'cons.actualPct': 'الفعلي %', 'cons.plannedPct': 'المخطط %',
    'cons.summaryTitle': 'ملخص المشروع', 'cons.totalWorks': 'إجمالي الأعمال', 'cons.completedWorks': 'الأعمال المنجزة', 'cons.remainingWorks': 'الأعمال المتبقية', 'cons.overallProgress': 'الإنجاز الإجمالي',
    'cons.compareTitle': 'مقارنة أداء الشركات', 'cons.contractValue': 'قيمة العقد (ريال)', 'cons.completed': 'المنجز (ريال)', 'cons.remaining': 'المتبقي (ريال)',
    'cons.insightsTitle': 'أهم الملاحظات', 'cons.detailsTitle': 'التفاصيل',
    'cons.insOnTrack': 'الإنجاز الإجمالي {a}% مقابل خطة {p}% — حسب الخطة أو متقدم عنها.',
    'cons.insBehindAll': 'الإنجاز الإجمالي {a}% مقابل خطة {p}% — متأخر {v} نقطة.',
    'cons.insNoneBehind': 'كل الشركات حسب الخطة أو متقدمة عنها.',
    'cons.insSomeBehind': 'شركات متأخرة عن الخطة ({n}): {names}.',
    'cons.insBest': 'أعلى إنجاز: {name} ({v}%).',
    'cons.insWorst': 'أكبر فجوة عن الخطة: {name} ({v} نقطة).',
    'cons.insDelay': 'شركات متوقع انتهاؤها بعد التاريخ المعتمد: {n}.',
    'cons.insNoData': 'لم تُدخل بيانات أداء بعد.',
    'cons.scheduleTitle': 'الإنجاز والجدول الزمني', 'cons.costTitle': 'العمالة والتدفق النقدي (ريال سعودي)',
    'cons.company': 'الشركة', 'cons.planned': 'المخطط %', 'cons.actual': 'الفعلي %', 'cons.variance': 'الفرق (نقطة)', 'cons.spi': 'SPI', 'cons.status': 'الحالة',
    'cons.behindWeeks': 'أسابيع التأخر', 'cons.contractFinish': 'تاريخ الانتهاء المعتمد', 'cons.expectedFinish': 'تاريخ الانتهاء المتوقع', 'cons.delayDays': 'التأخير (يوم)', 'cons.week': 'آخر أسبوع', 'cons.updated': 'آخر تحديث',
    'cons.mpPlanned': 'العمالة المخططة', 'cons.mpActual': 'العمالة الفعلية', 'cons.ev': 'EV', 'cons.pv': 'PV', 'cons.ai': 'AI', 'cons.evPv': 'EV − PV', 'cons.aiEv': 'AI − EV',
    'cons.ahead': 'متقدم', 'cons.onplan': 'حسب الخطة', 'cons.behind': 'متأخر', 'cons.nodata': 'لا توجد بيانات',
    'cons.chartManpower': 'العمالة: المخطط مقابل الفعلي', 'cons.chartCash': 'التدفق النقدي: PV مقابل EV مقابل AI',
    'cons.note': 'كل شركة تحتفظ ببياناتها الخاصة؛ هذه الصفحة تقرأها وتقارنها فقط. افتح الشركة لعرض أو تعديل لوحتها الكاملة.'
  }
});

(function () {
  let allRows = [];
  const view = { period: '6', company: 'all' };
  const STATUS_COLOR = { ahead: '#22c55e', onplan: '#3b82f6', behind: '#f59e0b', nodata: '#cbd5e1' };

  function metrics(p, perf) {
    const weekly = Array.isArray(perf && perf.weekly_table) ? perf.weekly_table.filter(r => num(r.plan) != null && num(r.actual) != null) : [];
    const last = weekly[weekly.length - 1] || null;
    const prev = weekly.length > 1 ? weekly[weekly.length - 2] : null;
    let streak = 0;
    for (let i = weekly.length - 1; i >= 0 && Number(weekly[i].actual) < Number(weekly[i].plan); i--) streak++;
    const plan = last ? Number(last.plan) : null, actual = last ? Number(last.actual) : null;
    const variance = last ? actual - plan : null;
    const baseDate = parseISO(perf && (perf.finish_date_after_eot || perf.contract_finish_phase1));
    const expDate = parseISO(perf && perf.expected_finish_date);
    const ev = num(perf && perf.cash_flow_ev), pv = num(perf && perf.cash_flow_pv), ai = num(perf && perf.cash_flow_ai);
    const contract = num(perf && perf.contract_value_no_vat);
    return {
      id: p.id, name: p.name || p.code || ('#' + p.id), weekly, week: last ? last.week : null, plan, actual, variance, streak,
      prevPlan: prev ? Number(prev.plan) : null, prevActual: prev ? Number(prev.actual) : null,
      status: !last ? 'nodata' : variance > 0.05 ? 'ahead' : variance < -0.05 ? 'behind' : 'onplan',
      spi: num(perf && perf.spi), baseDate, expDate, delay: baseDate != null && expDate != null ? Math.round((expDate - baseDate) / 864e5) : null,
      mpPlan: num(perf && perf.manpower_planned), mpActual: num(perf && perf.manpower_actual),
      contract, ev, pv, ai,
      done: contract != null && actual != null ? contract * actual / 100 : null,
      evPv: ev != null && pv != null ? ev - pv : null, aiEv: ai != null && ev != null ? ai - ev : null,
      updated: perf && perf.updated_at ? String(perf.updated_at).slice(0, 10) : null
    };
  }
  const sum = (list, key) => { const v = list.map(r => r[key]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
  const avg = (list, key) => { const v = list.map(r => r[key]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const signed = (v, d) => v == null ? '—' : `<span class="bidi-ltr ${v < 0 ? 'neg' : v > 0 ? 'pos' : ''}">${v > 0 ? '+' : ''}${nf(v, d)}</span>`;
  const rows = () => view.company === 'all' ? allRows : allRows.filter(r => String(r.id) === String(view.company));

  /* ---- chart plugins ---- */
  const valueLabels = { id: 'valueLabels', afterDatasetsDraw(chart) {
    const ctx = chart.ctx; ctx.save(); ctx.font = '600 11px "Segoe UI",sans-serif'; ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
    chart.data.datasets.forEach((ds, i) => chart.getDatasetMeta(i).data.forEach((bar, j) => { const v = ds.data[j]; if (v != null) ctx.fillText(nf(v, 1) + '%', bar.x, bar.y - 5); }));
    ctx.restore(); } };
  const lastPointTag = { id: 'lastPointTag', afterDatasetsDraw(chart) {
    const ds = chart.data.datasets[0]; const meta = chart.getDatasetMeta(0); if (!ds || !meta.data.length) return;
    let j = ds.data.length - 1; while (j >= 0 && ds.data[j] == null) j--; if (j < 0) return;
    const pt = meta.data[j], text = nf(ds.data[j], 1) + '%', ctx = chart.ctx;
    ctx.save(); ctx.font = '700 11px "Segoe UI",sans-serif'; const w = ctx.measureText(text).width + 14, h = 20;
    let x = Math.min(Math.max(pt.x - w / 2, chart.chartArea.left), chart.chartArea.right - w), y = pt.y - h - 8;
    ctx.fillStyle = '#1e40af'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 5) : ctx.rect(x, y, w, h); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + w / 2, y + h / 2 + 1); ctx.restore(); } };
  const centerText = { id: 'centerText', afterDraw(chart, _a, opts) {
    const { ctx, chartArea: ca } = chart; const cx = (ca.left + ca.right) / 2, cy = (ca.top + ca.bottom) / 2;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0b2a6f'; ctx.font = '800 24px "Segoe UI",sans-serif'; ctx.fillText(opts.main, cx, cy - 8);
    ctx.fillStyle = '#475569'; ctx.font = '600 13px "Segoe UI",sans-serif'; ctx.fillText(opts.sub, cx, cy + 14); ctx.restore(); } };

  function fillFilters() {
    const per = document.getElementById('consPeriod'), co = document.getElementById('consCompany');
    per.innerHTML = [['3', 'cons.p3'], ['6', 'cons.p6'], ['12', 'cons.p12'], ['all', 'cons.pAll']].map(([v, k]) => `<option value="${v}">${esc(T(k))}</option>`).join('');
    per.value = view.period;
    co.innerHTML = `<option value="all">${esc(T('cons.allCompanies'))}</option>` + allRows.map(r => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
    co.value = view.company;
  }

  function deltaHtml(v, d) {
    if (v == null) return '';
    const cls = v > 0.04 ? 'up' : v < -0.04 ? 'down' : '';
    const arrow = v > 0.04 ? '▲' : v < -0.04 ? '▼' : '■';
    return `<span class="cd-delta"><span class="${cls} bidi-ltr">${arrow} ${v > 0 ? '+' : ''}${nf(v, d)} ${esc(T('cons.pts'))}</span> <span class="sub">${esc(T('cons.vsPrev'))}</span></span>`;
  }

  function renderKpis(list, data) {
    const behind = list.filter(r => r.status === 'behind').length;
    const pairs = data.filter(r => r.prevActual != null);
    const dAct = pairs.length ? avg(pairs.map(r => ({ v: r.actual - r.prevActual })), 'v') : null;
    const dPlan = pairs.length ? avg(pairs.map(r => ({ v: r.plan - r.prevPlan })), 'v') : null;
    const dVar = pairs.length ? avg(pairs.map(r => ({ v: r.variance - (r.prevActual - r.prevPlan) })), 'v') : null;
    const avgVar = avg(data, 'variance'), avgAct = avg(data, 'actual'), avgPlan = avg(data, 'plan');
    const card = (ico, ic, tint, value, label, foot) =>
      `<div class="cd-kpi" style="--ic:${ic};--tint:${tint}"><div class="cd-kpi-top">${ico}<div><b><bdi class="bidi-ltr">${value}</bdi></b><span class="lbl">${esc(label)}</span></div></div><div>${foot || ''}</div></div>`;
    const icon = c => `<div class="cd-kpi-ico"><i class="fa-solid ${c}"></i></div>`;
    document.getElementById('consKpis').innerHTML =
      card(icon('fa-building-columns'), '#1d4ed8', '#dbeafe', nf(sum(list, 'contract')), T('cons.kpiTotalValue'), `<span class="cd-delta"><span class="sub">${esc(T('cons.companiesN', { n: list.length }))}</span></span>`) +
      card(icon(behind ? 'fa-triangle-exclamation' : 'fa-check'), behind ? '#f59e0b' : '#16a34a', behind ? '#fef3c7' : '#dcfce7', behind, T('cons.kpiBehind'), `<span class="cd-delta"><span class="sub">${esc(T('cons.kpiBehindSub', { n: data.length }))}</span></span>`) +
      card(icon('fa-calendar-days'), '#2563eb', '#dbeafe', avgVar == null ? '—' : (avgVar > 0 ? '+' : '') + nf(avgVar, 1), T('cons.kpiVariance'), deltaHtml(dVar, 1)) +
      card(`<div class="cd-kpi-ring" style="--p:${avgAct || 0}"></div>`, '', '#dcfce7', avgAct == null ? '—' : nf(avgAct, 1) + '%', T('cons.kpiActual'), deltaHtml(dAct, 1)) +
      card(icon('fa-clipboard-check'), '#6d28d9', '#ede9fe', avgPlan == null ? '—' : nf(avgPlan, 1) + '%', T('cons.kpiPlanned'), deltaHtml(dPlan, 1));
  }

  function renderTrend(list) {
    const cutoff = (() => {
      if (view.period === 'all') return -Infinity;
      const all = allRows.flatMap(r => r.weekly.map(w => parseWeek(w.week))).filter(x => x != null);
      return all.length ? Math.max(...all) - Number(view.period) * 30.44 * 864e5 : -Infinity;
    })();
    const byT = new Map();
    list.forEach(r => r.weekly.forEach(w => {
      const t = parseWeek(w.week); if (t == null || t < cutoff) return;
      const e = byT.get(t) || { label: w.week, plan: [], actual: [] };
      e.plan.push(Number(w.plan)); e.actual.push(Number(w.actual)); byT.set(t, e);
    }));
    const ts = [...byT.keys()].sort((a, b) => a - b);
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    document.getElementById('consTrendEmpty').style.display = ts.length ? 'none' : 'block';
    drawChart('consTrendChart', { type: 'line', plugins: [lastPointTag], data: { labels: ts.map(t => byT.get(t).label), datasets: [
      { label: T('cons.actualProgress'), data: ts.map(t => mean(byT.get(t).actual)), borderColor: '#1e40af', backgroundColor: 'rgba(30,64,175,.12)', fill: true, tension: .25, pointRadius: 4, pointBackgroundColor: '#1e40af', borderWidth: 3 },
      { label: T('cons.plannedProgress'), data: ts.map(t => mean(byT.get(t).plan)), borderColor: '#60a5fa', borderDash: [7, 5], tension: .25, pointRadius: 3, pointBackgroundColor: '#93c5fd', borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 26 } }, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }, x: { ticks: { maxTicksLimit: 8 }, grid: { display: false } } }, plugins: { legend: { display: false } } } });
  }

  function renderStatus(list, data) {
    const keys = ['ahead', 'onplan', 'behind', 'nodata'];
    const counts = keys.map(k => list.filter(r => r.status === k).length);
    const total = list.length || 1;
    const avgAct = avg(data, 'actual');
    drawChart('consStatusChart', { type: 'doughnut', plugins: [centerText], data: { labels: keys.map(k => T('cons.' + k)), datasets: [{ data: counts, backgroundColor: keys.map(k => STATUS_COLOR[k]), borderWidth: 3, borderColor: '#fff' }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '64%', plugins: { legend: { display: false }, centerText: { main: avgAct == null ? '—' : nf(avgAct, 1) + '%', sub: T('cons.complete') } } } });
    document.getElementById('consStatusList').innerHTML = keys.map((k, i) => counts[i] || k !== 'nodata'
      ? `<div class="cd-status-item"><span class="n"><i style="background:${STATUS_COLOR[k]}"></i>${esc(T('cons.' + k))} (${counts[i]})</span><b class="bidi-ltr">${nf(counts[i] / total * 100, 1)}%</b></div>` : '').join('');
  }

  function renderCompanyBars(list) {
    drawChart('consProgressChart', { type: 'bar', plugins: [valueLabels], data: { labels: list.map(r => r.name), datasets: [
      { label: T('cons.actualPct'), data: list.map(r => r.actual), backgroundColor: '#1e40af', borderRadius: 4 },
      { label: T('cons.plannedPct'), data: list.map(r => r.plan), backgroundColor: '#93c5fd', borderRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 18 } }, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } } });
  }

  function renderSummary(list) {
    const total = sum(list, 'contract') || 0, done = sum(list, 'done') || 0, rem = Math.max(total - done, 0);
    const pct = total ? done / total * 100 : 0;
    const item = (ico, color, k, v) => `<div class="cd-sum-item"><span class="n"><i class="fa-solid ${ico}" style="color:${color}"></i>${esc(T(k))}</span><b class="bidi-ltr">${nf(v)} SAR</b></div>`;
    document.getElementById('consSummary').innerHTML =
      `<div class="cd-sum-list">${item('fa-building', '#16a34a', 'cons.totalWorks', total)}${item('fa-circle-check', '#22c55e', 'cons.completedWorks', done)}${item('fa-hourglass-half', '#f59e0b', 'cons.remainingWorks', rem)}</div>` +
      `<div class="cd-bigring-wrap"><div class="cd-bigring" style="--p:${pct}"></div><div class="cd-bigring-txt"><b class="bidi-ltr">${nf(pct, 1)}%</b><span>${esc(T('cons.overallProgress'))}</span></div></div>`;
  }

  function renderCompare(list) {
    const th = k => `<th>${esc(T(k))}</th>`, thn = k => `<th class="num">${esc(T(k))}</th>`;
    const remOf = r => r.contract != null ? r.contract - (r.done || 0) : null;
    const tot = sum(list, 'contract'), dn = sum(list, 'done');
    document.getElementById('consCompareTable').innerHTML =
      `<thead><tr>${th('cons.company')}${thn('cons.contractValue')}${thn('cons.completed')}${thn('cons.remaining')}${thn('cons.actual')}${thn('cons.planned')}${thn('cons.variance')}${th('cons.status')}<th class="no-print"></th></tr></thead><tbody>` +
      list.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="num">${nf(r.contract)}</td><td class="num">${nf(r.done)}</td><td class="num">${nf(remOf(r))}</td><td class="num">${nf(r.actual, 1)}</td><td class="num">${nf(r.plan, 1)}</td><td class="num">${signed(r.variance, 1)}</td><td><span class="chip ${r.status}">${esc(T('cons.' + r.status))}</span></td><td class="no-print"><button class="btn no-print" data-open="${esc(r.id)}">${esc(T('common.open'))}</button></td></tr>`).join('') +
      (list.length > 1 ? `<tr class="total"><td>${esc(T('common.total'))}</td><td class="num">${nf(tot)}</td><td class="num">${nf(dn)}</td><td class="num">${nf(tot != null ? tot - (dn || 0) : null)}</td><td class="num">${nf(avg(list.filter(r => r.status !== 'nodata'), 'actual'), 1)}</td><td class="num">${nf(avg(list.filter(r => r.status !== 'nodata'), 'plan'), 1)}</td><td class="num">${signed(avg(list, 'variance'), 1)}</td><td></td><td class="no-print"></td></tr>` : '') + '</tbody>';
  }

  function renderInsights(list, data) {
    const items = [];
    if (!data.length) items.push(['warn', T('cons.insNoData')]);
    else {
      const a = avg(data, 'actual'), p = avg(data, 'plan'), v = a - p;
      items.push(v >= -0.05 ? ['', T('cons.insOnTrack', { a: nf(a, 1), p: nf(p, 1) })] : ['bad', T('cons.insBehindAll', { a: nf(a, 1), p: nf(p, 1), v: nf(Math.abs(v), 1) })]);
      const behind = list.filter(r => r.status === 'behind');
      items.push(behind.length ? ['warn', T('cons.insSomeBehind', { n: behind.length, names: behind.map(r => r.name).join(', ') })] : ['', T('cons.insNoneBehind')]);
      if (data.length > 1) {
        const best = data.reduce((m, r) => r.actual > m.actual ? r : m, data[0]);
        items.push(['', T('cons.insBest', { name: best.name, v: nf(best.actual, 1) })]);
        const worst = data.reduce((m, r) => r.variance < m.variance ? r : m, data[0]);
        if (worst.variance < -0.05) items.push(['warn', T('cons.insWorst', { name: worst.name, v: nf(Math.abs(worst.variance), 1) })]);
      }
      const late = list.filter(r => r.delay != null && r.delay > 0).length;
      if (late) items.push(['warn', T('cons.insDelay', { n: late })]);
    }
    document.getElementById('consInsights').innerHTML = items.slice(0, 5).map(([cls, txt]) =>
      `<div class="cd-ins-item ${cls}"><i class="fa-solid ${cls ? 'fa-exclamation' : 'fa-check'}"></i><span>${esc(txt)}</span></div>`).join('');
  }

  function renderDetails(list, data) {
    const th = k => `<th>${esc(T(k))}</th>`, thn = k => `<th class="num">${esc(T(k))}</th>`;
    document.getElementById('consScheduleTable').innerHTML =
      `<thead><tr>${th('cons.company')}${th('cons.status')}${thn('cons.planned')}${thn('cons.actual')}${thn('cons.variance')}${thn('cons.spi')}${thn('cons.behindWeeks')}${th('cons.week')}${th('cons.contractFinish')}${th('cons.expectedFinish')}${thn('cons.delayDays')}</tr></thead><tbody>` +
      list.map(r => `<tr><td><b>${esc(r.name)}</b></td><td><span class="chip ${r.status}">${esc(T('cons.' + r.status))}</span></td><td class="num">${nf(r.plan, 1)}</td><td class="num">${nf(r.actual, 1)}</td><td class="num">${signed(r.variance, 1)}</td><td class="num">${nf(r.spi, 2)}</td><td class="num">${r.status === 'nodata' ? '—' : r.streak}</td><td>${esc(r.week || '—')}</td><td>${fmtDay(r.baseDate)}</td><td>${fmtDay(r.expDate)}</td><td class="num">${r.delay == null ? '—' : `<span class="bidi-ltr ${r.delay > 0 ? 'neg' : 'pos'}">${r.delay > 0 ? '+' : ''}${nf(r.delay)}</span>`}</td></tr>`).join('') +
      (list.length > 1 ? `<tr class="total"><td>${esc(T('common.average'))}</td><td></td><td class="num">${nf(avg(data, 'plan'), 1)}</td><td class="num">${nf(avg(data, 'actual'), 1)}</td><td class="num">${signed(avg(data, 'variance'), 1)}</td><td class="num">${nf(avg(data, 'spi'), 2)}</td><td></td><td></td><td></td><td></td><td></td></tr>` : '') + '</tbody>';

    document.getElementById('consCostTable').innerHTML =
      `<thead><tr>${th('cons.company')}${thn('cons.mpPlanned')}${thn('cons.mpActual')}${thn('cons.contractValue')}${thn('cons.pv')}${thn('cons.ev')}${thn('cons.ai')}${thn('cons.evPv')}${thn('cons.aiEv')}${th('cons.updated')}</tr></thead><tbody>` +
      list.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="num">${nf(r.mpPlan)}</td><td class="num">${nf(r.mpActual)}</td><td class="num">${nf(r.contract)}</td><td class="num">${nf(r.pv)}</td><td class="num">${nf(r.ev)}</td><td class="num">${nf(r.ai)}</td><td class="num">${signed(r.evPv, 0)}</td><td class="num">${signed(r.aiEv, 0)}</td><td>${esc(r.updated || '—')}</td></tr>`).join('') +
      (list.length > 1 ? `<tr class="total"><td>${esc(T('common.total'))}</td><td class="num">${nf(sum(list, 'mpPlan'))}</td><td class="num">${nf(sum(list, 'mpActual'))}</td><td class="num">${nf(sum(list, 'contract'))}</td><td class="num">${nf(sum(list, 'pv'))}</td><td class="num">${nf(sum(list, 'ev'))}</td><td class="num">${nf(sum(list, 'ai'))}</td><td class="num">${signed(sum(list, 'evPv'), 0)}</td><td class="num">${signed(sum(list, 'aiEv'), 0)}</td><td></td></tr>` : '') + '</tbody>';

    const names = list.map(r => r.name);
    drawChart('consManpowerChart', { type: 'bar', data: { labels: names, datasets: [
      { label: T('cons.mpPlanned'), data: list.map(r => r.mpPlan), backgroundColor: '#93c5fd', borderRadius: 4 },
      { label: T('cons.mpActual'), data: list.map(r => r.mpActual), backgroundColor: '#1e40af', borderRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true }, x: { grid: { display: false } } }, plugins: { legend: { position: 'bottom' } } } });
    drawChart('consCashChart', { type: 'bar', data: { labels: names, datasets: [
      { label: 'PV', data: list.map(r => r.pv), backgroundColor: '#93c5fd', borderRadius: 4 },
      { label: 'EV', data: list.map(r => r.ev), backgroundColor: '#1e40af', borderRadius: 4 },
      { label: 'AI', data: list.map(r => r.ai), backgroundColor: '#0891b2', borderRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { callback: v => nf(v / 1e6, 1) + 'M' } }, x: { grid: { display: false } } }, plugins: { legend: { position: 'bottom' } } } });
  }

  function render() {
    const list = rows(), data = list.filter(r => r.status !== 'nodata');
    renderKpis(list, data);
    renderTrend(list);
    renderStatus(list, data);
    renderCompanyBars(list);
    renderSummary(list);
    renderCompare(list);
    renderInsights(list, data);
    renderDetails(list, data);
    document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { window.setSelectedCompany(b.dataset.open, { reload: false }); Routes.go('performance-overview'); });
  }

  async function load() {
    showState('consState', T('cons.loading'));
    document.getElementById('consContent').style.display = 'none';
    try {
      const [pr, pf] = await Promise.all([
        client().from('projects').select('id, code, name, is_active').eq('is_active', true).order('id'),
        client().from('project_performance').select('*')
      ]);
      if (pr.error) throw pr.error;
      if (pf.error) throw pf.error;
      const byId = new Map((pf.data || []).map(r => [Number(r.id), r]));
      allRows = (pr.data || []).map(p => metrics(p, byId.get(Number(p.id))));
      if (!allRows.length) { showState('consState', T('cons.empty')); return; }
      if (view.company !== 'all' && !allRows.some(r => String(r.id) === String(view.company))) view.company = 'all';
      showState('consState', '');
      document.getElementById('consContent').style.display = '';
      document.getElementById('updatedMeta').textContent = new Date().toLocaleString(window.portalLocale ? portalLocale() : undefined);
      fillFilters();
      render();
    } catch (e) {
      console.error(e);
      showState('consState', T('cons.error'), true);
    }
  }
  const previous = window.onLanguageChanged;
  window.onLanguageChanged = function (lang) { if (typeof previous === 'function') previous(lang); if (allRows.length) { fillFilters(); render(); } };
  document.getElementById('consRefresh').addEventListener('click', load);
  document.getElementById('consPeriod').addEventListener('change', e => { view.period = e.target.value; render(); });
  document.getElementById('consCompany').addEventListener('change', e => { view.company = e.target.value; render(); });
  whenReady(load);
})();
