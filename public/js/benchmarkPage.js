// ============================================================
// benchmarkPage.js — Halaman Benchmark Performa DWH vs OLTP
// ============================================================

/**
 * Render Halaman Benchmark Utama
 */
async function renderBenchmarkPage() {
  const main = document.getElementById('main-content');
  
  // Render layout dasar benchmark (state: ready)
  main.innerHTML = `
    <div class="page-top-bar">
      <div class="page-breadcrumb">
        <h2>Sistem</h2>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-sub">Benchmark Performa</span>
      </div>
    </div>
    <div class="page-header">
      <h2>${Icons.get('benchmark')} Perbandingan Performa DWH vs OLTP</h2>
      <p class="page-subtitle">Uji kecepatan query analitik antara chinook_dwh (Data Warehouse) dan database sumber OLTP (chinook)</p>
    </div>

    <!-- Benchmark Hero Banner / Card -->
    <div class="benchmark-hero-card">
      <div class="hero-info">
        <h3>Bagaimana Pengujian Dilakukan?</h3>
        <p>Kami membandingkan <strong>16 query analitik bisnis</strong> yang identik secara logis pada kedua database:</p>
        <ul>
          <li><strong>Data Warehouse (DWH):</strong> Query dioptimalkan dengan skema bintang (star schema). JOIN langsung dari tabel fakta ke tabel dimensi.</li>
          <li><strong>OLTP (Database Sumber):</strong> Query pada skema relasional ternormalisasi penuh (3NF). JOIN berantai melewati banyak tabel transaksi.</li>
        </ul>
        <p class="hero-note">Setiap query dijalankan sebanyak 3 kali menggunakan <code>EXPLAIN ANALYZE</code> untuk mengukur waktu pemrosesan aktual (Execution Time) di PostgreSQL secara presisi, lalu diambil rata-ratanya.</p>
      </div>
      <div class="hero-action">
        <button id="btn-run-benchmark" class="benchmark-btn">
          <span class="btn-icon">${Icons.get('benchmark')}</span> Mulai Uji Performa
        </button>
      </div>
    </div>

    <!-- Section untuk loading state -->
    <div id="benchmark-running-container" style="display: none;">
      <div class="benchmark-loader-card">
        <div class="loading-spinner"></div>
        <h4>Menjalankan Benchmark...</h4>
        <p>Menghubungkan ke kedua database, mengeksekusi query analisis berturut-turut, dan mengukur waktu respon PostgreSQL...</p>
        <div class="progress-bar-container">
          <div class="progress-bar-fill"></div>
        </div>
        <div id="benchmark-status-text">Sedang menyiapkan koneksi pool database...</div>
      </div>
    </div>

    <!-- Section untuk hasil benchmark (hidden initially) -->
    <div id="benchmark-results-container" style="display: none;">
      
      <!-- KPI Summary Cards -->
      <div class="benchmark-summary-grid" id="benchmark-summary-cards">
        <!-- Will be filled by JS -->
      </div>

      <!-- Grid Visualisasi dan Tabel -->
      <div class="benchmark-layout-grid">
        <!-- Bar Chart Card -->
        <div class="chart-card full-width">
          <div class="chart-title">
            <span class="chart-icon">${Icons.get('📊')}</span> Grafik Perbandingan Waktu Eksekusi (Semakin Kecil Semakin Cepat)
          </div>
          <div class="chart-container" style="height: 520px;">
            <canvas id="benchmark-chart"></canvas>
          </div>
        </div>

        <!-- Tabel Detail -->
        <div class="data-table-container">
          <div class="data-table-header">
            <div class="data-table-title">Tabel Hasil Pengujian Kinerja</div>
            <div class="data-table-info" id="benchmark-timestamp"></div>
          </div>
          <div class="data-table-scroll">
            <table class="data-table" id="table-benchmark-results">
              <thead>
                <tr>
                  <th style="width: 5%">No</th>
                  <th style="width: 35%">Query Analitik</th>
                  <th style="width: 15%; text-align: right;">Waktu DWH (ms)</th>
                  <th style="width: 15%; text-align: right;">Waktu OLTP (ms)</th>
                  <th style="width: 18%; text-align: center;">Performa Speedup</th>
                  <th style="width: 12%; text-align: right;">Jumlah Data</th>
                </tr>
              </thead>
              <tbody id="benchmark-table-body">
                <!-- Will be filled by JS -->
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `;

  // Daftarkan event listener untuk tombol run
  const btnRun = document.getElementById('btn-run-benchmark');
  if (btnRun) {
    btnRun.addEventListener('click', () => runBenchmarkProcess());
  }
}

