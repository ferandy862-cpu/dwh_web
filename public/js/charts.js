// ============================================================
// charts.js — Chart.js Helper Functions
// Abstraksi pembuatan dan update grafik agar konsisten
// ============================================================

const CHART_COLORS = ['#58a6ff', '#3fb950', '#d29922', '#f85149', '#bc8cff', '#39d2c0', '#fb923c', '#79c0ff'];
const CHART_COLORS_ALPHA = CHART_COLORS.map(c => c + '20');

// Register datalabels plugin globally (tetapi default OFF, hanya aktif saat dipanggil)
if (typeof ChartDataLabels !== 'undefined') {
  Chart.register(ChartDataLabels);
}

// Registry untuk menyimpan instance Chart.js aktif
const chartRegistry = {};

/**
 * Mendapatkan warna tema saat ini dari CSS variables
 */
function getThemeColors() {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  return {
    textPrimary: style.getPropertyValue('--text-primary').trim() || '#e6edf3',
    textSecondary: style.getPropertyValue('--text-secondary').trim() || '#8b949e',
    textMuted: style.getPropertyValue('--text-muted').trim() || '#484f58',
    bgCard: style.getPropertyValue('--bg-card').trim() || '#161b22',
    bgInset: style.getPropertyValue('--bg-inset').trim() || '#0d1117',
    border: style.getPropertyValue('--border').trim() || 'rgba(255,255,255,0.06)',
    gridColor: style.getPropertyValue('--chart-grid-color').trim() || 'rgba(255, 255, 255, 0.06)',
    tooltipBg: style.getPropertyValue('--chart-tooltip-bg').trim() || '#161b22',
    tooltipBorder: style.getPropertyValue('--chart-tooltip-border').trim() || 'rgba(255, 255, 255, 0.08)',
    pointBg: style.getPropertyValue('--chart-point-bg').trim() || '#161b22',
  };
}

/**
 * Format angka singkat (K/M) untuk datalabel
 */
function formatShortNumber(value) {
  if (value === null || value === undefined) return '';
  const num = parseFloat(value);
  if (isNaN(num)) return value;

  // Jika integer (bilangan bulat), tampilkan format ribuan tanpa desimal
  if (Number.isInteger(num)) {
    return num.toLocaleString('id-ID');
  }

  // Jika desimal, sesuaikan jumlah digit di belakang koma dengan data asli (maksimal 4 digit)
  const str = String(value);
  const decimalPart = str.split('.')[1] || '';
  const decimalCount = Math.min(decimalPart.length, 4);

  return num.toLocaleString('id-ID', {
    minimumFractionDigits: decimalCount,
    maximumFractionDigits: decimalCount
  });
}


/**
 * Destroy chart lama jika ada, lalu buat chart baru
 */
function createChart(canvasId, type, labels, datasets, options = {}) {
  if (chartRegistry[canvasId]) {
    chartRegistry[canvasId].destroy();
    delete chartRegistry[canvasId];
  }

  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const theme = getThemeColors();

  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { top: 20, right: 25, bottom: 5, left: 5 },
    },
    plugins: {
      legend: {
        labels: {
          font: { family: "'Inter', sans-serif", size: 11 },
          color: theme.textSecondary,
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 10,
        },
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.textPrimary,
        bodyColor: theme.textSecondary,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: "'Inter', sans-serif", weight: '600', size: 12 },
        bodyFont: { family: "'Inter', sans-serif", size: 11 },
        displayColors: true,
        boxPadding: 4,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            const value = context.raw;
            if (value !== undefined && value !== null) {
              label += formatShortNumber(value);
            }
            return label;
          }
        }
      },

      datalabels: {
        display: false,
      },
    },
  };

  // Scales: set default scales, options.scales akan di-merge di bawahnya
  if (type !== 'pie' && type !== 'doughnut') {
    defaultOptions.scales = {
      x: {
        grid: { color: theme.gridColor },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 10 },
          color: theme.textSecondary,
        },
      },
      y: {
        grid: { color: theme.gridColor },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 10 },
          color: theme.textSecondary,
        },
        beginAtZero: true,
      },
    };
  }

  const finalOptions = deepMerge(defaultOptions, options);

  const processedDatasets = datasets.map(ds => ({
    ...ds,
    clip: false // Mencegah label terpotong di tepi chart
  }));

  const chart = new Chart(ctx, {
    type,
    data: { labels, datasets: processedDatasets },
    options: finalOptions,
  });

  chartRegistry[canvasId] = chart;
  return chart;
}

