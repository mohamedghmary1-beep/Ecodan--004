
(() => {
  'use strict';
  if (!window.Chart) return;

  function setDefaults() {
    const theme = getComputedStyle(document.documentElement);
    const value = key => theme.getPropertyValue(key).trim();
    Chart.defaults.font.family = value('--font-ui');
    Chart.defaults.font.size = parseInt(value('--fs-xs'), 10);
    Chart.defaults.color = value('--text');
    Chart.defaults.borderColor = value('--border');
    Chart.defaults.backgroundColor = value('--blue-400');
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
    const rtl = document.documentElement.dir === 'rtl';
    Chart.defaults.plugins.legend.rtl = rtl;
    Chart.defaults.plugins.legend.textDirection = rtl ? 'rtl' : 'ltr';
    Chart.defaults.plugins.tooltip.rtl = rtl;
    Chart.defaults.plugins.tooltip.textDirection = rtl ? 'rtl' : 'ltr';
  }

  setDefaults();
  document.addEventListener('portal:languagechange', () => {
    setDefaults();
    for (const chart of Object.values(Chart.instances)) {
      for (const key of ['legend', 'tooltip']) {
        const plugin = chart.options.plugins?.[key];
        if (plugin && typeof plugin === 'object') {
          plugin.rtl = Chart.defaults.plugins[key].rtl;
          plugin.textDirection = Chart.defaults.plugins[key].textDirection;
        }
      }
      chart.update('none');
    }
  });
  document.addEventListener('portal:themechange', () => {
    setDefaults();
    for (const chart of Object.values(Chart.instances)) {
      chart.options.color = Chart.defaults.color;
      chart.options.borderColor = Chart.defaults.borderColor;
      for (const scale of Object.values(chart.options.scales || {})) {
        if (scale.ticks) scale.ticks.color = Chart.defaults.color;
        if (scale.grid) scale.grid.color = Chart.defaults.borderColor;
      }
      chart.update('none');
    }
  });
})();


function perfDrawDonutGauge(canvasId, percentValue, color) {
  const canvas = document.getElementById(canvasId);
  Chart.getChart(canvas)?.destroy();
  const percent = Math.max(0, Math.min(100, Number(percentValue) || 0));
  const theme = getComputedStyle(document.documentElement);
  const segments = 20;
  const filled = percent ? Math.max(1, Math.round(percent / 100 * segments)) : 0;
  new Chart(canvas, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: Array(segments).fill(1),
        backgroundColor: Array.from({ length: segments }, (_, index) =>
          index < filled ? color : theme.getPropertyValue('--border').trim()),
        borderColor: theme.getPropertyValue('--surface').trim(),
        borderWidth: 3
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '72%', animation: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    },
    plugins: [{
      id: 'centerText',
      afterDraw({ ctx, chartArea }) {
        ctx.save();
        ctx.font = '700 16px ' + Chart.defaults.font.family;
        ctx.fillStyle = Chart.defaults.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(percent.toFixed(2) + '%',
          (chartArea.left + chartArea.right) / 2, (chartArea.top + chartArea.bottom) / 2);
        ctx.restore();
      }
    }]
  });
}