/**
 * Proses Eksekusi Benchmark
 */
async function runBenchmarkProcess() {
  const btnRun = document.getElementById('btn-run-benchmark');
  const runningContainer = document.getElementById('benchmark-running-container');
  const resultsContainer = document.getElementById('benchmark-results-container');
  const statusText = document.getElementById('benchmark-status-text');
  
  if (btnRun) btnRun.disabled = true;
  
  // Reset view
  if (resultsContainer) resultsContainer.style.display = 'none';
  if (runningContainer) runningContainer.style.display = 'block';
  
  // Animasi fake progress step agar user terhibur
  const steps = [
    { text: 'Mengeksekusi Query 1: Total Revenue per Tahun...', duration: 400 },
    { text: 'Mengeksekusi Query 2: Top 10 Genre by Revenue...', duration: 450 },
    { text: 'Mengeksekusi Query 3: Top 10 Pelanggan by Spending...', duration: 400 },
    { text: 'Mengeksekusi Query 4: Revenue per Negara...', duration: 350 },
    { text: 'Mengeksekusi Query 5: Performa Karyawan (Support Rep)...', duration: 500 },
    { text: 'Mengeksekusi Query 6: Top 10 Album by Revenue...', duration: 500 },
    { text: 'Mengeksekusi Query 7: Revenue per Kuartal...', duration: 400 },
    { text: 'Mengeksekusi Query 8: Top 10 Artis by Revenue...', duration: 500 },
    { text: 'Mengeksekusi Query 9: Distribusi Tipe Media...', duration: 400 },
    { text: 'Mengeksekusi Query 10: Revenue per Kota...', duration: 350 },
    { text: 'Mengeksekusi Query 11: Tren Revenue Bulanan...', duration: 450 },
    { text: 'Mengeksekusi Query 12: Transaksi per Negara Pelanggan...', duration: 400 },
    { text: 'Menghitung statistik perbandingan dan kecepatan...', duration: 300 }
  ];

  let currentStep = 0;
  function updateProgress() {
    if (currentStep < steps.length) {
      statusText.textContent = steps[currentStep].text;
      const progressPercent = ((currentStep + 1) / steps.length) * 100;
      document.querySelector('.progress-bar-fill').style.width = `${progressPercent}%`;
      setTimeout(() => {
        currentStep++;
        updateProgress();
      }, steps[currentStep].duration);
    }
  }
  updateProgress();

  try {
    // Jalankan API call ke backend
    const res = await API.runBenchmark();
    
    // Tunggu sampai fake progress selesai atau minimal 1.5 detik agar loading tidak berkedip instan
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Tampilkan hasil
    if (runningContainer) runningContainer.style.display = 'none';
    if (resultsContainer) resultsContainer.style.display = 'block';
    
    displayBenchmarkResults(res.data);
  } catch (err) {
    if (runningContainer) runningContainer.style.display = 'none';
    if (btnRun) btnRun.disabled = false;
    
    // Tampilkan error
    const main = document.getElementById('main-content');
    const errDiv = document.createElement('div');
    errDiv.className = 'empty-state';
    errDiv.style.marginTop = '20px';
    errDiv.innerHTML = `
      <div class="empty-state-icon">${Icons.get('⚠️')}</div>
      <h3>Gagal Menjalankan Benchmark</h3>
      <p>${err.message}</p>
      <button onclick="renderBenchmarkPage()" class="filter-reset-btn" style="margin-top: 15px;">Coba Lagi</button>
    `;
    main.appendChild(errDiv);
  }
}

