
(() => {
  'use strict';

  const theme = key => getComputedStyle(document.documentElement).getPropertyValue('--' + key).trim();

  const labels = {
    title: ['Performance Overview', 'نظرة عامة على الأداء'],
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
    rate: ['Completion Rate', 'معدل الإنجاز'],
    lastPeriod: ['vs Last Period', 'مقارنة بالفترة السابقة'],
    trend: ['Project Progress Trend', 'اتجاه تقدم المشروع'],
    actual: ['Actual Progress', 'التقدم الفعلي'],
    planned: ['Planned Progress', 'التقدم المخطط'],
    status: ['Progress by Status', 'التقدم حسب الحالة'],
    complete: ['Complete', 'الإنجاز'],
    completed: ['Completed', 'مكتمل'],
    inProgress: ['In Progress', 'قيد التنفيذ'],
    notStarted: ['Not Started', 'لم يبدأ'],
    byCompany: ['Performance by Company', 'الأداء حسب الشركة'],
    progressPct: ['Progress %', 'نسبة التقدم'],
    completionPct: ['Completion %', 'نسبة الإنجاز'],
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
    en: { 'perf.mc.btn': 'Companies', 'perf.mc.title': 'Manage Companies', 'perf.mc.name': 'Company name', 'perf.mc.code': 'Code', 'perf.mc.active': 'Active',
      'perf.mc.add': 'Add company', 'perf.mc.save': 'Save', 'perf.mc.close': 'Close', 'perf.mc.saved': 'Saved', 'perf.mc.error': 'Could not save the company.', 'perf.mc.required': 'Name and code are required.',
      'perf.mc.hint': 'Metrics come from each company\'s Individual Performance data.' },
    ar: { 'perf.mc.btn': 'الشركات', 'perf.mc.title': 'إدارة الشركات', 'perf.mc.name': 'اسم الشركة', 'perf.mc.code': 'الرمز', 'perf.mc.active': 'نشطة',
      'perf.mc.add': 'إضافة شركة', 'perf.mc.save': 'حفظ', 'perf.mc.close': 'إغلاق', 'perf.mc.saved': 'تم الحفظ', 'perf.mc.error': 'تعذر حفظ الشركة.', 'perf.mc.required': 'الاسم والرمز مطلوبان.',
      'perf.mc.hint': 'تأتي المؤشرات من بيانات الأداء الفردي لكل شركة.' }
  };
  window.registerDictionary({
    en: { ...dictionary(0), 'performance.print': 'Print', 'performance.edit': 'Edit Data', ...MC.en },
    ar: { ...dictionary(1), 'performance.print': 'طباعة', 'performance.edit': 'تعديل البيانات', ...MC.ar }
  });

  let project = { total: 11241025, completed: 3293225, issues: 0, schedule: 3.1, progress: 29.3, rate: 26.2 };
  let companies = [
    { name: 'GLUF', total: 4200000, completed: 1350000, progress: 32.1, rate: 28.5, schedule: 2.1 },
    { name: 'ITQAN', total: 3100000, completed: 1417000, progress: 45.7, rate: 40.2, schedule: 1.3 },
    { name: 'DORAR', total: 2400000, completed: 619000, progress: 25.8, rate: 22.1, schedule: 0.8 },
    { name: 'Other', total: 1541025, completed: 597225, progress: 38.6, rate: 34.7, schedule: 0.5 }
  ];
  const trend = [
    { month: 6, actual: 12, planned: 24 },
    { month: 7, actual: 18, planned: 40 },
    { month: 8, actual: 22, planned: 57 },
    { month: 9, actual: 26, planned: 71 },
    { month: 10, actual: project.progress, planned: 83 },
    { month: 11, actual: null, planned: 94 }
  ];
  let statuses = [
    { key: 'completed', value: project.progress, color: theme('green') },
    { key: 'inProgress', value: 45.2, color: theme('blue-400') },
    { key: 'notStarted', value: 25.5, color: theme('orange') }
  ];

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

  function renderProject() {
    const metrics = [
      ['total', number(project.total), 'fa-helmet-safety', '▲', '+' + percent(12.5)],
      ['issues', number(project.issues), 'fa-check', '▼', percent(-100)],
      ['schedule', signed(project.schedule), 'fa-calendar-days', '▲', signed(0.2), 'blue-change'],
      ['progress', percent(project.progress), '', '▲', '+' + percent(2.8)],
      ['rate', percent(project.rate), 'fa-clipboard-check', '▲', '+' + percent(1.7), 'blue-change']
    ];
    el('metrics').innerHTML = metrics.map(([key, value, symbol, arrow, change, color = '']) =>
      '<article class="metric"><span class="metric-icon" aria-hidden="true">' + icon(symbol) +
      '</span><div><strong>' + value + '</strong><span class="metric-label">' + t(key) +
      '</span><span class="metric-change"><b class="' + color + '">' + arrow + ' <bdi>' + change +
      '</bdi></b> ' + t('lastPeriod') + '</span></div></article>'
    ).join('');

    const summary = [
      ['totalWorks', project.total, 'fa-square-poll-vertical'],
      ['completedWorks', project.completed, 'fa-circle-check'],
      ['remainingWorks', project.total - project.completed, 'fa-file-lines']
    ];
    el('summary').innerHTML = summary.map(([key, value, symbol]) =>
      '<div><dt>' + icon(symbol) + t(key) + '</dt><dd>' + money(value) + '</dd></div>'
    ).join('');
    el('status-value').textContent = percent(project.progress);
    el('progress-value').textContent = percent(project.progress);
    el('status-legend').innerHTML = statuses.map(({ key, value, color }) =>
      '<li><i class="dot" style="color:' + color + '"></i><span>' + t(key) + '</span><strong>' +
      percent(value) + '</strong></li>'
    ).join('');
    const insights = [
      t('onTrack', { value: percent(project.progress) }),
      t('withinPlan'),
      t('positiveSchedule', { value: signed(project.schedule) })
    ];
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
        if (dataset.borderDash) return;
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

  function renderTrend() {
    const visibleMonths = trend.slice(-Number(el('period').value));
    const months = new Intl.DateTimeFormat(locale(), { month: 'short', year: 'numeric' });
    const names = visibleMonths.map(({ month }) => months.format(new Date(2026, month, 1)));
    el('trend-description').textContent = visibleMonths.map(({ planned, actual }, index) =>
      [names[index], t('planned') + ' ' + percent(planned), actual == null ? '' : t('actual') + ' ' + percent(actual)]
        .filter(Boolean).join(', ')
    ).join('. ');
    chart('trend', 'line', {
      labels: names,
      datasets: [
        {
          label: t('actual'), data: visibleMonths.map(point => point.actual),
          borderColor: theme('blue-600'), pointBackgroundColor: theme('blue-600'), pointRadius: 6, borderWidth: 3,
          fill: true,
          backgroundColor: ({ chart: { ctx, chartArea } }) => {
            if (!chartArea) return theme('blue-tint');
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, theme('blue-200'));
            gradient.addColorStop(1, theme('blue-50'));
            return gradient;
          }
        },
        {
          label: t('planned'), data: visibleMonths.map(point => point.planned),
          borderColor: theme('blue-200'), pointBackgroundColor: theme('blue-200'), pointRadius: 5,
          borderWidth: 2, borderDash: [9, 5]
        }
      ]
    }, { scales: axes(20), layout: { padding: { top: 8, right: 12, left: 4 } } }, [valueLabels]);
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
    chart('status', 'doughnut', {
      labels: statuses.map(({ key }) => t(key)),
      datasets: [{
        data: statuses.map(({ value }) => value),
        backgroundColor: statuses.map(({ color }) => color),
        borderColor: theme('surface'), borderWidth: 1
      }]
    }, { cutout: '65%' });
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
    renderCompanies();
    renderRings();
    if (!window.Chart) document.querySelector('.data-note').textContent = t('sample') + '. ' + t('unavailable');
  }


  // ---------------------------------------------------------------- real companies
  const dbClient = () => window.__guardClient || null;
  const projectsTable = () => (window.queryAllCompanies ? window.queryAllCompanies('projects') : dbClient()?.from('projects'));
  const toNum = v => (v === null || v === undefined || v === '' || isNaN(Number(v)) ? null : Number(v));
  let projectRows = [];

  function companyFromRow(p, perf) {
    const weekly = Array.isArray(perf?.weekly_table) ? perf.weekly_table.filter(r => toNum(r.plan) != null && toNum(r.actual) != null) : [];
    const last = weekly[weekly.length - 1];
    const total = toNum(perf?.contract_value_no_vat) || 0;
    const actual = last ? Number(last.actual) : 0, plan = last ? Number(last.plan) : 0;
    const base = Date.parse(perf?.finish_date_after_eot || perf?.contract_finish_phase1 || ''), exp = Date.parse(perf?.expected_finish_date || '');
    return {
      name: p.name || p.code || ('#' + p.id), total, completed: total * actual / 100, progress: actual,
      rate: plan ? Math.min(100, actual / plan * 100) : 0,
      schedule: isNaN(base) || isNaN(exp) ? 0 : Math.round((exp - base) / 864e5 / 30 * 10) / 10
    };
  }

  async function loadRealCompanies() {
    const table = projectsTable();
    const client = dbClient();
    if (!table || !client) return;
    try {
      const [pr, pf] = await Promise.all([table.select('id, code, name, is_active').order('id'), client.from('project_performance').select('*')]);
      if (pr.error || pf.error) return;
      projectRows = pr.data || [];
      const perfById = new Map((pf.data || []).map(r => [Number(r.id), r]));
      const real = projectRows.filter(p => p.is_active).map(p => companyFromRow(p, perfById.get(Number(p.id))));
      if (!real.length) return;
      companies = real;
      const total = real.reduce((a, c) => a + c.total, 0), done = real.reduce((a, c) => a + c.completed, 0);
      const progress = total ? done / total * 100 : 0;
      project = { total, completed: done, issues: 0, schedule: real.reduce((a, c) => a + c.schedule, 0) / real.length, progress, rate: real.reduce((a, c) => a + c.rate, 0) / real.length };
      statuses = [
        { key: 'completed', value: progress, color: theme('green') },
        { key: 'notStarted', value: 100 - progress, color: theme('orange') }
      ];
      const sel = el('company');
      while (sel.options.length > 1) sel.remove(1);
      for (const c of companies) sel.add(new Option(companyName(c), c.name));
      render();
    } catch (e) { /* keep the sample data */ }
  }

  // ---------------------------------------------------------------- manage companies (admins)
  function openManager() {
    let dlg = el('manageCompanies');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'manageCompanies';
      dlg.className = 'mc-dialog';
      document.body.appendChild(dlg);
    }
    const rows = projectRows.map(p => ({ ...p })).concat([{ id: null, code: '', name: '', is_active: true }]);
    dlg.innerHTML = '<form method="dialog" class="mc-form"><h2>' + t('mc.title') + '</h2><p class="mc-hint">' + t('mc.hint') + '</p>' +
      '<div class="mc-head"><span>' + t('mc.name') + '</span><span>' + t('mc.code') + '</span><span>' + t('mc.active') + '</span><span></span></div>' +
      '<div class="mc-list"></div><p class="mc-msg" role="status"></p><div class="mc-foot"><button type="submit" class="perf-btn">' + t('mc.close') + '</button></div></form>';
    const list = dlg.querySelector('.mc-list'), msg = dlg.querySelector('.mc-msg');
    const say = (text, bad) => { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
    rows.forEach(row => {
      const line = document.createElement('div');
      line.className = 'mc-row';
      line.innerHTML = '<input class="mc-name" dir="auto" aria-label="' + t('mc.name') + '"><input class="mc-code" dir="auto" aria-label="' + t('mc.code') + '">' +
        '<label class="mc-active"><input type="checkbox" aria-label="' + t('mc.active') + '"></label><button type="button" class="perf-btn primary mc-save"></button>';
      const [name, code] = line.querySelectorAll('input[type=text],input:not([type])');
      const active = line.querySelector('input[type=checkbox]'), save = line.querySelector('.mc-save');
      name.value = row.name || ''; code.value = row.code || ''; active.checked = !!row.is_active;
      save.textContent = row.id == null ? t('mc.add') : t('mc.save');
      save.addEventListener('click', async () => {
        const payload = { name: name.value.trim(), code: code.value.trim(), is_active: active.checked };
        if (!payload.name || !payload.code) { say(t('mc.required'), true); return; }
        save.disabled = true;
        const table = projectsTable();
        const res = row.id == null ? await table.insert(payload) : await projectsTable().update(payload).eq('id', row.id);
        save.disabled = false;
        if (res.error) { say(t('mc.error'), true); return; }
        say(t('mc.saved'));
        setTimeout(() => location.reload(), 500);
      });
      list.appendChild(line);
    });
    dlg.showModal();
  }

  function setupManager() {
    const btn = el('manageCompaniesBtn');
    if (btn) btn.addEventListener('click', openManager);
    const go = () => loadRealCompanies();
    if (document.body.classList.contains('mdceo-page-ready')) go();
    else document.addEventListener('authguard:ready', go, { once: true });
  }

  function initialize() {
    if (!el('dashboard')) return;
    setupManager();
    for (const company of companies) el('company').add(new Option(companyName(company), company.name));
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



