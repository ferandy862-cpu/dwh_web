// ============================================================
// app.js — Main Application Controller & Router
// Mengatur state navigasi, memuat schema, dan inisialisasi menu
// ============================================================

const App = {
  // Schema data warehouse
  schema: null,
  
  // Halaman aktif saat ini
  currentPath: 'dashboard',

  /**
   * Inisialisasi aplikasi
   */
  async init() {
    this.initTheme();
    this.displaySidebarDate();
    this.showLoading(true);

    try {
      // 1. Ambil schema dari API
      const res = await API.getSchema();
      this.schema = res.data;

      // 2. Render menu navigasi sidebar secara dinamis
      this.renderSidebarMenu();

      // 3. Tangani rute awal (berdasarkan URL hash atau default ke dashboard)
      this.handleInitialRoute();

      // 4. Daftarkan event listener untuk perubahan URL hash (routing SPA sederhana)
      window.addEventListener('hashchange', () => this.handleRouteChange());

      console.log('✅ Aplikasi berhasil diinisialisasi');
    } catch (err) {
      this.showError('Gagal memuat konfigurasi aplikasi. Pastikan koneksi server & database aktif.', err);
    } finally {
      this.showLoading(false);
    }
  },

  /**
   * Render menu navigasi sidebar secara dinamis berdasarkan data schema dari backend
   */
  renderSidebarMenu() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    // Group: OVERVIEW
    let menuHTML = `
      <div class="nav-group-label">Overview</div>
      <a class="nav-item active" id="menu-dashboard" href="#dashboard">
        <span class="nav-item-icon">${Icons.get('📊')}</span>
        <span class="nav-item-label">Dashboard</span>
      </a>
    `;

    // Group: ANALITIK — menu dinamis berdasarkan fakta di schema
    if (this.schema && this.schema.facts) {
      menuHTML += `<div class="nav-group-label">Analitik</div>`;
      
      Object.entries(this.schema.facts).forEach(([factTable, meta]) => {
        menuHTML += `
          <a class="nav-item" id="menu-${factTable}" href="#${factTable}">
            <span class="nav-item-icon">${Icons.get(factTable)}</span>
            <span class="nav-item-label">${meta.label}</span>
          </a>
        `;
      });
    }

    // Group: SISTEM — Benchmark
    menuHTML += `
      <div class="nav-group-label">Sistem</div>
      <a class="nav-item" id="menu-benchmark" href="#benchmark">
        <span class="nav-item-icon">${Icons.get('benchmark')}</span>
        <span class="nav-item-label">Benchmark</span>
      </a>
    `;

    nav.innerHTML = menuHTML;
  },

  /**
   * Tangani routing saat pertama kali dibuka
   */
  handleInitialRoute() {
    const hash = window.location.hash.replace('#', '');
    if (hash && (hash === 'dashboard' || hash === 'benchmark' || (this.schema && this.schema.facts[hash]))) {
      this.navigate(hash);
    } else {
      this.navigate('dashboard');
    }
  },

  /**
   * Tangani perubahan route ketika hash berubah
   */
  handleRouteChange() {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      this.navigate(hash);
    }
  },

  /**
   * Navigasi ke halaman tertentu
   * @param {string} target - Nama halaman ('dashboard' atau nama tabel fakta)
   */
  async navigate(target) {
    this.currentPath = target;
    
    // Perbarui status aktif di sidebar menu
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => item.classList.remove('active'));

    const activeMenu = document.getElementById(`menu-${target}`);
    if (activeMenu) {
      activeMenu.classList.add('active');
    }

    // Ubah URL hash tanpa memicu reload
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }

    // Bersihkan chart aktif sebelum pindah halaman (mencegah leak)
    destroyAllCharts();

    // Tampilkan loading screen
    this.showLoading(true);

    try {
      if (target === 'dashboard') {
        // Tampilkan halaman dashboard
        await renderDashboard();
      } else if (target === 'benchmark') {
        // Tampilkan halaman benchmark
        await renderBenchmarkPage();
      } else if (this.schema && this.schema.facts[target]) {
        // Tampilkan halaman fakta yang dipilih
        await renderFactPage(target, this.schema);
      } else {
        // Fallback jika halaman tidak valid
        this.navigate('dashboard');
      }
    } catch (err) {
      this.showError(`Gagal menampilkan halaman "${target}"`, err);
    } finally {
      this.showLoading(false);
    }
  },

  /**
   * Tampilkan / sembunyikan loading overlay
   */
  showLoading(isLoading) {
    const spinner = document.getElementById('loading-screen');
    if (spinner) {
      spinner.style.display = isLoading ? 'flex' : 'none';
    }
  },

  /**
   * Tampilkan pesan error di konten utama
   */
  showError(message, err) {
    const main = document.getElementById('main-content');
    if (!main) return;
    
    main.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <h3>Ada Masalah</h3>
        <p>${message}</p>
        ${err ? `<small style="display:block;margin-top:12px;color:var(--text-muted)">Info Error: ${err.message}</small>` : ''}
      </div>
    `;
  },

  /**
   * Tampilkan tanggal hari ini di sidebar footer
   */
  displaySidebarDate() {
    const el = document.getElementById('sidebar-date');
    if (el) {
      el.textContent = new Date().toLocaleDateString('id-ID', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    }
  },

  /**
   * Inisialisasi tema dari local storage atau default (dark)
   */
  initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
    
    // Tunggu DOM selesai untuk event listener theme toggle
    setTimeout(() => {
      this.setupThemeToggle();
    }, 0);
  },

  /**
   * Mengatur listener tombol theme toggle
   */
  setupThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      this.updateThemeToggleUI(toggleBtn);
      toggleBtn.addEventListener('click', () => {
        const isLight = document.documentElement.classList.toggle('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        this.updateThemeToggleUI(toggleBtn);
        this.handleThemeChange();
      });
    }
  },

  /**
   * Perbarui label/ikon tombol theme toggle
   */
  updateThemeToggleUI(btn) {
    const isLight = document.documentElement.classList.contains('light-theme');
    btn.innerHTML = isLight 
      ? '<span class="theme-icon">🌙</span> <span class="theme-text">Dark Mode</span>' 
      : '<span class="theme-icon">☀️</span> <span class="theme-text">Light Mode</span>';
  },

  /**
   * Tangani perubahan warna saat ganti tema (refresh grafik)
   */
  handleThemeChange() {
    if (this.currentPath === 'dashboard') {
      renderDashboard();
    } else if (this.currentPath === 'benchmark') {
      renderBenchmarkPage();
    } else if (this.schema && this.schema.facts[this.currentPath]) {
      const meta = this.schema.facts[this.currentPath];
      const config = FACT_CHART_CONFIG[this.currentPath];
      refreshFactPageData(this.currentPath, meta, config);
    }
  }
};

// Mulai aplikasi saat dokumen selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
