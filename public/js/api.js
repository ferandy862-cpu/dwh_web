// ============================================================
// api.js — API Client (fetch wrapper)
// Semua komunikasi ke backend melewati modul ini
// ============================================================

const Icons = {
  svgs: {
    dashboard: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
    film: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M17 3v18"/><path d="M3 7.5h4"/><path d="M3 12h4"/><path d="M3 16.5h4"/><path d="M17 7.5h4"/><path d="M17 12h4"/><path d="M17 16.5h4"/></svg>`,
    music: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    disc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    users: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    idCard: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M14 13h4M14 17h4M5 18a4 4 0 0 1 8 0"/></svg>`,
    shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    lightning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    calendar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    pin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    database: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>`,
    table: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`,
    link: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13l3-3 3 2.5 4-5.5h3"/><path d="M6 18h11"/></svg>`,
    trophy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"/><path d="M12 2a6 6 0 0 0-6 6v3.5c0 1.63 1.25 2.97 2.83 3.14L12 15l3.17-.36C16.75 14.47 18 13.13 18 11.5V8a6 6 0 0 0-6-6z"/></svg>`,
    mic: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
    globe: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    card: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
    flame: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    diamond: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/></svg>`,
    dollar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    moon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    sun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    search: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    bar_chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    lightbulb: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 5.64l-1.42 1.42"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>`,
    clipboard_chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 13h2v3H9zM13 10h2v6h-2z"/></svg>`,
    genre_radial: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 12a3 3 0 0 1 3-3l3-3"/><circle cx="18" cy="6" r="1.5" fill="currentColor"/></svg>`,
    logo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.8" fill="none"/><line x1="7" y1="12" x2="7" y2="12" stroke="currentColor" stroke-width="1.8"/><line x1="9.5" y1="9" x2="9.5" y2="15" stroke="currentColor" stroke-width="1.8"/><line x1="12" y1="6.5" x2="12" y2="17.5" stroke="currentColor" stroke-width="1.8"/><line x1="14.5" y1="9" x2="14.5" y2="15" stroke="currentColor" stroke-width="1.8"/><line x1="17" y1="12" x2="17" y2="12" stroke="currentColor" stroke-width="1.8"/></svg>`,
    star_architecture: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" stroke-dasharray="2,2" opacity="0.3"/><circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="18" cy="8.5" r="2" fill="currentColor"/><circle cx="18" cy="15.5" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/><circle cx="6" cy="15.5" r="2" fill="currentColor"/><circle cx="6" cy="8.5" r="2" fill="currentColor"/><line x1="12" y1="9" x2="12" y2="7"/><line x1="14.1" y1="10.8" x2="16.2" y2="9.7"/><line x1="14.1" y1="13.2" x2="16.2" y2="14.3"/><line x1="12" y1="15" x2="12" y2="17"/><line x1="9.9" y1="13.2" x2="7.8" y2="14.3"/><line x1="9.9" y1="10.8" x2="7.8" y2="9.7"/><line x1="12" y1="5" x2="18" y2="8.5"/><line x1="18" y1="8.5" x2="18" y2="15.5"/><line x1="18" y1="15.5" x2="12" y2="19"/><line x1="12" y1="19" x2="6" y2="15.5"/><line x1="6" y1="15.5" x2="6" y2="8.5"/><line x1="6" y1="8.5" x2="12" y2="5"/></svg>`,
  },
  colors: {
    blue: { bg: 'var(--blue-dim)', text: 'var(--blue)' },
    purple: { bg: 'var(--purple-dim)', text: 'var(--purple)' },
    yellow: { bg: 'var(--orange-dim)', text: 'var(--orange)' },
    green: { bg: 'var(--green-dim)', text: 'var(--green)' },
    red: { bg: 'var(--red-dim)', text: 'var(--red)' },
    cyan: { bg: 'var(--cyan-dim)', text: 'var(--cyan)' },
    dark: { bg: 'var(--border)', text: 'var(--text-primary)' },
  },
  map: {
    '📊': { icon: 'dashboard', color: 'blue' },
    '🎵': { icon: 'music', color: 'purple' },
    '💿': { icon: 'disc', color: 'yellow' },
    '👥': { icon: 'users', color: 'green' },
    '👨‍💼': { icon: 'idCard', color: 'red' },
    '🎸': { icon: 'genre_radial', color: 'cyan' },
    '⚡': { icon: 'lightning', color: 'yellow' },
    '📅': { icon: 'calendar', color: 'blue' },
    '📆': { icon: 'calendar', color: 'blue' },
    '📍': { icon: 'pin', color: 'red' },
    '🗄️': { icon: 'database', color: 'dark' },
    '📦': { icon: 'table', color: 'dark' },
    '🔗': { icon: 'link', color: 'dark' },
    '🏆': { icon: 'trophy', color: 'yellow' },
    '🎤': { icon: 'mic', color: 'purple' },
    '🎙️': { icon: 'mic', color: 'purple' },
    '🌍': { icon: 'globe', color: 'green' },
    '🗺️': { icon: 'globe', color: 'green' },
    '🌐': { icon: 'globe', color: 'green' },
    '🏙️': { icon: 'pin', color: 'red' },
    '💳': { icon: 'card', color: 'blue' },
    '🔥': { icon: 'flame', color: 'yellow' },
    '💾': { icon: 'table', color: 'blue' },
    '💎': { icon: 'diamond', color: 'yellow' },
    '💰': { icon: 'chart', color: 'blue' },
    '🎯': { icon: 'star', color: 'blue' },
    '⚠️': { icon: 'warning', color: 'yellow' },
    '🌙': { icon: 'moon', color: 'purple' },
    '☀️': { icon: 'sun', color: 'yellow' },
    '🔍': { icon: 'search', color: 'blue' },
    '📈': { icon: 'chart', color: 'blue' },
    '🎞️': { icon: 'film', color: 'blue' },
    '👑': { icon: 'trophy', color: 'yellow' },
    '🛍️': { icon: 'card', color: 'blue' },
    '📼': { icon: 'film', color: 'blue' },
    
    'dashboard': { icon: 'dashboard', color: 'blue' },
    'fact_track_sales': { icon: 'music', color: 'purple' },
    'fact_album_performance': { icon: 'disc', color: 'yellow' },
    'fact_customer_activity': { icon: 'users', color: 'green' },
    'fact_employee_performance': { icon: 'idCard', color: 'red' },
    'fact_genre_performance': { icon: 'genre_radial', color: 'cyan' },
    'benchmark': { icon: 'lightning', color: 'yellow' },
    'dim_date': { icon: 'calendar', color: 'blue' },
    'dim_customer': { icon: 'users', color: 'green' },
    'dim_track': { icon: 'music', color: 'purple' },
    'dim_album': { icon: 'disc', color: 'yellow' },
    'dim_genre': { icon: 'genre_radial', color: 'cyan' },
    'dim_employee': { icon: 'idCard', color: 'red' },
    'dim_billing_location': { icon: 'pin', color: 'red' },
    
    'bar_chart': { icon: 'bar_chart', color: 'red' },
    'lightbulb': { icon: 'lightbulb', color: 'yellow' },
    'clipboard_chart': { icon: 'clipboard_chart', color: 'blue' },
    'logo': { icon: 'logo', color: 'purple' },
    'star_architecture': { icon: 'star_architecture', color: 'blue' },
    '🏗️': { icon: 'star_architecture', color: 'blue' },
  },
  get(emojiOrKey, className = 'custom-icon-container') {
    let mapping = this.map[emojiOrKey];
    let iconKey = emojiOrKey;
    let colorKey = 'blue';

    if (mapping) {
      iconKey = mapping.icon;
      colorKey = mapping.color;
    } else if (this.svgs[emojiOrKey]) {
      iconKey = emojiOrKey;
      colorKey = 'blue';
    } else {
      return `<span class="emoji-fallback">${emojiOrKey}</span>`;
    }

    const svg = this.svgs[iconKey] || '';
    const color = this.colors[colorKey] || this.colors.blue;

    return `
      <div class="${className}" style="background: ${color.bg}; color: ${color.text};" data-icon-key="${iconKey}">
        ${svg}
      </div>
    `;
  }
};