/**
 * Tampilkan data hasil benchmark ke UI (KPI, Chart, Tabel)
 */
function displayBenchmarkResults(data) {
  const { results, summary } = data;

  // 1. Tampilkan timestamp pengujian
  const timestampEl = document.getElementById('benchmark-timestamp');
  if (timestampEl) {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    timestampEl.textContent = `Diuji pada pukul ${timeStr}`;
  }

  // 2. Render KPI Summary Cards
  const summaryCardsEl = document.getElementById('benchmark-summary-cards');
  if (summaryCardsEl) {
    summaryCardsEl.innerHTML = `
      <div class="kpi-card benchmark-summary-card-item">
        <div class="kpi-label">Rata-rata Peningkatan Kecepatan</div>
        <div class="kpi-value text-accent">${summary.avgSpeedup}x</div>
        <div class="kpi-sub">Lebih cepat menggunakan Data Warehouse</div>
      </div>
      <div class="kpi-card benchmark-summary-card-item">
        <div class="kpi-label">Jumlah Query Diuji</div>
        <div class="kpi-value">${summary.totalQueries}</div>
        <div class="kpi-sub">Query analitik bisnis dibandingkan</div>
      </div>
      <div class="kpi-card benchmark-summary-card-item">
        <div class="kpi-label">DWH Lebih Cepat</div>
        <div class="kpi-value text-success">${summary.dwhFasterCount} / ${summary.totalQueries}</div>
        <div class="kpi-sub">Query di DWH terbukti unggul</div>
      </div>
      <div class="kpi-card benchmark-summary-card-item">
        <div class="kpi-label">Total Waktu DWH</div>
        <div class="kpi-value text-accent">${summary.totalDwhTime?.toFixed(2) || '—'} ms</div>
        <div class="kpi-sub">Waktu akumulasi semua query di DWH</div>
      </div>
      <div class="kpi-card benchmark-summary-card-item">
        <div class="kpi-label">Total Waktu OLTP</div>
        <div class="kpi-value" style="color: var(--chart-3)">${summary.totalOltpTime?.toFixed(2) || '—'} ms</div>
        <div class="kpi-sub">Waktu akumulasi semua query di OLTP</div>
      </div>
    `;
  }

  // 3. Render Bar Chart Perbandingan Waktu Eksekusi
  renderBenchmarkChart(results);

  // 4. Render Tabel detail + SQL comparison
  const tableBody = document.getElementById('benchmark-table-body');
  if (tableBody) {
    tableBody.innerHTML = results.map((r, index) => {
      const isDwhFaster = r.dwhTime <= r.oltpTime;
      const speedupText = isDwhFaster 
        ? `<span class="speedup-badge speedup-faster">⚡ ${r.speedup}x Lebih Cepat</span>`
        : `<span class="speedup-badge speedup-slower">${r.speedup}x Kecepatan</span>`;

      return `
        <tr class="benchmark-row-header" onclick="toggleQueryDetail(${index})">
          <td>${index + 1}</td>
          <td>
            <div class="benchmark-query-name">${r.name}</div>
            <div class="benchmark-query-desc">${r.description}</div>
          </td>
          <td class="numeric font-bold text-accent">${r.dwhTime.toFixed(2)} ms</td>
          <td class="numeric text-muted">${r.oltpTime.toFixed(2)} ms</td>
          <td style="text-align: center;">${speedupText}</td>
          <td class="numeric">${parseInt(r.dwhRows).toLocaleString('id-ID')} baris</td>
        </tr>
        <tr id="query-detail-${index}" class="benchmark-query-detail-row" style="display: none;">
          <td colspan="6">
            <div class="query-detail-container">
              <div class="query-box">
                <div class="query-box-header">
                  <span>SQL Query - Data Warehouse (DWH)</span>
                  <button class="btn-copy" onclick="copyText(event, 'sql-dwh-${index}')">Salin SQL</button>
                </div>
                <pre><code id="sql-dwh-${index}">${escapeHtml(r.dwhQuery)}</code></pre>
              </div>
              <div class="query-box">
                <div class="query-box-header">
                  <span>SQL Query - Database Sumber (OLTP)</span>
                  <button class="btn-copy" onclick="copyText(event, 'sql-oltp-${index}')">Salin SQL</button>
                </div>
                <pre><code id="sql-oltp-${index}">${escapeHtml(r.oltpQuery)}</code></pre>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Re-enable run button
  const btnRun = document.getElementById('btn-run-benchmark');
  if (btnRun) {
    btnRun.disabled = false;
    btnRun.innerHTML = `<span class="btn-icon">${Icons.get('benchmark')}</span> Uji Ulang Performa`;
  }
}

/**
 * Render Chart Perbandingan Kecepatan menggunakan Chart.js
 */
function renderBenchmarkChart(results) {
  const queryNames = results.map(r => r.name);
  const dwhTimes = results.map(r => r.dwhTime);
  const oltpTimes = results.map(r => r.oltpTime);

  // Buat chart horizontal bar side-by-side
  const ctx = document.getElementById('benchmark-chart');
  if (!ctx) return;

  // Hapus chart lama jika ada di registry
  if (chartRegistry['benchmark-chart']) {
    chartRegistry['benchmark-chart'].destroy();
    delete chartRegistry['benchmark-chart'];
  }

  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: queryNames,
      datasets: [
        {
          label: 'Data Warehouse (DWH) - Star Schema',
          data: dwhTimes,
          backgroundColor: '#58a6ff',
          borderColor: '#58a6ff',
          borderWidth: 1,
          borderRadius: 4,
          maxBarThickness: 20
        },
        {
          label: 'Database Sumber (OLTP) - Ternormalisasi',
          data: oltpTimes,
          backgroundColor: '#d29922',
          borderColor: '#d29922',
          borderWidth: 1,
          borderRadius: 4,
          maxBarThickness: 20
        }
      ]
    },
    options: {
      indexAxis: 'y', // Membuat bar chart horizontal
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            font: { family: "'Inter', sans-serif", size: 11 },
            color: '#8b949e'
          }
        },
        tooltip: {
          backgroundColor: '#161b22',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderWidth: 1,
          titleFont: { family: "'Inter', sans-serif", size: 12, weight: '600' },
          bodyFont: { family: "'Inter', sans-serif", size: 11 },
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.parsed.x.toFixed(3)} ms`;
            }
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Waktu Eksekusi (milidetik) - Semakin Kecil Semakin Cepat',
            font: { family: "'Inter', sans-serif", size: 11, weight: '600' },
            color: '#8b949e'
          },
          grid: { color: 'rgba(255, 255, 255, 0.06)' },
          ticks: {
            font: { family: "'Inter', sans-serif", size: 10 },
            color: '#8b949e',
            callback: function(value) {
              return value + ' ms';
            }
          }
        },
        y: {
          grid: { display: false },
          ticks: {
            font: { family: "'Inter', sans-serif", size: 11, weight: '500' },
            color: '#8b949e'
          }
        }
      }
    }
  });

  chartRegistry['benchmark-chart'] = chart;
}

/**
 * Toggle detail SQL query (expand/collapse)
 */
function toggleQueryDetail(index) {
  const detailRow = document.getElementById(`query-detail-${index}`);
  if (detailRow) {
    if (detailRow.style.display === 'none') {
      detailRow.style.display = 'table-row';
      detailRow.style.animation = 'fadeIn 0.3s ease-out';
    } else {
      detailRow.style.display = 'none';
    }
  }
}

/**
 * Copy SQL query to clipboard
 */
function copyText(event, elementId) {
  event.stopPropagation(); // Mencegah toggle row
  const codeEl = document.getElementById(elementId);
  if (!codeEl) return;

  const btn = event.target;
  const originalText = btn.textContent;

  navigator.clipboard.writeText(codeEl.textContent)
    .then(() => {
      btn.textContent = 'Tersalin!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('copied');
      }, 2000);
    })
    .catch(err => {
      console.error('Gagal menyalin:', err);
      alert('Gagal menyalin teks ke clipboard');
    });
}

/**
 * Helper: Escape HTML characters
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