/**
 * Buat Bar Chart (vertikal)
 */
function createBarChart(canvasId, labels, data, label = 'Nilai', colorIndex = 0) {
  const theme = getThemeColors();
  return createChart(canvasId, 'bar', labels, [{
    label,
    data,
    backgroundColor: CHART_COLORS[colorIndex % CHART_COLORS.length] + '90',
    borderColor: CHART_COLORS[colorIndex % CHART_COLORS.length],
    borderWidth: 1.5,
    borderRadius: 6,
    maxBarThickness: 50,
  }], {
    scales: {
      y: {
        grace: '10%', // Menambahkan ruang 10% di bagian atas agar label tidak terpotong
      }
    },
    plugins: {
      legend: { display: false }, // Sembunyikan legenda
      datalabels: {
        display: true,
        anchor: 'end',
        align: 'top',
        color: theme.textSecondary,
        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
        formatter: (value) => formatShortNumber(value),
        offset: 2,
      },
    },
  });
}

/**
 * Buat Horizontal Bar Chart — untuk ranking Top 5
 */
function createHorizontalBarChart(canvasId, labels, data, label = 'Nilai', colorIndex = 0) {
  const theme = getThemeColors();
  
  const bgColors = data.map((_, i) => CHART_COLORS[i % CHART_COLORS.length] + 'CC');
  const borderColors = data.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]);

  const truncatedLabels = labels.map(l => {
    const str = String(l);
    return str.length > 25 ? str.substring(0, 22) + '...' : str;
  });

  return createChart(canvasId, 'bar', truncatedLabels, [{
    label,
    data,
    backgroundColor: bgColors,
    borderColor: borderColors,
    borderWidth: 1.5,
    borderRadius: 6,
    barThickness: 22,
  }], {
    indexAxis: 'y',
    layout: {
      padding: { top: 5, right: 50, bottom: 5, left: 5 },
    },
    scales: {
      x: {
        grid: { color: theme.gridColor },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 10 },
          color: theme.textSecondary,
          callback: function(value) {
            if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
            if (value >= 1000) return (value / 1000).toFixed(1) + 'K';
            return value;
          }
        },
        beginAtZero: true,
        grace: '10%', // Menambahkan ruang 10% di bagian kanan agar label tidak terpotong
      },
      y: {
        grid: { display: false },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 11, weight: '600' },
          color: theme.textPrimary,
          crossAlign: 'far',
          padding: 4,
        }
      }
    },
    plugins: {
      legend: { display: false },
      datalabels: {
        display: true,
        anchor: 'end',
        align: 'end',
        color: theme.textPrimary,
        font: { family: "'Inter', sans-serif", size: 10, weight: '700' },
        formatter: (value) => formatShortNumber(value),
        offset: 4,
        clamp: true,
      },
    }
  });
}

/**
 * Buat Line Chart
 */
function createLineChart(canvasId, labels, data, label = 'Nilai', colorIndex = 0) {
  const color = CHART_COLORS[colorIndex % CHART_COLORS.length];
  const theme = getThemeColors();
  return createChart(canvasId, 'line', labels, [{
    label,
    data,
    borderColor: color,
    backgroundColor: color + '15',
    borderWidth: 2.5,
    pointRadius: 3,
    pointHoverRadius: 6,
    pointBackgroundColor: theme.pointBg,
    pointBorderColor: color,
    pointBorderWidth: 2,
    tension: 0.35,
    fill: true,
  }], {
    plugins: {
      legend: { display: false }, // Sembunyikan legenda
      datalabels: { display: false },
    },
  });
}