const API = {
  /**
   * Fetch JSON dari URL dengan error handling
   * @param {string} url - URL endpoint
   * @returns {Promise<object>} - Response JSON
   */
  async get(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();
      if (!json.sukses) throw new Error(json.error || 'Request gagal');
      return json;
    } catch (err) {
      console.error(`[API] Error fetching ${url}:`, err);
      throw err;
    }
  },

  /**
   * Ambil metadata schema (tabel fakta, relasi FK)
   */
  async getSchema() {
    return this.get('/api/schema');
  },

  /**
   * Ambil ringkasan dashboard (semua fakta sekaligus)
   */
  async getDashboardSummary() {
    return this.get('/api/dashboard/summary');
  },

  /**
   * Ambil informasi database DWH (versi, ukuran, tabel, dll.)
   */
  async getDbInfo() {
    return this.get('/api/dashboard/dbinfo');
  },

  /**
   * Ambil KPI summary untuk satu tabel fakta
   * @param {string} factTable - Nama tabel fakta
   * @param {object} filters - Object filter {key: value}
   */
  async getFactSummary(factTable, filters = {}) {
    const qs = this.buildQueryString(filters);
    return this.get(`/api/${factTable}/summary${qs}`);
  },

  /**
   * Ambil KPI bisnis spesifik untuk satu tabel fakta
   * @param {string} factTable - Nama tabel fakta
   * @param {object} filters - Object filter {key: value}
   */
  async getFactKPI(factTable, filters = {}) {
    const qs = this.buildQueryString(filters);
    return this.get(`/api/${factTable}/kpi${qs}`);
  },

  /**
   * Ambil data grafik yang di-group berdasarkan dimensi
   * @param {string} factTable - Nama tabel fakta
   * @param {string} dimension - Nama kolom dimensi
   * @param {object} filters - Object filter
   * @param {number} limit - Batas jumlah data
   */
  async getChartData(factTable, dimension, filters = {}, limit = 20) {
    const qs = this.buildQueryString({ ...filters, limit });
    return this.get(`/api/${factTable}/chart/${dimension}${qs}`);
  },

  /**
   * Ambil baris data mentah untuk tabel
   * @param {string} factTable - Nama tabel fakta
   * @param {object} filters - Object filter
   * @param {number} limit - Batas jumlah baris
   */
  async getFactRows(factTable, filters = {}, limit = 20) {
    const qs = this.buildQueryString({ ...filters, limit });
    return this.get(`/api/${factTable}/rows${qs}`);
  },

  /**
   * Ambil nilai unik dari tabel dimensi (untuk dropdown)
   * @param {string} dimTable - Nama tabel dimensi
   */
  async getDimensionValues(dimTable) {
    return this.get(`/api/dimension/${dimTable}`);
  },

  /**
   * Ambil opsi filter yang sudah ter-cascade (filtered DISTINCT values)
   * @param {string} factTable - Nama tabel fakta
   * @param {object} filters - Object filter aktif saat ini
   */
  async getFilterOptions(factTable, filters = {}) {
    const qs = this.buildQueryString(filters);
    return this.get(`/api/${factTable}/filter-options${qs}`);
  },

  /**
   * Jalankan benchmark perbandingan DWH vs OLTP
   */
  async runBenchmark() {
    return this.get('/api/benchmark/run');
  },

  /**
   * Konversi object filter ke query string
   * Hanya menyertakan filter yang punya nilai (bukan kosong)
   */
  buildQueryString(params) {
    const filtered = Object.entries(params).filter(([_, v]) => v !== '' && v !== undefined && v !== null);
    if (filtered.length === 0) return '';
    return '?' + filtered.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  }
};
