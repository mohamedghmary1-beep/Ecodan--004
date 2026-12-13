
(() => {
  'use strict';

  const theme = key => getComputedStyle(document.documentElement).getPropertyValue('--' + key).trim();

  const labels = {
    title: ['Performance Overall', 'نظرة عامة على الأداء'],
    subtitle: ['Project Performance Dashboard', 'لوحة أداء المشروع'],
    nav: ['Main navigation', 'التنقل الرئيسي'],
    dashboard: ['Dashboard', 'لوحة التحكم'],
    performance: ['Performance', 'الأداء'],
    analytics: ['Requests Analytics', 'تحليلات الطلبات'],
    requests: ['Requests', 'الطلبات'],
    documents: ['Documents', 'المستندات'],
    reports: ['Reports', 'التقارير'],
    logout: ['Logout', 'تسجيل الخروج'],
    period: ['Progress trend period', 'الفترة الزمنية لاتجاه التقدم'],
    six: ['Last 6 Months', 'آخر ٦ أشهر'],
    three: ['Last 3 Months', 'آخر ٣ أشهر'],
    company: ['Company', 'الشركة'],
    all: ['All Companies', 'جميع الشركات'],
    other: ['Other', 'أخرى'],
    tagline: ['Building Tomorrow', 'نبني الغد'],
    metrics: ['Project metrics', 'مؤشرات المشروع'],
    total: ['Total Project Value (SAR)', 'إجمالي قيمة المشروع (ر.س)'],
    issues: ['Open Issues', 'المشكلات المفتوحة'],
    schedule: ['Schedule Variance (Months)', 'الانحراف الزمني (بالأشهر)'],
    progress: ['Overall Progress', 'التقدم الإجمالي'],
    rate: ['Overall Planned', 'معدل الإنجاز'],
    lastPeriod: ['vs Last Period', 'مقارنة بالفترة السابقة'],
    trend: ['Project Progress Trend', 'اتجاه تقدم المشروع'],
    actual: ['Actual Progress', 'التقدم الفعلي'],
    planned: ['Planned Progress', 'التقدم المخطط'],
    weeklyProgress: ['Weekly Progress %', 'تقدم الأسبوع %'],
    statusCol: ['Status', 'الحالة'],
    ahead: ['Ahead', 'متقدم'],
    onplan: ['On plan', 'حسب الخطة'],
    behind: ['Behind', 'متأخر'],
    actualShort: ['Actual', 'الفعلي'],
    plannedShort: ['Planned', 'المخطط'],
    safeHours: ['Safe Man-Hours (No Injuries)', 'ساعات العمل الآمنة بدون إصابات'],
    weekCompare: ['Weekly Comparison', 'مقارنة الأسبوع الحالي بالسابق'],
    prevWeek: ['Previous Week', 'الأسبوع السابق'],
    currentWeek: ['Current Week', 'الأسبوع الحالي'],
    weekActualProg: ['Weekly Actual Progress', 'تقدم الأسبوع (الفعلي)'],
    weekPlannedProg: ['Weekly Planned Progress', 'تقدم الأسبوع (المخطط)'],
    weekGap: ['Actual vs Planned (this week)', 'الفعلي مقابل المخطط (هذا الأسبوع)'],
    pts: ['pts', 'نقطة'],
    prevActual: ['Previous Actual', 'الفعلي السابق'],
    prevPlanned: ['Previous Planned', 'المخطط السابق'],
    status: ['Progress by Status', 'التقدم حسب الحالة'],
    complete: ['Complete', 'الإنجاز'],
    completed: ['Completed', 'مكتمل'],
    inProgress: ['In Progress', 'قيد التنفيذ'],
    notStarted: ['Not Started', 'لم يبدأ'],
    byCompany: ['Performance by Company', 'الأداء حسب الشركة'],
    progressPct: ['Progress %', 'نسبة التقدم'],
    completionPct: ['Planned %', 'نسبة المخطط'],
    summary: ['Project Summary', 'ملخص المشروع'],
    totalWorks: ['Total Works', 'إجمالي الأعمال'],
    completedWorks: ['Completed Works', 'الأعمال المنجزة'],
    remainingWorks: ['Remaining Works', 'الأعمال المتبقية'],
    currency: ['{value} SAR', '{value} ر.س'],
    comparison: ['Companies Performance Comparison', 'مقارنة أداء الشركات'],
    projectValue: ['Project Value (SAR)', 'قيمة المشروع (ر.س)'],
    completedSar: ['Completed (SAR)', 'المنجز (ر.س)'],
    remainingSar: ['Remaining (SAR)', 'المتبقي (ر.س)'],
    variance: ['Schedule Variance', 'الانحراف الزمني'],
    months: ['{value} M', '{value} شهر'],
    insights: ['Key Insights', 'أبرز الملاحظات'],
    onTrack: ['Project progress is on track with {value} completion.', 'يسير المشروع وفق الخطة بنسبة إنجاز {value}.'],
    withinPlan: ['All companies are performing within plan.', 'تعمل جميع الشركات ضمن الخطة.'],
    positiveSchedule: ['Schedule variance is positive ({value} months).', 'الانحراف الزمني إيجابي ({value} شهر).'],
    sample: ['Sample data from the design reference', 'بيانات نموذجية من مرجع التصميم'],
    unavailable: ['Charts could not load.', 'تعذر تحميل الرسوم البيانية.']
  };
  const dictionary = index => Object.fromEntries(
    Object.entries(labels).map(([key, translations]) => ['perf.' + key, translations[index]])
  );
  const MC = {
    en: {
      'perf.ed.hint': 'This page is standalone: type the figures here. Nothing is taken from Individual Performance.',
      'perf.ed.weekVals': 'Weekly Comparison values (type the weeks yourself)', 'perf.ed.wkPrevLabel': 'Previous week date', 'perf.ed.wkLabel': 'Current week date', 'perf.ed.wkPrevActual': 'Previous week - Actual %', 'perf.ed.wkPrevPlanned': 'Previous week - Planned %', 'perf.ed.wkActual': 'Current week - Actual %', 'perf.ed.wkPlanned': 'Current week - Planned %',
      'perf.ed.weekDeltas': 'Weekly Comparison differences (pts, leave empty to calculate automatically)', 'perf.ed.metrics': 'Overall figures', 'perf.ed.changes': 'Change vs last period (optional, leave empty to hide)',
      'perf.ed.total': 'Total project value (SAR)', 'perf.ed.completed': 'Completed works (SAR)',
      'perf.ed.chTotal': 'Total value change %', 'perf.ed.chIssues': 'Open issues change %', 'perf.ed.chSchedule': 'Schedule variance change (months)',
      'perf.ed.chProgress': 'Progress change %', 'perf.ed.chRate': 'Completion rate change %',
      'perf.ed.month': 'Month / period (e.g. Dec 2026)', 'perf.ed.companyOpt': 'Company (optional)', 'perf.ed.name': 'Company name', 'perf.ed.schedule': 'Schedule variance (months)',
      'perf.ed.addRow': '+ Add row', 'perf.ed.view': 'View Dashboard', 'perf.ed.insightsHint': 'One insight per line (leave empty for automatic text)',
      'perf.ed.saving': 'Saving...', 'perf.ed.saved': 'Saved', 'perf.ed.error': 'Could not save the data.', 'perf.ed.noSave': 'You do not have permission to save the data.',
      'perf.ed.noTable': 'The group_performance table is missing. Run sql/group_performance.sql in Supabase first.',
      'perf.ed.empty': 'No figures yet. Press Edit Data to enter them.', 'perf.ed.updated': 'Last updated: {date}',
      'perf.mc.close': 'Close', 'perf.mc.save': 'Save'
    },
    ar: {
      'perf.ed.hint': 'هذه الصفحة مستقلة: أدخل الأرقام هنا. لا يتم أخذ أي شيء من الأداء الفردي.',
      'perf.ed.weekVals': 'قيم المقارنة الأسبوعية (اكتب الأسابيع بنفسك)', 'perf.ed.wkPrevLabel': 'تاريخ الأسبوع السابق', 'perf.ed.wkLabel': 'تاريخ الأسبوع الحالي', 'perf.ed.wkPrevActual': 'الأسبوع السابق - الفعلي %', 'perf.ed.wkPrevPlanned': 'الأسبوع السابق - المخطط %', 'perf.ed.wkActual': 'الأسبوع الحالي - الفعلي %', 'perf.ed.wkPlanned': 'الأسبوع الحالي - المخطط %',
      'perf.ed.weekDeltas': 'فروقات المقارنة الأسبوعية (نقاط، اتركها فارغة للحساب التلقائي)', 'perf.ed.metrics': 'الأرقام الإجمالية', 'perf.ed.changes': 'التغيّر عن الفترة السابقة (اختياري، اتركه فارغًا للإخفاء)',
      'perf.ed.total': 'إجمالي قيمة المشروع (ر.س)', 'perf.ed.completed': 'الأعمال المنجزة (ر.س)',
      'perf.ed.chTotal': 'تغيّر القيمة الإجمالية %', 'perf.ed.chIssues': 'تغيّر المشكلات المفتوحة %', 'perf.ed.chSchedule': 'تغيّر الانحراف الزمني (أشهر)',
      'perf.ed.chProgress': 'تغيّر التقدم %', 'perf.ed.chRate': 'تغيّر معدل الإنجاز %',
      'perf.ed.month': 'الشهر / الفترة (مثال: ديسمبر 2026)', 'perf.ed.companyOpt': 'الشركة (اختياري)', 'perf.ed.name': 'اسم الشركة', 'perf.ed.schedule': 'الانحراف الزمني (أشهر)',
      'perf.ed.addRow': '+ إضافة صف', 'perf.ed.view': 'عرض لوحة التحكم', 'perf.ed.insightsHint': 'ملاحظة في كل سطر (اتركه فارغًا لنص تلقائي)',
      'perf.ed.saving': 'جارٍ الحفظ...', 'perf.ed.saved': 'تم الحفظ', 'perf.ed.error': 'تعذر حفظ البيانات.', 'perf.ed.noSave': 'ليست لديك صلاحية حفظ البيانات.',
      'perf.ed.noTable': 'جدول group_performance غير موجود. شغّل ملف sql/group_performance.sql في Supabase أولًا.',
      'perf.ed.empty': 'لا توجد أرقام بعد. اضغط تعديل البيانات لإدخالها.', 'perf.ed.updated': 'آخر تحديث: {date}',
      'perf.mc.close': 'إغلاق', 'perf.mc.save': 'حفظ'
    }
  };
  window.registerDictionary({
    en: { ...dictionary(0), 'performance.print': 'Print', 'performance.edit': 'Edit Data', ...MC.en },
    ar: { ...dictionary(1), 'performance.print': 'طباعة', 'performance.edit': 'تعديل البيانات', ...MC.ar }
  });

  // The group dashboard is standalone: every figure is typed in by an admin ("Edit Data") and stored in
  // public.group_performance (see sql/group_performance.sql). Nothing is read from Individual Performance.
  const EMPTY_PROJECT = { total: 0, completed: 0, issues: 0, schedule: 0, progress: 0, rate: 0, safeHours: 0, insights: [], changes: {} };
  let project = { ...EMPTY_PROJECT };
  let companies = [];
  let trend = [];
  let statuses = [];
  let stored = null, storedAt = null, tableMissing = false;
  const buildStatuses = s => [
    { key: 'completed', value: s.completed, color: theme('green') },
    { key: 'inProgress', value: s.inProgress, color: theme('blue-400') },
    { key: 'notStarted', value: s.notStarted, color: theme('orange') }
  ];
  statuses = buildStatuses({ completed: 0, inProgress: 0, notStarted: 100 });

  const charts = {};
  const el = id => document.getElementById(id);
  const t = (key, params) => window.T('perf.' + key, params);
  const locale = () => document.documentElement.lang === 'ar' ? 'ar-SA' : 'en';
  const number = value => new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(value);
  const percent = value => new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 1 }).format(value / 100);
  const signed = value => new Intl.NumberFormat(locale(), { signDisplay: 'always', maximumFractionDigits: 1 }).format(value);
  const money = value => t('currency', { value: number(value) });
  const companyName = company => company.name === 'Other' ? t('other') : company.name;
  const icon = name => '<i class="fa-solid ' + name + '" aria-hidden="true"></i>';
  const printMode = new URLSearchParams(location.search).get('print') === '1';
  const snapshotMode = new URLSearchParams(location.search).get('snapshot') === '1';
  if (printMode || snapshotMode) document.documentElement.classList.add('print-embed');

  const hasAnyData = () => !!stored;

  function renderProject() {
    const ch = project.changes || {};
    const pctChange = v => (v >= 0 ? '+' : '') + percent(v);
    const metrics = [
      ['total', number(project.total), 'fa-helmet-safety', ch.total, pctChange],
      ['issues', number(project.issues), 'fa-check', ch.issues, pctChange],
      ['schedule', signed(project.schedule), 'fa-calendar-days', ch.schedule, signed, 'blue-change'],
      ['progress', percent(project.progress), '', ch.progress, pctChange],
      ['rate', percent(project.rate), 'fa-clipboard-check', ch.rate, pctChange, 'blue-change'],
      ['safeHours', number(project.safeHours), 'fa-user-shield', null]
    ];
    el('metrics').innerHTML = metrics.map(([key, value, symbol, change, fmt, color = '']) =>
      '<article class="metric"><span class="metric-icon" aria-hidden="true">' + icon(symbol) +
      '</span><div><strong>' + value + '</strong><span class="metric-label">' + t(key) + '</span>' +
      (change == null ? '' : '<span class="metric-change"><b class="' + color + '">' + (change >= 0 ? '▲' : '▼') + ' <bdi>' + fmt(change) +
      '</bdi></b> ' + t('lastPeriod') + '</span>') + '</div></article>'
    ).join('');

    const summary = [
      ['totalWorks', project.total, 'fa-square-poll-vertical'],
      ['completedWorks', project.completed, 'fa-circle-check'],
      ['remainingWorks', project.total - project.completed, 'fa-file-lines']
    ];
    el('summary').innerHTML = summary.map(([key, value, symbol]) =>
      '<div><dt>' + icon(symbol) + t(key) + '</dt><dd>' + money(value) + '</dd></div>'
    ).join('');
    el('progress-value').textContent = percent(project.progress);
    const insights = project.insights && project.insights.length ? project.insights : (hasAnyData() ? [
      t('onTrack', { value: percent(project.progress) }),
      project.schedule >= 0 ? t('positiveSchedule', { value: signed(project.schedule) }) : ''
    ].filter(Boolean) : []);
    el('insights').innerHTML = insights.map(insight =>
      '<li>' + icon('fa-circle-check') + '<span>' + insight + '</span></li>'
    ).join('');
  }

  const pendingCharts = new Map();
  function drawPendingChart(canvas) {
    const draw = pendingCharts.get(canvas);
    if (!draw) return;
    pendingCharts.delete(canvas);
    chartObserver?.unobserve(canvas);
    draw();
  }
  const chartObserver = 'IntersectionObserver' in window && !printMode && !snapshotMode
    ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) drawPendingChart(entry.target);
    }, { rootMargin: '120px' })
    : null;
  window.addEventListener('beforeprint', () => {
    for (const canvas of pendingCharts.keys()) drawPendingChart(canvas);
  });

  function chart(id, type, data, options, plugins = []) {
    const canvas = el(id);
    const lazy = chartObserver && !charts[id] && (id === 'companies' || id === 'progress');
    if (lazy) {
      pendingCharts.set(canvas, () => drawChart(id, type, data, options, plugins));
      chartObserver.observe(canvas);
    } else {
      drawChart(id, type, data, options, plugins);
    }
  }

  function drawChart(id, type, data, options, plugins) {
    if (!window.Chart) return;
    charts[id]?.destroy();
    const rtl = document.documentElement.dir === 'rtl';
    charts[id] = new window.Chart(el(id), {
      type, data, plugins,
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        font: { family: theme('font-ui') },
        locale: locale(),
        ...options,
        plugins: {
          legend: { display: false },
          tooltip: {
            rtl, textDirection: rtl ? 'rtl' : 'ltr',
            callbacks: {
              label: item => {
                const value = item.parsed.y ?? item.parsed;
                const label = item.dataset.label || item.label;
                return label + ' ' + percent(value);
              }
            }
          }
        }
      }
    });
  }

  function axes(step) {
    return {
      x: { grid: { color: theme('border') }, ticks: { color: theme('navy'), maxRotation: 0 } },
      y: {
        min: 0, max: 100,
        ticks: { stepSize: step, callback: value => percent(value), color: theme('navy') },
        grid: { color: theme('border') }
      }
    };
  }

  const valueLabels = {
    id: 'performanceValueLabels',
    afterDatasetsDraw(chartInstance) {
      const { ctx, data, config } = chartInstance;
      ctx.save();
      ctx.font = '700 ' + theme('fs-xs') + ' ' + theme('font-ui');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      data.datasets.forEach((dataset, index) => {
        if (dataset.borderDash) {
          if (config.type !== 'line') return;
          chartInstance.getDatasetMeta(index).data.forEach((point, pointIndex) => {
            const value = dataset.data[pointIndex];
            if (value == null) return;
            const label = percent(value), width = ctx.measureText(label).width + 14, y = point.y + 16;
            ctx.beginPath();
            ctx.roundRect(point.x - width / 2, y - 9, width, 18, 5);
            ctx.fillStyle = theme('surface');
            ctx.strokeStyle = '#38bdf8';
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = theme('navy');
            ctx.fillText(label, point.x, y);
          });
          return;
        }
        chartInstance.getDatasetMeta(index).data.forEach((point, pointIndex) => {
          const value = dataset.data[pointIndex];
          if (value == null) return;
          const label = percent(value);
          const y = point.y - 12;
          ctx.fillStyle = theme('navy');
          if (config.type === 'line') {
            const width = ctx.measureText(label).width + 14;
            ctx.beginPath();
            ctx.roundRect(point.x - width / 2, y - 9, width, 18, 5);
            const latest = pointIndex === dataset.data.findLastIndex(item => item != null);
            ctx.fillStyle = latest ? theme('blue-900') : theme('surface');
            ctx.strokeStyle = latest ? theme('blue-900') : theme('blue-200');
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = latest ? theme('surface') : theme('navy');
          }
          ctx.fillText(label, point.x, y);
        });
      });
      ctx.restore();
    }
  };

  let storedTrend = [], weeklyMode = false, weekDelta = {}, weekVals = {};

  // previous-week values: typed ones win, otherwise taken from the row before it
  const trendWithPrev = () => trend.map((point, i) => ({
    ...point,
    pPlanned: point.prevPlanned ?? (i > 0 ? trend[i - 1].planned : null),
    pActual: point.prevActual ?? (i > 0 ? trend[i - 1].actual : null),
    pLabel: point.prevPlanned == null && point.prevActual == null && i > 0 ? trend[i - 1].label : ''
  }));

  // ---- per-company current vs previous week --------------------------------
  let autoGroups = [];
  const norm = v => String(v ?? '').trim().toLowerCase();
  function typedCompanyGroups() {
    const byName = new Map();
    storedTrend.forEach(r => {
      if (!r.company) return;
      const k = norm(r.company);
      if (!byName.has(k)) byName.set(k, { name: r.company, rows: [] });
      byName.get(k).rows.push(r);
    });
    return [...byName.values()].map(({ name, rows }) => {
      const cur = rows[rows.length - 1], before = rows.length > 1 ? rows[rows.length - 2] : null;
      const typedPrev = cur.prevPlanned != null || cur.prevActual != null;
      return {
        company: name, label: cur.label, planned: cur.planned, actual: cur.actual,
        pPlanned: typedPrev ? cur.prevPlanned : (before ? before.planned : null),
        pActual: typedPrev ? cur.prevActual : (before ? before.actual : null)
      };
    });
  }
  // typed company rows win; companies without typed rows come from their weekly reports
  function companyGroups() {
    const typed = typedCompanyGroups(), have = new Set(typed.map(g => norm(g.company)));
    return typed.concat(autoGroups.filter(g => !have.has(norm(g.company))));
  }

  const manualWeek = () => {
    const w = weekVals || {};
    if (['prevActual', 'prevPlanned', 'actual', 'planned'].every(k => w[k] == null)) return null;
    return { label: w.label || '', actual: w.actual ?? null, planned: w.planned ?? null,
      pActual: w.prevActual ?? null, pPlanned: w.prevPlanned ?? null, pLabel: w.prevLabel || '' };
  };

  function renderWeekCompare() {
    if (!el('weekCompare')) return;
    const rows = trendWithPrev();
    let cur = manualWeek() || rows[rows.length - 1] || null;
    const gap = (a, b) => (a == null || b == null) ? null : Math.round((a - b) * 10) / 10;
    const fmt = v => v == null ? '—' : (v > 0 ? '+' : '') + v + ' ' + t('pts');
    const tone = v => v == null || v === 0 ? '' : ' style="color:var(' + (v > 0 ? '--green' : '--red') + ')"';
    const manualD = k => (weekDelta && weekDelta[k] != null) ? weekDelta[k] : undefined;
    const dA = manualD('actual') ?? (cur ? gap(cur.actual, cur.pActual) : null), dP = manualD('planned') ?? (cur ? gap(cur.planned, cur.pPlanned) : null);
    const dG = manualD('gap') ?? (cur ? gap(cur.actual, cur.planned) : null);
    el('week-delta').innerHTML = [['weekActualProg', dA], ['weekPlannedProg', dP], ['weekGap', dG]].map(([key, v]) =>
      '<li><span>' + t(key) + '</span><strong class="bidi-ltr"' + tone(v) + '>' + fmt(v) + '</strong></li>').join('');
    const prevName = cur && cur.pLabel ? [t('prevWeek'), cur.pLabel] : t('prevWeek');
    const curName = cur ? [t('currentWeek'), cur.label] : t('currentWeek');
    chart('weekCompare', 'bar', {
      labels: [prevName, curName],
      datasets: [
        { label: t('actual'), data: [cur ? cur.pActual : null, cur ? cur.actual : null], backgroundColor: theme('blue-600'), borderRadius: 3, maxBarThickness: 49 },
        { label: t('planned'), data: [cur ? cur.pPlanned : null, cur ? cur.planned : null], backgroundColor: theme('blue-200'), borderRadius: 3, maxBarThickness: 49 }
      ]
    }, { scales: axes(20) }, [valueLabels]);
  }

  function renderTrend() {
    const groups = companyGroups();
    const plot = el('trendPlot'), box = el('trendTable'), legend = el('trendLegend');
    if (groups.length) {
      charts.trend?.destroy(); delete charts.trend;
      plot.style.display = 'none'; legend.style.display = 'none'; box.hidden = false;
      const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const cell = v => v == null ? '—' : percent(v);
      const diff = (a, b) => (a == null || b == null) ? null : Math.round((a - b) * 10) / 10;
      const delta = v => {
        if (v == null) return '<span class="dl none">—</span>';
        const k = v > 0.05 ? 'up' : v < -0.05 ? 'down' : 'flat';
        return '<span class="dl ' + k + ' bidi-ltr">' + (k === 'up' ? '▲' : k === 'down' ? '▼' : '■') + ' ' + (v > 0 ? '+' : '') + number(v) + '%</span>';
      };
      const bar = v => v == null ? '' : '<span class="mini"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></span>';
      const status = g => {
        const d = diff(g.actual, g.planned);
        if (d == null) return '<span class="st none">—</span>';
        const k = d > 0.05 ? 'ahead' : d < -0.05 ? 'behind' : 'onplan';
        return '<span class="st ' + k + '">' + t(k) + '</span>';
      };
      const initials = n => String(n).trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
      const avg = key => { const v = groups.map(g => g[key]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
      const values = g =>
        '<td class="muted">' + cell(g.pActual) + '</td><td class="muted">' + cell(g.pPlanned) + '</td>' +
        '<td class="cur"><b>' + cell(g.actual) + '</b>' + bar(g.actual) + '</td><td class="cur"><b>' + cell(g.planned) + '</b>' + bar(g.planned) + '</td>' +
        '<td>' + delta(diff(g.actual, g.pActual)) + '</td><td>' + delta(diff(g.planned, g.pPlanned)) + '</td><td>' + status(g) + '</td>';
      const head = key => '<th scope="col">' + t(key) + '</th>';
      const rowsHtml = groups.map(g =>
        '<tr><th scope="row"><span class="co"><span class="av" aria-hidden="true">' + esc(initials(g.company)) + '</span><span><b>' + esc(g.company) + '</b>' +
        (g.label ? '<small>' + esc(g.label) + '</small>' : '') + '</span></span></th>' + values(g) + '</tr>').join('');
      const manual = manualWeek() || trendWithPrev().slice(-1)[0] || null; // row typed with an empty Company = manual overall values
      const total = manual
        ? '<tr class="total"><th scope="row"><span class="co"><span class="av all" aria-hidden="true">Σ</span><span><b>' + t('all') + '</b>' +
          (manual.label ? '<small>' + esc(manual.label) + '</small>' : '') + '</span></span></th>' +
          values({ actual: manual.actual, planned: manual.planned, pActual: manual.pActual, pPlanned: manual.pPlanned }) + '</tr>' : '';
      box.innerHTML = '<table class="trend-table" aria-label="' + t('trend') + '"><thead>' +
        '<tr><th rowspan="2" scope="col">' + t('company') + '</th>' +
        '<th colspan="2" scope="colgroup" class="g-prev">' + t('prevWeek') + '</th><th colspan="2" scope="colgroup" class="g-cur">' + t('currentWeek') + '</th>' +
        '<th colspan="2" scope="colgroup" class="g-week">' + t('weeklyProgress') + '</th><th rowspan="2" scope="col">' + t('statusCol') + '</th></tr>' +
        '<tr>' + (head('actualShort') + head('plannedShort')).repeat(3) + '</tr></thead><tbody>' + rowsHtml + total + '</tbody></table>';
      el('trend-description').textContent = groups.map(g =>
        [g.company, g.label, t('actual') + ' ' + cell(g.actual), t('planned') + ' ' + cell(g.planned)].filter(Boolean).join(', ')
      ).join('. ');
      return;
    }
    plot.style.display = ''; legend.style.display = ''; box.hidden = true;
    const periodCount = Number(el('period').value);
    const withPrev = trendWithPrev();
    const visibleMonths = withPrev.slice(-(weeklyMode ? Math.round(periodCount * 4.35) : periodCount));
    const names = visibleMonths.map(({ label }) => label);
    el('trend-description').textContent = visibleMonths.map(({ planned, actual }, index) =>
      [names[index], t('planned') + ' ' + percent(planned), actual == null ? '' : t('actual') + ' ' + percent(actual)]
        .filter(Boolean).join(', ')
    ).join('. ');
    chart('trend', 'bar', {
      labels: names,
      datasets: [
        { label: t('actual'), data: visibleMonths.map(point => point.actual), backgroundColor: theme('blue-600'), borderRadius: 3, maxBarThickness: 40 },
        { label: t('planned'), data: visibleMonths.map(point => point.planned), backgroundColor: theme('blue-200'), borderRadius: 3, maxBarThickness: 40 },
        { label: t('prevActual'), data: visibleMonths.map(point => point.pActual), backgroundColor: '#64748b', borderRadius: 3, maxBarThickness: 40 },
        { label: t('prevPlanned'), data: visibleMonths.map(point => point.pPlanned), backgroundColor: '#cbd5e1', borderRadius: 3, maxBarThickness: 40 }
      ]
    }, { scales: axes(20) }, [valueLabels]);
  }

  function renderCompanies() {
    const selected = el('company').value;
    const visibleCompanies = companies.filter(company => !selected || company.name === selected);
    el('comparison').innerHTML = visibleCompanies.map(company =>
      '<tr><th scope="row">' + companyName(company) + '</th><td>' + [
        number(company.total), number(company.completed), number(company.total - company.completed),
        percent(company.progress), percent(company.rate), t('months', { value: signed(company.schedule) })
      ].join('</td><td>') + '</td></tr>'
    ).join('');
    chart('companies', 'bar', {
      labels: visibleCompanies.map(companyName),
      datasets: [
        { label: t('progressPct'), data: visibleCompanies.map(company => company.progress), backgroundColor: theme('blue-600'), borderRadius: 3, maxBarThickness: 49 },
        { label: t('completionPct'), data: visibleCompanies.map(company => company.rate), backgroundColor: theme('blue-200'), borderRadius: 3, maxBarThickness: 49 }
      ]
    }, { scales: axes(20) }, [valueLabels]);
  }

  function renderRings() {
    chart('progress', 'doughnut', {
      labels: [t('progress'), t('notStarted')],
      datasets: [{ data: [project.progress, 100 - project.progress], backgroundColor: [theme('green'), theme('border')], borderWidth: 0 }]
    }, { cutout: '81%', events: [] });
  }

  function render() {
    const lastOpt = el('company').lastElementChild;
    if (lastOpt && lastOpt.value === 'Other') lastOpt.textContent = t('other');
    renderProject();
    renderTrend();
    renderWeekCompare();
    renderCompanies();
    renderRings();
    if (!window.Chart) document.querySelector('.data-note').textContent = t('sample') + '. ' + t('unavailable');
  }


  // ---------------------------------------------------------------- standalone data (admin typed)
  const dbClient = () => window.__guardClient || null;
  const toNum = v => (v === null || v === undefined || v === '' || isNaN(Number(v)) ? null : Number(v));
  const nz = v => toNum(v) ?? 0;
  const ROW_ID = 1, TABLE = 'group_performance';

  function applyData(d) {
    stored = d || null;
    const p = d?.project || {};
    project = {
      total: nz(p.total), completed: nz(p.completed), issues: nz(p.issues), schedule: nz(p.schedule),
      progress: nz(p.progress), rate: nz(p.rate), safeHours: nz(p.safeHours),
      insights: Array.isArray(p.insights) ? p.insights.filter(Boolean) : [],
      changes: d?.changes || {}
    };
    const s = d?.statuses;
    statuses = buildStatuses(s ? { completed: nz(s.completed), inProgress: nz(s.inProgress), notStarted: nz(s.notStarted) }
      : { completed: project.progress, inProgress: 0, notStarted: 100 - project.progress });
    storedTrend = (d?.trend || []).map(r => ({ label: String(r.label ?? ''), company: String(r.company ?? '').trim(), planned: toNum(r.planned), actual: toNum(r.actual), prevPlanned: toNum(r.prevPlanned), prevActual: toNum(r.prevActual) }));
    trend = storedTrend.filter(r => !r.company); weeklyMode = false;
    weekDelta = d?.weekDelta || {}; weekVals = d?.weekVals || {};
    companies = (d?.companies || []).filter(c => c && c.name).map(c => ({
      name: String(c.name), total: nz(c.total), completed: nz(c.completed), progress: nz(c.progress), rate: nz(c.rate), schedule: nz(c.schedule)
    }));
    const sel = el('company'), keep = sel.value;
    while (sel.options.length > 1) sel.remove(1);
    for (const c of companies) sel.add(new Option(companyName(c), c.name));
    sel.value = companies.some(c => c.name === keep) ? keep : '';
    render();
    updateNote();
  }

  function updateNote() {
    const note = document.querySelector('.data-note');
    if (!note) return;
    note.textContent = tableMissing ? t('ed.noTable') : !stored ? t('ed.empty')
      : (storedAt ? t('ed.updated', { date: new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Riyadh' }).format(new Date(storedAt)) }) : '');
  }

  // Weekly planned/actual per company live in project_performance.weekly_table (same source as the
  // consolidated page). When the typed trend has no planned values at all, the trend
  // chart is built from those weekly rows (average across companies) so both lines are drawn.
  const parseWeek = v => {
    const m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/.exec(String(v || '').trim());
    return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null;
  };
  async function useWeeklyTrendIfNeeded(client) {
    const typedOk = storedTrend.some(r => r.planned != null);
    if (typedOk) return;
    try {
      const { data, error } = await client.from('project_performance').select('weekly_table');
      if (error) { console.error(error); return; }
      const byT = new Map();
      (data || []).forEach(row => (Array.isArray(row.weekly_table) ? row.weekly_table : []).forEach(w => {
        const ts = parseWeek(w.week), p = toNum(w.plan), a = toNum(w.actual);
        if (ts == null || p == null || a == null) return;
        const e = byT.get(ts) || { label: String(w.week), plan: [], actual: [] };
        e.plan.push(p); e.actual.push(a); byT.set(ts, e);
      }));
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      const rows = [...byT.keys()].sort((x, y) => x - y).map(k => {
        const e = byT.get(k);
        return { label: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(k)).replace(/ /g, '-'),
          planned: Math.round(mean(e.plan) * 10) / 10, actual: Math.round(mean(e.actual) * 10) / 10 };
      });
      if (rows.length < 2) return;
      trend = rows; weeklyMode = true;
      renderTrend();
      renderWeekCompare();
    } catch (e) { console.error(e); }
  }

  async function loadCompanyWeeks(client) {
    try {
      const [pr, pf] = await Promise.all([
        client.from('projects').select('id, code, name, is_active').eq('is_active', true),
        client.from('project_performance').select('id, weekly_table')
      ]);
      if (pr.error || pf.error) { console.error(pr.error || pf.error); return; }
      const byId = new Map((pf.data || []).map(r => [Number(r.id), r]));
      autoGroups = (pr.data || []).map(p => {
        const table = byId.get(Number(p.id))?.weekly_table;
        const wk = (Array.isArray(table) ? table : [])
          .map(w => ({ ts: parseWeek(w.week), label: String(w.week), plan: toNum(w.plan), actual: toNum(w.actual) }))
          .filter(w => w.ts != null && w.plan != null && w.actual != null)
          .sort((a, b) => a.ts - b.ts);
        if (!wk.length) return null;
        const cur = wk[wk.length - 1], prev = wk.length > 1 ? wk[wk.length - 2] : null;
        return { company: p.name || p.code || ('#' + p.id), label: cur.label, planned: cur.plan, actual: cur.actual,
          pPlanned: prev ? prev.plan : null, pActual: prev ? prev.actual : null };
      }).filter(Boolean);
      renderTrend();
      renderWeekCompare();
    } catch (e) { console.error(e); }
  }

  async function loadData() {
    const client = dbClient();
    if (!client) return;
    try {
      const { data, error } = await client.from(TABLE).select('*').eq('id', ROW_ID).maybeSingle();
      if (error) { tableMissing = true; console.error(error); updateNote(); return; }
      storedAt = data?.updated_at || null;
      applyData(data?.data || null);
      await useWeeklyTrendIfNeeded(client);
      await loadCompanyWeeks(client);
    } catch (e) { tableMissing = true; console.error(e); updateNote(); }
    notifyPrintReady();
  }

  // ---------------------------------------------------------------- in-page edit panel (admins)
  const field = (id, key, type = 'number', step = 'any') =>
    '<div class="field"><label for="' + id + '" data-i18n="perf.' + key + '"></label><input id="' + id + '" type="' + type + '"' + (type === 'number' ? ' step="' + step + '"' : '') + '></div>';
  const rowInput = (cls, ph, type = 'number') => '<input class="' + cls + '" type="' + type + '"' + (type === 'number' ? ' step="any"' : '') + ' data-i18n-placeholder="perf.' + ph + '">';
  const TREND_ROW = () => rowInput('g-label', 'ed.month', 'text') + rowInput('g-company', 'ed.companyOpt', 'text') + rowInput('g-planned', 'planned') + rowInput('g-actual', 'actual') + rowInput('g-prev-planned', 'prevPlanned') + rowInput('g-prev-actual', 'prevActual');
  const COMPANY_ROW = () => rowInput('g-name', 'ed.name', 'text') + rowInput('g-total', 'ed.total') + rowInput('g-completed', 'ed.completed') + rowInput('g-progress', 'progressPct') + rowInput('g-rate', 'completionPct') + rowInput('g-schedule', 'ed.schedule');

  function buildPanel() {
    const panel = el('editPanel');
    if (!panel || panel.dataset.built) return;
    panel.dataset.built = '1';
    panel.innerHTML =
      '<div class="edit-panel-inner">' +
      '<p class="mc-hint" data-i18n="perf.ed.hint"></p>' +
      '<div class="edit-section-title" data-i18n="perf.ed.metrics"></div><div class="field-grid">' +
        field('g_total', 'ed.total') + field('g_completed', 'ed.completed') + field('g_issues', 'issues') +
        field('g_schedule', 'schedule') + field('g_progress', 'progress') + field('g_rate', 'rate') + field('g_safeHours', 'safeHours') + '</div>' +
      '<div class="edit-section-title" data-i18n="perf.ed.changes"></div><div class="field-grid">' +
        field('g_ch_total', 'ed.chTotal') + field('g_ch_issues', 'ed.chIssues') + field('g_ch_schedule', 'ed.chSchedule') +
        field('g_ch_progress', 'ed.chProgress') + field('g_ch_rate', 'ed.chRate') + '</div>' +
      '<div class="edit-section-title" data-i18n="perf.ed.weekVals"></div><div class="field-grid">' +
        field('g_wk_prevLabel', 'ed.wkPrevLabel', 'text') + field('g_wk_prevActual', 'ed.wkPrevActual') + field('g_wk_prevPlanned', 'ed.wkPrevPlanned') +
        field('g_wk_label', 'ed.wkLabel', 'text') + field('g_wk_actual', 'ed.wkActual') + field('g_wk_planned', 'ed.wkPlanned') + '</div>' +
      '<div class="edit-section-title" data-i18n="perf.ed.weekDeltas"></div><div class="field-grid">' +
        field('g_wd_actual', 'weekActualProg') + field('g_wd_planned', 'weekPlannedProg') + field('g_wd_gap', 'weekGap') + '</div>' +
      '<div class="edit-section-title" data-i18n="perf.trend"></div><div class="rows-editor six" id="g_trendRows"></div>' +
      '<button class="row-add" type="button" data-add="trend" data-i18n="perf.ed.addRow"></button>' +
      '<div class="edit-section-title" data-i18n="perf.byCompany"></div><div class="rows-editor six" id="g_companyRows"></div>' +
      '<button class="row-add" type="button" data-add="company" data-i18n="perf.ed.addRow"></button>' +
      '<div class="edit-section-title" data-i18n="perf.insights"></div>' +
      '<div class="field"><textarea id="g_insights" rows="4" data-i18n-placeholder="perf.ed.insightsHint"></textarea></div>' +
      '<div class="save-bar"><span class="save-status" id="g_status" role="status"></span>' +
        '<button class="btn-cancel" type="button" id="g_cancel" data-i18n="perf.mc.close"></button>' +
        '<button class="btn-save" type="button" id="g_save" data-i18n="perf.mc.save"></button></div></div>';
    panel.addEventListener('click', event => {
      const rm = event.target.closest('.row-remove'), add = event.target.closest('[data-add]');
      if (rm) rm.closest('.row-line').remove();
      if (add) addRow(add.dataset.add === 'trend' ? 'g_trendRows' : 'g_companyRows', add.dataset.add === 'trend' ? TREND_ROW : COMPANY_ROW);
    });
    el('g_cancel').addEventListener('click', () => toggleEdit(false));
    el('g_save').addEventListener('click', saveData);
    window.applyTranslations?.(panel);
  }
  function addRow(containerId, tpl, values) {
    const div = document.createElement('div');
    div.className = 'row-line';
    div.innerHTML = tpl() + '<button type="button" class="row-remove" aria-label="Remove">✕</button>';
    el(containerId).appendChild(div);
    window.applyTranslations?.(div);
    if (values) Object.entries(values).forEach(([cls, v]) => { const i = div.querySelector('.' + cls); if (i) i.value = v ?? ''; });
  }
  const setVal = (id, v) => { el(id).value = v ?? ''; };

  function fillForm() {
    const p = project, ch = project.changes || {};
    setVal('g_total', stored ? p.total : ''); setVal('g_completed', stored ? p.completed : ''); setVal('g_issues', stored ? p.issues : '');
    setVal('g_schedule', stored ? p.schedule : ''); setVal('g_progress', stored ? p.progress : ''); setVal('g_rate', stored ? p.rate : ''); setVal('g_safeHours', stored ? p.safeHours : '');
    ['total', 'issues', 'schedule', 'progress', 'rate'].forEach(k => setVal('g_ch_' + k, ch[k]));
    ['actual', 'planned', 'gap'].forEach(k => setVal('g_wd_' + k, weekDelta[k]));
    ['prevLabel', 'prevActual', 'prevPlanned', 'label', 'actual', 'planned'].forEach(k => setVal('g_wk_' + k, weekVals[k]));
    el('g_insights').value = (p.insights || []).join('\n');
    el('g_trendRows').innerHTML = ''; el('g_companyRows').innerHTML = '';
    storedTrend.forEach(r => addRow('g_trendRows', TREND_ROW, { 'g-label': r.label, 'g-company': r.company, 'g-planned': r.planned, 'g-actual': r.actual, 'g-prev-planned': r.prevPlanned, 'g-prev-actual': r.prevActual }));
    companies.forEach(c => addRow('g_companyRows', COMPANY_ROW, { 'g-name': c.name, 'g-total': c.total, 'g-completed': c.completed, 'g-progress': c.progress, 'g-rate': c.rate, 'g-schedule': c.schedule }));
    if (!storedTrend.length) addRow('g_trendRows', TREND_ROW);
    if (!companies.length) addRow('g_companyRows', COMPANY_ROW);
    el('g_status').textContent = '';
  }

  function toggleEdit(open) {
    buildPanel();
    const panel = el('editPanel'), view = el('perfView'), label = el('editToggleBtn');
    open = open ?? panel.style.display !== 'block';
    if (open) fillForm();
    panel.style.display = open ? 'block' : 'none';
    view.style.display = open ? 'none' : '';
    label.setAttribute('data-i18n', open ? 'perf.ed.view' : 'performance.edit');
    window.applyTranslations?.(label);
  }

  async function saveData() {
    const status = el('g_status'), say = (key, color) => { status.textContent = t(key); status.style.color = color || ''; };
    if (window.canEditDashboard === false) { say('ed.noSave', 'var(--red)'); return; }
    const num = id => toNum(el(id).value);
    const rows = (id, map) => [...el(id).querySelectorAll('.row-line')].map(map).filter(Boolean);
    const v = (row, cls) => row.querySelector('.' + cls).value;
    const total = num('g_total');
    const payload = {
      project: {
        total: nz(total), completed: nz(num('g_completed')), issues: nz(num('g_issues')), schedule: nz(num('g_schedule')),
        progress: nz(num('g_progress')), rate: nz(num('g_rate')), safeHours: nz(num('g_safeHours')),
        insights: el('g_insights').value.split('\n').map(s => s.trim()).filter(Boolean)
      },
      changes: Object.fromEntries(['total', 'issues', 'schedule', 'progress', 'rate'].map(k => [k, num('g_ch_' + k)]).filter(([, x]) => x != null)),
      weekVals: Object.fromEntries([['prevLabel', el('g_wk_prevLabel').value.trim()], ['label', el('g_wk_label').value.trim()], ['prevActual', num('g_wk_prevActual')], ['prevPlanned', num('g_wk_prevPlanned')], ['actual', num('g_wk_actual')], ['planned', num('g_wk_planned')]].filter(([, x]) => x != null && x !== '')),
      weekDelta: Object.fromEntries(['actual', 'planned', 'gap'].map(k => [k, num('g_wd_' + k)]).filter(([, x]) => x != null)),
      statuses: Object.fromEntries(statuses.map(x => [x.key, x.value])),
      trend: rows('g_trendRows', r => v(r, 'g-label').trim() ? { label: v(r, 'g-label').trim(), company: v(r, 'g-company').trim(), planned: toNum(v(r, 'g-planned')), actual: toNum(v(r, 'g-actual')), prevPlanned: toNum(v(r, 'g-prev-planned')), prevActual: toNum(v(r, 'g-prev-actual')) } : null),
      companies: rows('g_companyRows', r => v(r, 'g-name').trim() ? {
        name: v(r, 'g-name').trim(), total: nz(v(r, 'g-total')), completed: nz(v(r, 'g-completed')),
        progress: nz(v(r, 'g-progress')), rate: nz(v(r, 'g-rate')), schedule: nz(v(r, 'g-schedule'))
      } : null)
    };
    say('ed.saving');
    el('g_save').disabled = true;
    const now = new Date().toISOString();
    const { error } = await dbClient().from(TABLE).upsert({ id: ROW_ID, data: payload, updated_at: now });
    el('g_save').disabled = false;
    if (error) { console.error(error); say(error.code === '42P01' ? 'ed.noTable' : (error.code === '42501' ? 'ed.noSave' : 'ed.error'), 'var(--red)'); if (error.code !== '42P01' && error.code !== '42501') status.textContent += ' (' + (error.message || error.code || '') + ')'; return; }
    tableMissing = false; storedAt = now;
    applyData(payload);
    useWeeklyTrendIfNeeded(dbClient());
    say('ed.saved', 'var(--green)');
    setTimeout(() => toggleEdit(false), 600);
  }

  function notifyPrintReady() {
    if (!(printMode && window.parent !== window)) return;
    requestAnimationFrame(() => window.parent.postMessage({ type: 'print-page-ready', height: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) }, '*'));
  }

  function setupStandalone() {
    el('editToggleWrap')?.addEventListener('click', () => toggleEdit());
    const go = () => loadData();
    if (document.body.classList.contains('mdceo-page-ready')) go();
    else document.addEventListener('authguard:ready', go, { once: true });
  }

  function initialize() {
    if (!el('dashboard')) return;
    setupStandalone();
    el('period').addEventListener('change', renderTrend);
    el('company').addEventListener('change', renderCompanies);
    document.addEventListener('portal:languagechange', render);
    document.addEventListener('portal:themechange', render);
    render();

    if (printMode && window.parent !== window) {
      const sendReady = () => requestAnimationFrame(() => {
        window.parent.postMessage({
          type: 'print-page-ready',
          height: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)
        }, '*');
      });
      if (document.body.classList.contains('mdceo-page-ready')) sendReady();
      else document.addEventListener('authguard:ready', sendReady, { once: true });
    }
  }

  document.addEventListener('DOMContentLoaded', initialize, { once: true });
})();