/**
 * Buat Doughnut / Pie Chart
 * Label hanya di legend, TIDAK di dalam chart
 */
function createDoughnutChart(canvasId, labels, data, isPie = false) {
  const theme = getThemeColors();
  const colors = labels.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]);

  return createChart(canvasId, isPie ? 'pie' : 'doughnut', labels, [{
    data,
    backgroundColor: colors.map(c => c + 'CC'),
    borderColor: theme.bgCard,
    borderWidth: 2,
    hoverOffset: 6,
  }], {
    cutout: isPie ? 0 : '55%',
    layout: {
      padding: { top: 10, right: 10, bottom: 10, left: 10 },
    },
    plugins: {
      datalabels: {
        display: (ctx) => {
          // Hanya tampilkan jika nilai persentasenya > 5% agar tidak menumpuk
          const value = ctx.dataset.data[ctx.dataIndex];
          const total = ctx.dataset.data.reduce((acc, val) => acc + val, 0);
          if (total === 0) return false;
          return (value / total) > 0.05;
        },
        color: '#ffffff',
        font: { family: "'Inter', sans-serif", size: 10, weight: '700' },
        formatter: (value, ctx) => {
          const dataset = ctx.chart.data.datasets[0];
          const total = dataset.data.reduce((acc, val) => acc + val, 0);
          if (total === 0) return '';
          const percentage = ((value / total) * 100).toFixed(1) + '%';
          return percentage; // Hanya persentase tanpa nama
        },
        textShadowColor: 'rgba(0, 0, 0, 0.6)',
        textShadowBlur: 4,
      },
    },
  });
}

// ============================================================
// UNIVERSAL CHART RENDERER — digunakan oleh popup modal
// Bisa membuat tipe chart apapun dari data yang sama
// ============================================================

/**
 * Render chart dengan tipe apapun di canvas tertentu
 * Digunakan oleh popup modal dan main grid
 * @param {string} canvasId - ID canvas
 * @param {string} chartType - Tipe: 'line', 'bar', 'horizontalBar', 'doughnut', 'pie'
 * @param {string[]} labels - Label data
 * @param {number[]} values - Nilai data
 * @param {string} metricLabel - Label untuk dataset
 * @param {number} colorIndex - Index warna
 */
function renderChartByType(canvasId, chartType, labels, values, metricLabel, colorIndex) {
  switch (chartType) {
    case 'line':
      createLineChart(canvasId, labels, values, metricLabel, colorIndex);
      break;
    case 'bar':
      createBarChart(canvasId, labels, values, metricLabel, colorIndex);
      break;
    case 'horizontalBar':
      createHorizontalBarChart(canvasId, labels, values, metricLabel, colorIndex);
      break;
    case 'doughnut':
      createDoughnutChart(canvasId, labels, values);
      break;
    case 'pie':
      createDoughnutChart(canvasId, labels, values, true);
      break;
    default:
      createBarChart(canvasId, labels, values, metricLabel, colorIndex);
  }
}

/**
 * Deep merge dua object (untuk merge chart options)
 */
function deepMerge(target, source) {
  const output = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      // Skip merging functions (e.g. datalabels.display can be a function)
      if (typeof source[key] === 'function') {
        output[key] = source[key];
      } else {
        output[key] = deepMerge(output[key] || {}, source[key]);
      }
    } else {
      output[key] = source[key];
    }
  }
  return output;
}

/**
 * Destroy semua chart yang terdaftar
 */
function destroyAllCharts() {
  for (const id in chartRegistry) {
    if (chartRegistry[id]) {
      chartRegistry[id].destroy();
      delete chartRegistry[id];
    }
  }
}

// ============================================================
// LOGIC POPUP MODAL GRAFIK
// ============================================================

let activeModalFactTable = null;
let activeModalChartIndex = null;
let activeModalChartLabels = [];
let activeModalChartValues = [];
let activeModalChartMetricLabel = '';
let activeModalChartColorIndex = 0;
let activeModalChartInstance = null;

