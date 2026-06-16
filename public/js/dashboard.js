// ============================================================
// dashboard.js — Halaman Dashboard (Overview Data Warehouse)
// Menampilkan ringkasan sistem, statistik, dan informasi DWH
// TANPA chart analitik (chart hanya di halaman fact)
// ============================================================

/**
 * Render halaman Dashboard Overview
 */
async function renderDashboard() {
  const main = document.getElementById('main-content');
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // Tampilkan skeleton loading
  main.innerHTML = `
    <!-- Breadcrumb Top Bar -->
    <div class="page-top-bar">
      <div class="page-breadcrumb">
        <h2>Overview</h2>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-sub">Dashboard</span>
      </div>
    </div>

    <!-- Welcome Banner -->
    <div class="dashboard-welcome">
      <div class="welcome-icon-circle">${Icons.get('logo')}</div>
      <div class="welcome-text-area">
        <h2>Chinook Analytics</h2>
        <p>Sistem Business Intelligence untuk menganalisis data bisnis dan mendukung pengambilan keputusan berbasis data.</p>
      </div>
      <div class="welcome-date">${today}</div>
    </div>

    <div class="overview-stats-grid">
      ${Array(5).fill('<div class="skeleton skeleton-kpi"></div>').join('')}
    </div>
    <div class="skeleton skeleton-chart" style="height:200px;margin-bottom:24px"></div>
    <div class="dashboard-grid">
      ${Array(5).fill('<div class="skeleton skeleton-kpi" style="height:140px"></div>').join('')}
    </div>
  `;

  try {
    // Ambil data secara paralel
    const [summaryRes, dbInfoRes] = await Promise.all([
      API.getDashboardSummary(),
      API.getDbInfo(),
    ]);

    const summary = summaryRes.data;
    const dbInfo = dbInfoRes.data;

    // Hitung statistik global
    const totalRevenue = parseFloat(summary.fact_track_sales?.sum_total_revenue) || 0;
    let totalRecords = 0;
    Object.values(summary).forEach(info => {
      totalRecords += parseInt(info.total_baris) || 0;
    });

    const totalCustomers = dbInfo.tableCounts?.dim_customer || 0;
    const totalTracks = dbInfo.tableCounts?.dim_track || 0;
    const totalEmployees = dbInfo.tableCounts?.dim_employee || 0;
    const activeEmployees = dbInfo.activeEmployeesCount || 0;
    const inactiveEmployees = Math.max(0, totalEmployees - activeEmployees);


    // Format date range
    const minDate = dbInfo.dateRange?.min ? new Date(dbInfo.dateRange.min).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' }) : '—';
    const maxDate = dbInfo.dateRange?.max ? new Date(dbInfo.dateRange.max).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' }) : '—';

    // Render halaman
    main.innerHTML = `
      <!-- Breadcrumb Top Bar -->
      <div class="page-top-bar">
        <div class="page-breadcrumb">
          <h2>Overview</h2>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-sub">Dashboard</span>
        </div>
      </div>

      <!-- Welcome Banner -->
      <div class="dashboard-welcome">
        <div class="welcome-icon-circle">${Icons.get('logo')}</div>
        <div class="welcome-text-area">
          <h2>Chinook Analytics</h2>
          <p>Sistem Business Intelligence untuk menganalisis data bisnis dan mendukung pengambilan keputusan berbasis data.</p>
        </div>
        <div class="welcome-date">${today}</div>
      </div>

      <!-- ============================================ -->
      <!-- KPI Statistik Utama -->
      <!-- ============================================ -->
      <div class="overview-stats-grid">
        <div class="overview-stat-card">
          <div class="stat-icon">${Icons.get('💰')}</div>
          <div class="stat-content">
            <div class="stat-value">$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div class="stat-label">Total Revenue Bisnis</div>
            <div class="stat-sub">Akumulasi seluruh penjualan</div>
          </div>
        </div>
        <div class="overview-stat-card">
          <div class="stat-icon">${Icons.get('🗄️')}</div>
          <div class="stat-content">
            <div class="stat-value">${dbInfo.totalRows.toLocaleString('id-ID')}</div>
            <div class="stat-label">Total Record DWH</div>
            <div class="stat-sub">${dbInfo.totalTables} tabel (${dbInfo.factTableCount} fact + ${dbInfo.dimTableCount} dim)</div>
          </div>
        </div>
        <div class="overview-stat-card">
          <div class="stat-icon">${Icons.get('👥')}</div>
          <div class="stat-content">
            <div class="stat-value">${totalCustomers}</div>
            <div class="stat-label">Pelanggan Terdaftar</div>
            <div class="stat-sub">${totalTracks.toLocaleString('id-ID')} track di katalog</div>
          </div>
        </div>
        <div class="overview-stat-card">
          <div class="stat-icon">${Icons.get('👨‍💼')}</div>
          <div class="stat-content">
            <div class="stat-value">${activeEmployees}</div>
            <div class="stat-label">Karyawan Aktif</div>
            <div class="stat-sub">${activeEmployees} aktif & ${inactiveEmployees} tidak aktif (total: ${totalEmployees})</div>
          </div>
        </div>

        <div class="overview-stat-card">
          <div class="stat-icon">${Icons.get('📅')}</div>
          <div class="stat-content">
            <div class="stat-value">${minDate} — ${maxDate}</div>
            <div class="stat-label">Rentang Data Transaksi</div>
            <div class="stat-sub">${dbInfo.tableCounts?.dim_date || 0} tanggal unik tercatat</div>
          </div>
        </div>
      </div>

      <!-- ============================================ -->
      <!-- Informasi Data Warehouse -->
      <!-- ============================================ -->
      <div class="overview-section">
        <div class="section-header">
          <h3>${Icons.get('star_architecture')} Arsitektur Data Warehouse</h3>
          <p class="section-subtitle">Chinook DWH menggunakan Star Schema untuk optimasi query analitik</p>
        </div>

        <div class="dwh-info-grid">
          <!-- DB Info Card -->
          <div class="dwh-info-card">
            <div class="dwh-info-header">
              <span class="dwh-info-icon">${Icons.get('🗄️')}</span>
              <h4>Informasi Database</h4>
            </div>
            <div class="dwh-info-list">
              <div class="info-row">
                <span class="info-key">Database Engine</span>
                <span class="info-val">PostgreSQL ${dbInfo.pgVersion}</span>
              </div>
              <div class="info-row">
                <span class="info-key">Nama Database</span>
                <span class="info-val"><code>${dbInfo.dbName}</code></span>
              </div>
              <div class="info-row">
                <span class="info-key">Ukuran Database</span>
                <span class="info-val">${dbInfo.dbSize}</span>
              </div>
              <div class="info-row">
                <span class="info-key">Skema</span>
                <span class="info-val">Star Schema (Kimball)</span>
              </div>
              <div class="info-row">
                <span class="info-key">Total Tabel</span>
                <span class="info-val">${dbInfo.totalTables} tabel</span>
              </div>
            </div>
          </div>

          <!-- Fact Tables Card -->
          <div class="dwh-info-card">
            <div class="dwh-info-header">
              <span class="dwh-info-icon">${Icons.get('📦')}</span>
              <h4>Fact Tables (${dbInfo.factTableCount})</h4>
            </div>
            <div class="table-badge-list">
              ${Object.entries(dbInfo.factMeta).map(([table, meta]) => `
                <div class="table-badge fact-badge" onclick="App.navigate('${table}')">
                  <span class="badge-icon">${Icons.get(table)}</span>
                  <div class="badge-info">
                    <span class="badge-name">${meta.label}</span>
                    <span class="badge-count">${(dbInfo.tableCounts[table] || 0).toLocaleString('id-ID')} baris</span>
                  </div>
                  <span class="badge-arrow">→</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Dimension Tables Card -->
          <div class="dwh-info-card">
            <div class="dwh-info-header">
              <span class="dwh-info-icon">${Icons.get('🔗')}</span>
              <h4>Dimension Tables (${dbInfo.dimTableCount})</h4>
            </div>
            <div class="table-badge-list">
              ${buildDimBadges(dbInfo)}
            </div>
          </div>
        </div>
      </div>

      <!-- ============================================ -->
      <!-- Area Analitik Bisnis (Fact Summary Cards) -->
      <!-- ============================================ -->
      <div class="overview-section">
        <div class="section-header">
          <h3>${Icons.get('bar_chart')} Area Analitik Bisnis</h3>
          <p class="section-subtitle">Klik untuk masuk ke halaman analisis detail setiap area bisnis</p>
        </div>
        <div class="dashboard-grid">${buildFactSummaryCards(summary)}</div>
      </div>

      <!-- ============================================ -->
      <!-- Quick Insights -->
      <!-- ============================================ -->
      <div class="overview-section">
        <div class="section-header">
          <h3>${Icons.get('lightbulb')} Quick Insights</h3>
          <p class="section-subtitle">Ringkasan insight otomatis dari data warehouse</p>
        </div>
        <div class="insights-grid">
          ${buildInsights(summary, dbInfo)}
        </div>
      </div>
    `;

  } catch (err) {
    main.innerHTML = `
      <!-- Breadcrumb Top Bar -->
      <div class="page-top-bar">
        <div class="page-breadcrumb">
          <h2>Overview</h2>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-sub">Dashboard</span>
        </div>
      </div>

      <div class="dashboard-welcome">
        <div class="welcome-icon-circle">${Icons.get('logo')}</div>
        <div class="welcome-text-area">
          <h2>Chinook Analytics</h2>
          <p>Sistem Business Intelligence untuk menganalisis data bisnis dan mendukung pengambilan keputusan berbasis data.</p>
        </div>
        <div class="welcome-date">${today}</div>
      </div>
      <div class="empty-state">
        <div class="empty-state-icon">${Icons.get('⚠️')}</div>
        <h3>Gagal Memuat Data</h3>
        <p>${err.message}</p>
      </div>
    `;
  }
}

// ── Helper Functions ──────────────────────────────────────────

/**
 * Build HTML for dimension table badges
 */
function buildDimBadges(dbInfo) {
  const dimMeta = {
    dim_date: { icon: '📅', label: 'Dimensi Waktu' },
    dim_customer: { icon: '👥', label: 'Dimensi Pelanggan' },
    dim_track: { icon: '🎵', label: 'Dimensi Track' },
    dim_album: { icon: '💿', label: 'Dimensi Album' },
    dim_genre: { icon: '🎸', label: 'Dimensi Genre' },
    dim_employee: { icon: '👨‍💼', label: 'Dimensi Karyawan' },
    dim_billing_location: { icon: '📍', label: 'Dimensi Lokasi Billing' },
  };

  return Object.entries(dimMeta).map(([table, meta]) => `
    <div class="table-badge dim-badge">
      <span class="badge-icon">${Icons.get(table)}</span>
      <div class="badge-info">
        <span class="badge-name">${meta.label}</span>
        <span class="badge-count">${(dbInfo.tableCounts[table] || 0).toLocaleString('id-ID')} baris</span>
      </div>
    </div>
  `).join('');
}

/**
 * Build fact summary cards for the business analytics section
 */
function buildFactSummaryCards(data) {
  return Object.entries(data).map(([table, info]) => {
    const measures = Object.entries(info.measureLabels || {}).map(([key, label]) => {
      const val = info[`sum_${key}`];
      return `
        <div class="metric-row">
          <span class="metric-label">${label}</span>
          <span class="metric-value">${formatNumber(val)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="dashboard-summary-card" onclick="App.navigate('${table}')" data-table="${table}">
        <div class="card-icon">${Icons.get(table)}</div>
        <div class="card-title">${info.label}</div>
        <div class="card-metrics">
          <div class="metric-row">
            <span class="metric-label">Total Record</span>
            <span class="metric-value">${parseInt(info.total_baris).toLocaleString('id-ID')}</span>
          </div>
          ${measures}
        </div>
        <div class="card-footer">Lihat Analisis Detail →</div>
      </div>
    `;
  }).join('');
}

/**
 * Build auto-generated insights from data
 */
function buildInsights(summary, dbInfo) {
  const insights = [];

  // Insight 1: Total revenue
  const trackRevenue = parseFloat(summary.fact_track_sales?.sum_total_revenue || 0);
  insights.push({
    icon: '💰',
    title: 'Total Pendapatan Bisnis',
    text: `Chinook telah menghasilkan total revenue sebesar $${trackRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })} dari ${parseInt(summary.fact_track_sales?.total_baris || 0).toLocaleString('id-ID')} transaksi penjualan track.`,
    color: '#4f6ef7',
  });

  // Insight 2: Customer activity
  const totalTx = parseInt(summary.fact_customer_activity?.sum_total_transaction || 0);
  const totalCustomers = dbInfo.tableCounts?.dim_customer || 1;
  const avgTxPerCustomer = (totalTx / totalCustomers).toFixed(1);
  insights.push({
    icon: '👥',
    title: 'Aktivitas Pelanggan',
    text: `Rata-rata setiap pelanggan melakukan ${avgTxPerCustomer} transaksi. Total ${totalCustomers} pelanggan aktif tercatat di database.`,
    color: '#22c9a5',
  });

  // Insight 3: Genre diversity
  const totalGenres = dbInfo.tableCounts?.dim_genre || 0;
  insights.push({
    icon: '🎸',
    title: 'Keragaman Genre',
    text: `Toko musik ini memiliki katalog dengan ${totalGenres} genre berbeda dan ${(dbInfo.tableCounts?.dim_track || 0).toLocaleString('id-ID')} track unik dari ${(dbInfo.tableCounts?.dim_album || 0).toLocaleString('id-ID')} album.`,
    color: '#f7944f',
  });

  // Insight 4: Employee coverage
  const totalEmployees = dbInfo.tableCounts?.dim_employee || 0;
  const empRevenue = parseFloat(summary.fact_employee_performance?.sum_total_revenue || 0);
  const avgRevPerEmp = empRevenue / (totalEmployees || 1);
  insights.push({
    icon: '👨‍💼',
    title: 'Performa Tim',
    text: `${totalEmployees} karyawan support rep menangani seluruh pelanggan, dengan rata-rata revenue $${formatCompact(avgRevPerEmp)} per karyawan.`,
    color: '#a78bfa',
  });

  // Insight 5: Geographic reach
  const totalLocations = dbInfo.tableCounts?.dim_billing_location || 0;
  insights.push({
    icon: '🌍',
    title: 'Jangkauan Geografis',
    text: `Transaksi berasal dari ${totalLocations} lokasi billing unik yang tersebar di berbagai negara dan kota di seluruh dunia.`,
    color: '#e95f7b',
  });

  // Insight 6: DWH advantage
  insights.push({
    icon: '⚡',
    title: 'Keunggulan Data Warehouse',
    text: `Star schema DWH mengoptimalkan ${dbInfo.factTableCount} tabel fakta dengan ${dbInfo.dimTableCount} dimensi, memungkinkan query analitik berjalan lebih cepat dibanding OLTP.`,
    color: '#38bdf8',
    link: 'benchmark',
  });

  return insights.map(ins => `
    <div class="insight-card" ${ins.link ? `onclick="App.navigate('${ins.link}')" style="cursor:pointer"` : ''}>
      <div class="insight-icon">${Icons.get(ins.icon)}</div>
      <div class="insight-body">
        <div class="insight-title">${ins.title}</div>
        <div class="insight-text">${ins.text}</div>
        ${ins.link ? '<div class="insight-link">Lihat Benchmark →</div>' : ''}
      </div>
    </div>
  `).join('');
}

/**
 * Format angka menjadi lebih mudah dibaca
 * Contoh: 2328.60 → "$2,328.60"
 */
function formatNumber(val) {
  if (val === null || val === undefined) return '—';
  const num = parseFloat(val);
  if (isNaN(num)) return val;

  // Jika angka bulat (quantity), tampilkan tanpa desimal
  if (Number.isInteger(num)) {
    return num.toLocaleString('id-ID');
  }
  // Jika desimal (revenue), format sebagai currency
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Format angka compact
 * Contoh: 1234567 → "1.23M", 1234 → "1.23K"
 */
function formatCompact(val) {
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K';
  return num.toFixed(2);
}

/**
 * Format angka pendek untuk KPI
 * Contoh: 1234 → "1.2K"
 */
function formatShort(val) {
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  if (Number.isInteger(num)) return num.toLocaleString('id-ID');
  return num.toFixed(2);
}
