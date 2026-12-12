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
// Every company, bypassing the single-company scoping of the company switcher.
function queryAll(table) { return (window.queryAllCompanies ? window.queryAllCompanies(table) : client().from(table)); }
async function fetchAll(table, columns, tune) {
  const rows = [], size = 1000;
  for (let from = 0; ; from += size) {
    let q = queryAll(table).select(columns);
    if (tune) q = tune(q);
    const { data, error } = await q.order('id', { ascending: true }).range(from, from + size - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < size) break;
  }
  return rows;
}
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
    'navConsolidated': 'Consolidated Performance', 'navRequestsCount': 'Requests Count',
    'req.title': 'Requests Overview', 'req.subtitle': 'Number of requests per company and status (admins only)', 'req.loading': 'Loading data...',
    'req.error': 'Could not load the requests. Please try again.', 'req.empty': 'No requests match the selected filters.',
    'req.export': 'Export CSV', 'req.company': 'Company', 'req.allCompanies': 'All companies', 'req.type': 'Request source', 'req.typeAll': 'All requests', 'req.typeUpload': 'File upload requests', 'req.typeContractor': 'Contractor requests',
    'req.from': 'From', 'req.to': 'To', 'req.reset': 'Reset',
    'req.ofTotal': '{p}% of {total} total', 'req.ofRegistered': 'of {total} registered ({p}%)', 'req.kpiTotal': 'Total requests', 'req.kpiPending': 'Pending', 'req.kpiApproved': 'Approved / completed', 'req.kpiRejected': 'Rejected', 'req.kpiWithdrawn': 'Withdrawn', 'req.kpiReview': 'Avg. review time', 'req.kpiRate': '{n}% of decided requests approved',
    'req.hours': '{n} h', 'req.days': '{n} days',
    'req.pending': 'Pending', 'req.approved': 'Approved / completed', 'req.rejected': 'Rejected', 'req.withdrawn': 'Withdrawn', 'req.other': 'Other',
    'req.chartCompany': 'Requests by company and status', 'req.chartTrend': 'Requests per week', 'req.tableTitle': 'Count by company',
    'req.colCompany': 'Company', 'req.upload': 'File upload requests', 'req.contractor': 'Contractor requests', 'req.total': 'Total', 'req.grand': 'All requests',
    'req.note': 'Withdrawn and deleted requests are counted separately. Dates use the day the request was submitted.', 'common.total': 'Total',
    'req.activity': 'Activity (request type)', 'req.discipline': 'Discipline', 'req.allActivities': 'All activities', 'req.allDisciplines': 'All disciplines', 'req.unspecified': 'Unspecified',
    'req.typeSectionTitle': 'Requests by type', 'req.typeEmpty': 'No submitted requests match the selected filters.',
    'req.hintTypes': 'Click a type to see its disciplines.', 'req.hintDisc': 'Showing the disciplines of "{a}". Choose "All activities" to go back.',
    'req.chartTypeBar': 'Submitted requests per type', 'req.chartDiscBar': 'Submitted requests per discipline', 'req.chartTypeShare': 'Share of each type', 'req.chartTypeStatus': 'Type by status (code)', 'req.chartTypeTrend': 'Submissions per week (top 5)', 'req.noDates': 'No dated submissions to draw a trend.',
    'req.typeTableTitle': 'Count by type', 'req.discTableTitle': 'Count by discipline', 'req.colType': 'Type', 'req.colDisc': 'Discipline', 'req.colRegistered': 'Registered', 'req.colSubmitted': 'Submitted', 'req.colResub': 'Resubmissions',
    'req.codeLabel': 'Code {c}', 'req.kTypes': 'Types with submissions', 'req.kDiscs': 'Disciplines with submissions', 'req.kSubmitted': 'Submitted requests', 'req.kSubmissions': 'Total submissions (incl. resubmissions)', 'req.kTop': 'Most requested', 'req.kTopSmall': '{n} submitted', 'req.kResub': 'Resubmission rate', 'req.kResubSmall': '{n} extra rounds',
    'req.typeNote': 'A request counts as submitted once it has at least one submission date. Resubmissions are the extra submission rounds after the first. Contractor requests count as one pending submission. File-upload requests have no type, so they are not part of this section.'
  },
  ar: {
    'navConsolidated': 'الأداء المجمّع', 'navRequestsCount': 'عدد الطلبات',
    'req.title': 'نظرة عامة على الطلبات', 'req.subtitle': 'عدد الطلبات لكل شركة وحسب الحالة (للمشرفين فقط)', 'req.loading': 'جارٍ تحميل البيانات...',
    'req.error': 'تعذّر تحميل الطلبات. حاول مرة أخرى.', 'req.empty': 'لا توجد طلبات تطابق الفلاتر المختارة.',
    'req.export': 'تصدير CSV', 'req.company': 'الشركة', 'req.allCompanies': 'كل الشركات', 'req.type': 'نوع الطلب', 'req.typeAll': 'كل الطلبات', 'req.typeUpload': 'طلبات رفع الملفات', 'req.typeContractor': 'طلبات المقاولين',
    'req.from': 'من', 'req.to': 'إلى', 'req.reset': 'إعادة ضبط',
    'req.ofTotal': '{p}٪ من إجمالي {total}', 'req.ofRegistered': 'من {total} مسجل ({p}٪)', 'req.kpiTotal': 'إجمالي الطلبات', 'req.kpiPending': 'قيد الانتظار', 'req.kpiApproved': 'مقبول / مكتمل', 'req.kpiRejected': 'مرفوض', 'req.kpiWithdrawn': 'مسحوب', 'req.kpiReview': 'متوسط وقت المراجعة', 'req.kpiRate': '{n}% من الطلبات المحسومة تم قبولها',
    'req.hours': '{n} ساعة', 'req.days': '{n} يوم',
    'req.pending': 'قيد الانتظار', 'req.approved': 'مقبول / مكتمل', 'req.rejected': 'مرفوض', 'req.withdrawn': 'مسحوب', 'req.other': 'أخرى',
    'req.chartCompany': 'الطلبات حسب الشركة والحالة', 'req.chartTrend': 'الطلبات أسبوعيًا', 'req.tableTitle': 'العدد لكل شركة',
    'req.colCompany': 'الشركة', 'req.upload': 'طلبات رفع الملفات', 'req.contractor': 'طلبات المقاولين', 'req.total': 'الإجمالي', 'req.grand': 'كل الطلبات',
    'req.note': 'الطلبات المسحوبة والمحذوفة تُحسب بشكل منفصل. التاريخ هو يوم تقديم الطلب.', 'common.total': 'الإجمالي',
    'req.activity': 'النشاط (نوع الطلب)', 'req.discipline': 'التخصص', 'req.allActivities': 'كل الأنشطة', 'req.allDisciplines': 'كل التخصصات', 'req.unspecified': 'غير محدد',
    'req.typeSectionTitle': 'الطلبات حسب النوع', 'req.typeEmpty': 'لا توجد طلبات مقدَّمة تطابق الفلاتر المختارة.',
    'req.hintTypes': 'اضغط على نوع لعرض تخصصاته.', 'req.hintDisc': 'عرض تخصصات "{a}". اختر "كل الأنشطة" للرجوع.',
    'req.chartTypeBar': 'عدد الطلبات المقدَّمة لكل نوع', 'req.chartDiscBar': 'عدد الطلبات المقدَّمة لكل تخصص', 'req.chartTypeShare': 'نسبة كل نوع', 'req.chartTypeStatus': 'النوع حسب الحالة (الكود)', 'req.chartTypeTrend': 'التقديمات أسبوعيًا (أعلى 5)', 'req.noDates': 'لا توجد تقديمات بتواريخ لرسم الاتجاه.',
    'req.typeTableTitle': 'العدد لكل نوع', 'req.discTableTitle': 'العدد لكل تخصص', 'req.colType': 'النوع', 'req.colDisc': 'التخصص', 'req.colRegistered': 'المسجَّل', 'req.colSubmitted': 'المقدَّم', 'req.colResub': 'إعادة التقديم',
    'req.codeLabel': 'كود {c}', 'req.kTypes': 'أنواع بها تقديمات', 'req.kDiscs': 'تخصصات بها تقديمات', 'req.kSubmitted': 'الطلبات المقدَّمة', 'req.kSubmissions': 'إجمالي التقديمات (مع إعادة التقديم)', 'req.kTop': 'الأكثر طلبًا', 'req.kTopSmall': '{n} مقدَّم', 'req.kResub': 'نسبة إعادة التقديم', 'req.kResubSmall': '{n} جولة إضافية',
    'req.typeNote': 'يُحسب الطلب مقدَّمًا إذا كان له تاريخ تقديم واحد على الأقل. إعادة التقديم هي جولات التقديم بعد الأولى. طلبات المقاولين تُحسب تقديمًا واحدًا قيد الانتظار. طلبات رفع الملفات ليس لها نوع، لذلك ليست ضمن هذا القسم.'
  }
});
(function () {
  const GROUPS = ['pending', 'approved', 'rejected', 'withdrawn', 'other'];
  const GROUP_COLOR = { pending: '#d97706', approved: '#16a34a', rejected: '#dc2626', withdrawn: '#64748b', other: '#94a3b8' };
  let companies = [], uploads = [], contractors = [], typeRows = [], loaded = false, typeError = false;
  const TCODES = ['A', 'B', 'C', 'D', 'pending'];
  const TCODE_COLOR = { A: '#10b981', B: '#3b82f6', C: '#f59e0b', D: '#8b5cf6', pending: '#94a3b8' };
  const TPALETTE = PALETTE.concat(['#0ea5e9', '#84cc16', '#f97316']);
  const OTHER_COLOR = '#94a3b8', TOP_N = 10, NONE = '__none__';
  const val = id => document.getElementById(id).value;
  const clean = v => String(v == null ? '' : v).trim();
  const trunc = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
  const typeName = k => k === NONE || !k ? T('req.unspecified') : k;
  // Submission dates in submittals are free text: yyyy-mm-dd or dd.mm.yyyy (also / and -).
  function anyDay(v) { const ms = parseISO(v) != null ? parseISO(v) : parseWeek(v); return ms == null ? null : fmtDay(ms); }
  function weekStart(day) { const d = new Date(day + 'T00:00:00Z'); if (isNaN(d)) return null; d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
  // Same rule as pages/summary.html: the code of the last revision that has a submission date.
  function submittalRow(r) {
    const revs = [[r.submitted_on, r.code], [r.submitted_on_1, r.code_1], [r.submitted_on_2, r.code_2], [r.submitted_on_3, r.code_3]]
      .map(x => ({ s: clean(x[0]), c: clean(x[1]).toUpperCase() })).filter(x => x.s);
    const last = revs.length ? revs[revs.length - 1].c : '';
    const days = revs.map(x => anyDay(x.s)).filter(Boolean).sort();
    return { project_id: r.project_id, act: clean(r.activity), disc: clean(r.discipline), subs: revs.length, g: ['A', 'B', 'C', 'D'].includes(last) ? last : 'pending', day: days[0] || null, days };
  }

  function group(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'approved' || s === 'completed') return 'approved';
    if (s.startsWith('pending')) return 'pending';
    if (s.includes('reject')) return 'rejected';
    if (s === 'withdrawn') return 'withdrawn';
    return 'other';
  }
  const dayOf = v => v ? String(v).slice(0, 10) : null;

  function filtered() {
    const company = document.getElementById('fCompany').value, type = document.getElementById('fType').value;
    const from = document.getElementById('fFrom').value, to = document.getElementById('fTo').value;
    const ok = r => (company === 'all' || String(r.project_id) === company) && (!from || (r.day && r.day >= from)) && (!to || (r.day && r.day <= to));
    return {
      up: type === 'contractor' ? [] : uploads.filter(ok),
      co: type === 'upload' ? [] : contractors.filter(ok)
    };
  }
  function typeFiltered() {
    const company = val('fCompany'), src = val('fType'), act = val('fAct'), disc = val('fDisc'), from = val('fFrom'), to = val('fTo');
    if (src === 'upload') return []; // upload requests carry no activity/discipline
    return typeRows.filter(r =>
      (company === 'all' || String(r.project_id) === company) &&
      (src !== 'contractor' || r.src === 'contractor') &&
      (act === 'all' || (r.act || NONE) === act) && (disc === 'all' || (r.disc || NONE) === disc) &&
      (!from || (r.day && r.day >= from)) && (!to || (r.day && r.day <= to)));
  }
  function fillTypeFilters() {
    const company = val('fCompany'), src = val('fType');
    const base = typeRows.filter(r => (company === 'all' || String(r.project_id) === company) && (src !== 'contractor' || r.src === 'contractor'));
    const fill = (id, allKey, keys) => {
      const sel = document.getElementById(id), keep = sel.value || 'all';
      const list = [...new Set(keys)].sort((a, b) => typeName(a).localeCompare(typeName(b)));
      sel.innerHTML = `<option value="all">${esc(T(allKey))}</option>` + list.map(k => `<option value="${esc(k)}">${esc(typeName(k))}</option>`).join('');
      sel.value = [...sel.options].some(o => o.value === keep) ? keep : 'all';
    };
    fill('fAct', 'req.allActivities', base.map(r => r.act || NONE));
    const act = val('fAct');
    fill('fDisc', 'req.allDisciplines', base.filter(r => act === 'all' || (r.act || NONE) === act).map(r => r.disc || NONE));
  }
  function renderTypes() {
    const rows = typeFiltered(), byDisc = val('fAct') !== 'all', from = val('fFrom'), to = val('fTo');
    const keyOf = r => (byDisc ? r.disc : r.act) || NONE;
    const groups = new Map();
    rows.forEach(r => {
      const k = keyOf(r);
      let g = groups.get(k);
      if (!g) { g = { k, reg: 0, sub: 0, subs: 0, resub: 0, A: 0, B: 0, C: 0, D: 0, pending: 0, days: [] }; groups.set(k, g); }
      g.reg++;
      if (r.subs > 0) {
        g.sub++; g.subs += r.subs; g.resub += r.subs - 1; g[r.g]++;
        r.days.forEach(d => { if ((!from || d >= from) && (!to || d <= to)) g.days.push(d); });
      }
    });
    const list = [...groups.values()].sort((a, b) => b.sub - a.sub || b.reg - a.reg || typeName(a.k).localeCompare(typeName(b.k)));
    const charted = list.filter(g => g.sub > 0);
    const top = charted.slice(0, TOP_N), rest = charted.slice(TOP_N);
    const sumOf = (arr, f) => arr.reduce((a, g) => a + g[f], 0);
    const entries = top.map(g => ({ label: typeName(g.k), g })).concat(rest.length ? [{ label: T('req.other'), g: Object.assign({ k: '' }, ...['sub', 'A', 'B', 'C', 'D', 'pending'].map(f => ({ [f]: sumOf(rest, f) }))) , other: true }] : []);

    const hint = document.getElementById('typeHint');
    hint.textContent = byDisc ? T('req.hintDisc', { a: typeName(val('fAct')) }) : (charted.length ? T('req.hintTypes') : '');
    document.getElementById('typeTitle').textContent = T('req.typeSectionTitle');
    document.getElementById('typeBarTitle').textContent = T(byDisc ? 'req.chartDiscBar' : 'req.chartTypeBar');
    document.getElementById('typeTableTitle').textContent = T(byDisc ? 'req.discTableTitle' : 'req.typeTableTitle');

    const empty = typeError ? false : !charted.length;
    document.getElementById('typeEmpty').style.display = empty || typeError ? 'block' : 'none';
    document.getElementById('typeEmpty').className = 'state' + (typeError ? ' error' : '');
    document.getElementById('typeEmpty').textContent = typeError ? T('req.error') : T('req.typeEmpty');
    document.getElementById('typeBody').style.display = empty || typeError ? 'none' : '';
    if (empty || typeError) { ['typeBarChart', 'typeDonutChart', 'typeStackChart', 'typeTrendChart'].forEach(id => { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }); window.__typeExport = null; return; }

    const totalReg = sumOf(list, 'reg'), totalSub = sumOf(charted, 'sub'), totalSubs = sumOf(charted, 'subs'), totalRe = sumOf(charted, 'resub');
    const kpi = (cls, v, label, small) => `<div class="kpi ${cls}"><b><bdi class="bidi-ltr">${v}</bdi></b><span>${esc(label)}</span>${small ? `<small>${esc(small)}</small>` : ''}</div>`;
    document.getElementById('typeKpis').innerHTML =
      kpi('', nf(charted.length), T(byDisc ? 'req.kDiscs' : 'req.kTypes')) +
      kpi('good', nf(totalSub), T('req.kSubmitted'), totalReg ? T('req.ofRegistered', { total: nf(totalReg), p: nf(totalSub / totalReg * 100, 1) }) : '') +
      kpi('neutral', nf(totalSubs), T('req.kSubmissions')) +
      `<div class="kpi warn"><b><bdi dir="auto">${esc(trunc(typeName(charted[0].k), 22))}</bdi></b><span>${esc(T('req.kTop'))}</span><small>${esc(T('req.kTopSmall', { n: nf(charted[0].sub) }))}</small></div>` +
      kpi('bad', totalSubs ? nf(totalRe / totalSubs * 100, 1) + '%' : '—', T('req.kResub'), T('req.kResubSmall', { n: nf(totalRe) }));

    const labels = entries.map(e => trunc(e.label, 30));
    const color = (e, i) => e.other ? OTHER_COLOR : TPALETTE[i % TPALETTE.length];
    const common = { responsive: true, maintainAspectRatio: false };
    drawChart('typeBarChart', { type: 'bar', data: { labels, datasets: [{ label: T('req.kSubmitted'), data: entries.map(e => e.g.sub), backgroundColor: entries.map(color), borderRadius: 6 }] },
      options: Object.assign({}, common, { indexAxis: 'y', scales: { x: { beginAtZero: true, ticks: { precision: 0 } }, y: { grid: { display: false } } }, plugins: { legend: { display: false } } }) });
    drawChart('typeDonutChart', { type: 'doughnut', data: { labels, datasets: [{ data: entries.map(e => e.g.sub), backgroundColor: entries.map(color), borderWidth: 2 }] },
      options: Object.assign({}, common, { cutout: '58%', plugins: { legend: { position: 'bottom' } } }) });
    drawChart('typeStackChart', { type: 'bar', data: { labels, datasets: TCODES.map(c => ({ label: c === 'pending' ? T('req.pending') : T('req.codeLabel', { c }), data: entries.map(e => e.g[c]), backgroundColor: TCODE_COLOR[c], borderRadius: 3 })) },
      options: Object.assign({}, common, { indexAxis: 'y', scales: { x: { stacked: true, beginAtZero: true, ticks: { precision: 0 } }, y: { stacked: true, grid: { display: false } } }, plugins: { legend: { position: 'bottom' } } }) });

    const trendTypes = charted.slice(0, 5), counts = new Map(), weeks = new Set();
    trendTypes.forEach(g => g.days.forEach(d => { const w = weekStart(d); if (!w) return; weeks.add(w); const key = g.k + '|' + w; counts.set(key, (counts.get(key) || 0) + 1); }));
    const wl = [...weeks].sort();
    if (!wl.length) { if (charts.typeTrendChart) { charts.typeTrendChart.destroy(); delete charts.typeTrendChart; } }
    else drawChart('typeTrendChart', { type: 'line', data: { labels: wl, datasets: trendTypes.map((g, i) => ({ label: trunc(typeName(g.k), 28), data: wl.map(w => counts.get(g.k + '|' + w) || 0), borderColor: TPALETTE[i], backgroundColor: TPALETTE[i], tension: .1, pointRadius: 2 })) },
      options: Object.assign({}, common, { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { position: 'bottom' } } }) });

    const th = (k, cls) => `<th${cls ? ` class="${cls}"` : ''}>${esc(T(k))}</th>`;
    const dot = c => `<span class="dot" style="background:${c}"></span>`;
    const numCells = g => [g.reg, g.sub, g.resub, g.A, g.B, g.C, g.D, g.pending].map(v => `<td class="num">${nf(v)}</td>`).join('');
    const tot = list.reduce((t, g) => { ['reg', 'sub', 'resub', 'A', 'B', 'C', 'D', 'pending'].forEach(f => t[f] += g[f]); return t; }, { reg: 0, sub: 0, resub: 0, A: 0, B: 0, C: 0, D: 0, pending: 0 });
    document.getElementById('typeTable').innerHTML =
      `<thead><tr>${th(byDisc ? 'req.colDisc' : 'req.colType')}${th('req.colRegistered', 'num')}${th('req.colSubmitted', 'num')}${th('req.colResub', 'num')}` +
      TCODES.map(c => `<th class="num">${dot(TCODE_COLOR[c])}${esc(c === 'pending' ? T('req.pending') : c)}</th>`).join('') + `</tr></thead><tbody>` +
      list.map(g => `<tr${byDisc ? '' : ` class="clickable" tabindex="0" data-act="${esc(g.k)}"`}><td class="name"><b>${esc(typeName(g.k))}</b></td>${numCells(g)}</tr>`).join('') +
      (list.length > 1 ? `<tr class="total"><td>${esc(T('common.total'))}</td>${numCells(tot)}</tr>` : '') + '</tbody>';
    window.__typeExport = { list, tot, byDisc };
  }

  function tally(list) { const t = { total: list.length }; GROUPS.forEach(g => t[g] = 0); list.forEach(r => t[r.g]++); return t; }
  const merge = (a, b) => { const t = { total: a.total + b.total }; GROUPS.forEach(g => t[g] = a[g] + b[g]); return t; };

  function render() {
    const { up, co } = filtered();
    const all = up.concat(co), t = tally(all);
    const company = document.getElementById('fCompany').value;
    const names = new Map(companies.map(c => [String(c.id), c.name || c.code || ('#' + c.id)]));
    const shown = companies.filter(c => company === 'all' || String(c.id) === company);

    const decided = t.approved + t.rejected;
    const reviewed = up.filter(r => r.reviewMs != null);
    const avgHours = reviewed.length ? reviewed.reduce((a, r) => a + r.reviewMs, 0) / reviewed.length / 36e5 : null;
    const kpi = (cls, v, label, small) => `<div class="kpi ${cls}"><b><bdi class="bidi-ltr">${v}</bdi></b><span>${esc(label)}</span>${small ? `<small>${esc(small)}</small>` : ''}</div>`;
    const pct = (n, d) => d ? nf(n / d * 100, 1) : '0';
    const ofTotal = n => t.total ? T('req.ofTotal', { p: pct(n, t.total), total: nf(t.total) }) : '';
    const join = (...parts) => parts.filter(Boolean).join(' · ');
    document.getElementById('reqKpis').innerHTML =
      kpi('', nf(t.total), T('req.kpiTotal')) +
      kpi('warn', nf(t.pending), T('req.kpiPending'), ofTotal(t.pending)) +
      kpi('good', nf(t.approved), T('req.kpiApproved'), join(ofTotal(t.approved), decided ? T('req.kpiRate', { n: nf(t.approved / decided * 100) }) : '')) +
      kpi('bad', nf(t.rejected), T('req.kpiRejected'), ofTotal(t.rejected)) +
      kpi('neutral', nf(t.withdrawn), T('req.kpiWithdrawn'), ofTotal(t.withdrawn)) +
      kpi('neutral', avgHours == null ? '—' : avgHours >= 48 ? T('req.days', { n: nf(avgHours / 24, 1) }) : T('req.hours', { n: nf(avgHours, 1) }), T('req.kpiReview'));

    const rowsData = shown.map(c => {
      const u = tally(up.filter(r => r.project_id === c.id)), k = tally(co.filter(r => r.project_id === c.id));
      return { c, u, k, all: merge(u, k) };
    });
    const th = (k, cls) => `<th${cls ? ` class="${cls}"` : ''}>${esc(T(k))}</th>`;
    const cells = x => `<td class="num">${nf(x.total)}</td>` + ['pending', 'approved', 'rejected', 'withdrawn'].map(g => `<td class="num">${nf(x[g])}</td>`).join('');
    const sums = rowsData.reduce((s, r) => ({ u: merge(s.u, r.u), k: merge(s.k, r.k), all: merge(s.all, r.all) }), { u: tally([]), k: tally([]), all: tally([]) });
    const sub = ['req.total', 'req.pending', 'req.approved', 'req.rejected', 'req.withdrawn'];
    document.getElementById('reqTable').innerHTML =
      `<thead><tr class="group"><th></th><th colspan="5">${esc(T('req.upload'))}</th><th colspan="5">${esc(T('req.contractor'))}</th><th colspan="5">${esc(T('req.grand'))}</th></tr>` +
      `<tr>${th('req.colCompany')}${[0, 1, 2].map(() => sub.map(k => th(k, 'num')).join('')).join('')}</tr></thead><tbody>` +
      rowsData.map(r => `<tr><td><b>${esc(r.c.name || r.c.code)}</b></td>${cells(r.u)}${cells(r.k)}${cells(r.all)}</tr>`).join('') +
      (rowsData.length > 1 ? `<tr class="total"><td>${esc(T('common.total'))}</td>${cells(sums.u)}${cells(sums.k)}${cells(sums.all)}</tr>` : '') + '</tbody>';

    drawChart('reqCompanyChart', { type: 'bar', data: { labels: rowsData.map(r => r.c.name || r.c.code), datasets: GROUPS.map(g => ({ label: T('req.' + g), data: rowsData.map(r => r.all[g]), backgroundColor: GROUP_COLOR[g] })) },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { position: 'bottom' } } } });

    const weekStart = day => { const d = new Date(day + 'T00:00:00Z'); if (isNaN(d)) return null; const back = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - back); return d.toISOString().slice(0, 10); };
    const weeks = new Set(), counts = new Map();
    all.forEach(r => { if (!r.day) return; const w = weekStart(r.day); if (!w) return; weeks.add(w); const key = r.project_id + '|' + w; counts.set(key, (counts.get(key) || 0) + 1); });
    const labels = [...weeks].sort();
    drawChart('reqTrendChart', { type: 'line', data: { labels, datasets: shown.map((c, i) => ({ label: c.name || c.code, data: labels.map(w => counts.get(c.id + '|' + w) || 0), borderColor: PALETTE[i % PALETTE.length], backgroundColor: PALETTE[i % PALETTE.length], tension: .25, pointRadius: 2 })) },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { position: 'bottom' } } } });

    const empty = !all.length;
    showState('reqState', empty ? T('req.empty') : '');
    document.getElementById('reqContent').style.display = '';
    window.__reqExportRows = { rowsData, sums, names };
    renderTypes();
  }

  function exportCsv() {
    const d = window.__reqExportRows; if (!d) return;
    const head = ['Company'];
    ['Upload', 'Contractor', 'All'].forEach(p => ['Total', 'Pending', 'Approved', 'Rejected', 'Withdrawn'].forEach(s => head.push(p + ' ' + s)));
    const line = (name, r) => [name].concat([r.u, r.k, r.all].flatMap(x => [x.total, x.pending, x.approved, x.rejected, x.withdrawn]));
    const rows = [head].concat(d.rowsData.map(r => line(r.c.name || r.c.code, r)), d.rowsData.length > 1 ? [line('Total', d.sums)] : []);
    const t = window.__typeExport;
    if (t) {
      rows.push([], [t.byDisc ? 'Discipline' : 'Activity (request type)', 'Registered', 'Submitted', 'Resubmissions', 'Code A', 'Code B', 'Code C', 'Code D', 'Pending']);
      const tl = (name, g) => [name, g.reg, g.sub, g.resub, g.A, g.B, g.C, g.D, g.pending];
      t.list.forEach(g => rows.push(tl(typeName(g.k), g)));
      rows.push(tl('Total', t.tot));
    }
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'requests-count-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function fillCompanies() {
    const sel = document.getElementById('fCompany'), keep = sel.value || 'all';
    sel.innerHTML = `<option value="all">${esc(T('req.allCompanies'))}</option>` + companies.map(c => `<option value="${c.id}">${esc(c.name || c.code)}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === keep) ? keep : 'all';
  }


  // upload_requests holds one row per uploaded file, not per request:
  //  - rows with no column_target are extra attachments added to an existing request, not requests of their own;
  //  - a request that is rejected and re-uploaded (or has several files) appears in several rows.
  // So one request = one (project, task, revision); its status is approved if any row was approved, else pending, else the latest.
  function uniqueUploadRequests(rows) {
    const rank = g => g === 'approved' ? 3 : g === 'pending' ? 2 : 1;
    const byKey = new Map();
    rows.forEach(r => {
      if (r.column_target == null) return;
      const key = r.task_key ? r.project_id + '|' + clean(r.task_key).toLowerCase() + '|' + clean(r.revision_name).toLowerCase() : 'id|' + r.id;
      const cand = { project_id: r.project_id, g: group(r.status), day: dayOf(r.requested_at), reviewMs: r.reviewed_at && r.requested_at ? Math.max(0, new Date(r.reviewed_at) - new Date(r.requested_at)) : null };
      const cur = byKey.get(key);
      if (!cur) { byKey.set(key, cand); return; }
      if (rank(cand.g) > rank(cur.g)) { cand.day = cur.day && (!cand.day || cur.day < cand.day) ? cur.day : cand.day; byKey.set(key, cand); }
      else if (cand.day && (!cur.day || cand.day < cur.day)) cur.day = cand.day;
    });
    return [...byKey.values()];
  }

  async function load() {
    const stopLoading = window.PageLoader?.start();
    showState('reqState', T('req.loading'));
    document.getElementById('reqState').classList.add('pt-loading');
    try {
      const [pr, upRows, coRows, subRows] = await Promise.all([
        client().from('projects').select('id, code, name, is_active').eq('is_active', true).order('id'),
        fetchAll('upload_requests', 'id, project_id, status, requested_at, reviewed_at, task_key, revision_name, column_target'),
        fetchAll('contractor_requests', 'id, project_id, status, requested_at, created_at, deleted_at, activity, discipline', q => q.is('deleted_at', null)),
        // The type section must not break the rest of the page if this table is unavailable.
        fetchAll('submittals', 'id, project_id, activity, discipline, submitted_on, code, submitted_on_1, code_1, submitted_on_2, code_2, submitted_on_3, code_3').then(r => (typeError = false, r), e => { console.error(e); typeError = true; return []; })
      ]);
      if (pr.error) throw pr.error;
      companies = pr.data || [];
      uploads = uniqueUploadRequests(upRows);
      contractors = coRows.map(r => ({ project_id: r.project_id, g: group(r.status), day: dayOf(r.requested_at || r.created_at), reviewMs: null }));
      typeRows = subRows.map(r => Object.assign(submittalRow(r), { src: 'submittal' })).concat(coRows.map(r => {
        const day = dayOf(r.requested_at || r.created_at);
        return { project_id: r.project_id, act: clean(r.activity), disc: clean(r.discipline), subs: 1, g: 'pending', day, days: day ? [day] : [], src: 'contractor' };
      }));
      loaded = true;
      fillCompanies();
      fillTypeFilters();
      document.getElementById('updatedMeta').textContent = new Date().toLocaleString(window.portalLocale ? portalLocale() : undefined);
      render();
    } catch (e) {
      console.error(e);
      showState('reqState', T('req.error'), true);
    } finally {
      document.getElementById('reqState').classList.remove('pt-loading');
      stopLoading?.();
    }
  }
  ['fCompany', 'fType'].forEach(id => document.getElementById(id).addEventListener('change', () => { if (!loaded) return; fillTypeFilters(); render(); }));
  document.getElementById('fAct').addEventListener('change', () => { if (!loaded) return; document.getElementById('fDisc').value = 'all'; fillTypeFilters(); render(); });
  ['fDisc', 'fFrom', 'fTo'].forEach(id => document.getElementById(id).addEventListener('change', () => loaded && render()));
  document.getElementById('fReset').addEventListener('click', () => { ['fCompany', 'fType', 'fAct', 'fDisc'].forEach(id => { document.getElementById(id).value = 'all'; }); document.getElementById('fFrom').value = ''; document.getElementById('fTo').value = ''; if (loaded) { fillTypeFilters(); render(); } });
  // Click (or Enter/Space) on a type row drills down to that type's disciplines.
  const drill = e => {
    const tr = e.target.closest && e.target.closest('tr[data-act]'); if (!tr || !loaded) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    document.getElementById('fAct').value = tr.dataset.act; document.getElementById('fDisc').value = 'all';
    fillTypeFilters(); render();
  };
  document.getElementById('typeTable').addEventListener('click', drill);
  document.getElementById('typeTable').addEventListener('keydown', drill);
  document.getElementById('reqExport').addEventListener('click', exportCsv);
  const previous = window.onLanguageChanged;
  window.onLanguageChanged = function (lang) { if (typeof previous === 'function') previous(lang); if (loaded) { fillCompanies(); fillTypeFilters(); render(); } };
  whenReady(load);
})();

// Print: fill the report header (active filters + date) and let Chart.js re-measure its canvases at paper size.
function fillPrintHeader() {
  const picked = id => { const el = document.getElementById(id); return el && el.value && el.value !== 'all' && el.selectedIndex >= 0 ? el.options[el.selectedIndex].textContent.trim() : ''; };
  const parts = ['fCompany', 'fType', 'fAct', 'fDisc'].map(picked).filter(Boolean);
  const from = document.getElementById('fFrom').value, to = document.getElementById('fTo').value;
  if (from || to) parts.push((from || '…') + ' → ' + (to || '…'));
  const filters = document.getElementById('reportFilters'), sep = document.getElementById('reportSep'), date = document.getElementById('reportDate');
  if (!filters || !sep || !date) return;
  filters.textContent = parts.join(' · ');
  sep.style.display = parts.length ? '' : 'none';
  date.textContent = new Date().toLocaleDateString(window.portalLocale ? portalLocale() : undefined);
}
function resizeCharts() { Object.values(charts).forEach(c => { try { c.resize(); } catch (e) { /* chart already destroyed */ } }); }
window.addEventListener('beforeprint', () => { fillPrintHeader(); resizeCharts(); });
window.addEventListener('afterprint', resizeCharts);
if (window.matchMedia) { const printMq = window.matchMedia('print'); const onPrintMq = () => requestAnimationFrame(resizeCharts); if (printMq.addEventListener) printMq.addEventListener('change', onPrintMq); else if (printMq.addListener) printMq.addListener(onPrintMq); }