/**
 * Mendapatkan jenis tipe chart sederhana dari instance Chart.js
 */
function getChartTypeFromInstance(chart) {
  if (chart.config.type === 'line') return 'line';
  if (chart.config.type === 'doughnut') return 'doughnut';
  if (chart.config.type === 'pie') return 'pie';
  if (chart.config.type === 'bar') {
    if (chart.options.indexAxis === 'y') return 'horizontalBar';
    return 'bar';
  }
  return 'bar';
}

/**
 * Membuka modal detail chart
 */
function openChartModal(factTable, chartIndex) {
  console.log('openChartModal called with:', factTable, chartIndex);
  const mainCanvasId = `fact-chart-${chartIndex}`;
  const mainChart = chartRegistry[mainCanvasId];
  console.log('mainCanvasId:', mainCanvasId, 'mainChart:', mainChart, 'all chartRegistry keys:', Object.keys(chartRegistry));
  if (!mainChart) {
    console.warn('mainChart not found in registry!');
    return;
  }

  activeModalFactTable = factTable;
  activeModalChartIndex = chartIndex;
  
  // Ambil data dari chart utama
  activeModalChartLabels = mainChart.data.labels;
  activeModalChartValues = mainChart.data.datasets[0].data;
  activeModalChartMetricLabel = mainChart.data.datasets[0].label || '';
  activeModalChartColorIndex = chartIndex;

  // Set judul modal
  const config = FACT_CHART_CONFIG[factTable];
  const chartConfig = config.charts[chartIndex];
  const titleEl = document.getElementById('modal-chart-title');
  if (titleEl) {
    titleEl.innerHTML = `<span class="chart-icon" style="margin-right: 8px; display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; width: 28px; height: 28px;">${Icons.get(chartConfig.icon)}</span> ${chartConfig.label}`;
  }

  // Tampilkan modal
  const modal = document.getElementById('chart-modal');
  if (modal) {
    modal.classList.add('show');
  }

  // Ambil tipe chart saat ini
  const currentType = getChartTypeFromInstance(mainChart);

  // Render chart di modal
  renderModalChart(currentType);
}

/**
 * Render chart di dalam modal
 */
function renderModalChart(chartType) {
  // Update tombol tipe aktif
  const buttons = document.querySelectorAll('.btn-chart-type');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-type') === chartType) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Hancurkan chart modal lama jika ada
  if (activeModalChartInstance) {
    activeModalChartInstance.destroy();
    activeModalChartInstance = null;
  }

  const canvas = document.getElementById('modal-chart-canvas');
  if (!canvas) return;

  // Render tipe chart yang dipilih ke canvas modal
  renderChartByType('modal-chart-canvas', chartType, activeModalChartLabels, activeModalChartValues, activeModalChartMetricLabel, activeModalChartColorIndex);
  activeModalChartInstance = chartRegistry['modal-chart-canvas'];
}

/**
 * Mengubah tipe chart melalui tombol di modal
 */
function changeModalChartType(newType) {
  if (!activeModalFactTable || activeModalChartIndex === null) return;

  // Render chart baru di modal
  renderModalChart(newType);

  // Simpan preferensi tipe chart ke localStorage
  localStorage.setItem(`chart_type_pref_${activeModalFactTable}_${activeModalChartIndex}`, newType);

  // Update chart utama di dashboard
  const mainCanvasId = `fact-chart-${activeModalChartIndex}`;
  renderChartByType(
    mainCanvasId, 
    newType, 
    activeModalChartLabels, 
    activeModalChartValues, 
    activeModalChartMetricLabel, 
    activeModalChartColorIndex
  );
}

/**
 * Menutup modal
 */
function closeChartModal() {
  const modal = document.getElementById('chart-modal');
  if (modal) {
    modal.classList.remove('show');
  }

  if (activeModalChartInstance) {
    activeModalChartInstance.destroy();
    activeModalChartInstance = null;
    delete chartRegistry['modal-chart-canvas'];
  }

  activeModalFactTable = null;
  activeModalChartIndex = null;
}
