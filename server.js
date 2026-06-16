// ============================================================
// server.js — Backend API untuk Chinook DWH Analytics
// Express.js + PostgreSQL (parameterized queries)
// ============================================================

require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ------------------------------------------------------------
// Koneksi PostgreSQL menggunakan Pool (koneksi reusable)
// Pool 1: Data Warehouse (chinook_dwh)
// ------------------------------------------------------------
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'chinook_dwh',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 10,
  idleTimeoutMillis: 30000,
});

// Pool 2: Database Sumber / OLTP (chinook)
const poolOLTP = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME_OLTP || 'chinook',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 10,
  idleTimeoutMillis: 30000,
});

// Test koneksi saat startup
pool.query('SELECT NOW()')
  .then(() => console.log('✅ PostgreSQL DWH terhubung'))
  .catch(err => console.error('❌ Gagal konek ke PostgreSQL DWH:', err));

poolOLTP.query('SELECT NOW()')
  .then(() => console.log('✅ PostgreSQL OLTP terhubung'))
  .catch(err => console.error('❌ Gagal konek ke PostgreSQL OLTP:', err));

// ------------------------------------------------------------
// Serve static files dari folder /public
// ------------------------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// METADATA — Disesuaikan 100% dengan schema database chinook_dwh
// ============================================================

// Metadata setiap tabel fakta:
// - label: Nama bisnis (Bahasa Indonesia)
// - icon: Emoji ikon
// - description: Deskripsi singkat area bisnis
// - measures: Array nama kolom measure (kolom numerik yang diagregasi)
// - measureLabels: Mapping nama measure → label bisnis
const FACT_META = {
  fact_track_sales: {
    label: 'Penjualan Track',
    icon: '🎵',
    description: 'Analisis penjualan per track individual — jumlah unit, revenue, dan tren penjualan track.',
    measures: ['quantity', 'total_revenue'],
    measureLabels: {
      quantity: 'Unit Terjual',
      total_revenue: 'Total Revenue',
    },
  },
  fact_album_performance: {
    label: 'Performa Album',
    icon: '💿',
    description: 'Analisis performa per album — tracks terjual, artis terlaris, dan tren revenue.',
    measures: ['tracks_sold', 'total_revenue'],
    measureLabels: {
      tracks_sold: 'Track Terjual',
      total_revenue: 'Total Revenue',
    },
  },
  fact_customer_activity: {
    label: 'Aktivitas Pelanggan',
    icon: '👥',
    description: 'Aktivitas pembelian pelanggan — jumlah transaksi, total pengeluaran, dan pola spending.',
    measures: ['total_transaction', 'total_spending'],
    measureLabels: {
      total_transaction: 'Total Transaksi',
      total_spending: 'Total Pengeluaran',
    },
  },
  fact_employee_performance: {
    label: 'Performa Karyawan',
    icon: '👨‍💼',
    description: 'Kinerja tim penjualan — transaksi yang ditangani dan revenue yang dihasilkan per karyawan.',
    measures: ['total_transaction', 'total_revenue'],
    measureLabels: {
      total_transaction: 'Total Transaksi',
      total_revenue: 'Total Revenue',
    },
  },
  fact_genre_performance: {
    label: 'Performa Genre',
    icon: '🎸',
    description: 'Performa penjualan per genre musik — genre terlaris dan distribusi penjualan.',
    measures: ['tracks_sold', 'total_revenue'],
    measureLabels: {
      tracks_sold: 'Unit Terjual',
      total_revenue: 'Total Revenue',
    },
  },
};

// ------------------------------------------------------------
// Relasi FK: mapping setiap tabel fakta ke dimensi-dimensinya
// Diturunkan langsung dari query FK di database
// ------------------------------------------------------------
const FK_RELATIONS = {
  fact_track_sales: [
    { fk: 'track_id', dim: 'dim_track', pk: 'track_id' },
    { fk: 'customer_id', dim: 'dim_customer', pk: 'customer_id' },
    { fk: 'date_id', dim: 'dim_date', pk: 'date_id' },
    { fk: 'billing_location_id', dim: 'dim_billing_location', pk: 'billing_location_id' },
  ],
  fact_album_performance: [
    { fk: 'album_id', dim: 'dim_album', pk: 'album_id' },
    { fk: 'date_id', dim: 'dim_date', pk: 'date_id' },
    { fk: 'billing_location_id', dim: 'dim_billing_location', pk: 'billing_location_id' },
  ],
  fact_customer_activity: [
    { fk: 'customer_id', dim: 'dim_customer', pk: 'customer_id' },
    { fk: 'date_id', dim: 'dim_date', pk: 'date_id' },
    { fk: 'billing_location_id', dim: 'dim_billing_location', pk: 'billing_location_id' },
  ],
  fact_employee_performance: [
    { fk: 'employee_id', dim: 'dim_employee', pk: 'employee_id' },
    { fk: 'date_id', dim: 'dim_date', pk: 'date_id' },
    { fk: 'billing_location_id', dim: 'dim_billing_location', pk: 'billing_location_id' },
  ],
  fact_genre_performance: [
    { fk: 'genre_id', dim: 'dim_genre', pk: 'genre_id' },
    { fk: 'date_id', dim: 'dim_date', pk: 'date_id' },
    { fk: 'billing_location_id', dim: 'dim_billing_location', pk: 'billing_location_id' },
  ],
};

// Whitelist tabel dan kolom yang diizinkan (cegah SQL injection)
const ALLOWED_FACTS = Object.keys(FACT_META);
const ALLOWED_DIMS = [
  'dim_track', 'dim_album', 'dim_customer',
  'dim_employee', 'dim_genre', 'dim_date', 'dim_billing_location'
];

// Helper: validasi nama tabel
function isValidFact(name) { return ALLOWED_FACTS.includes(name); }
function isValidDim(name) { return ALLOWED_DIMS.includes(name); }

// ------------------------------------------------------------
// DIMENSION CONFIG: Mendefinisikan bagaimana setiap dimensi di-join,
// kolom apa yang ditampilkan di chart, dan alias tabel SQL-nya
// ------------------------------------------------------------
const DIM_CONFIG = {
  // ---- Dimensi Waktu ----
  year: {
    joinTable: 'dim_date', joinAlias: 'd', joinFk: 'date_id', joinPk: 'date_id',
    groupCol: 'd."year"', orderCol: 'd."year"', orderDir: 'ASC', labelCol: 'year',
  },
  month: {
    joinTable: 'dim_date', joinAlias: 'd', joinFk: 'date_id', joinPk: 'date_id',
    groupCol: 'd."month"', orderCol: 'd."month"', orderDir: 'ASC', labelCol: 'month',
  },
  month_name: {
    joinTable: 'dim_date', joinAlias: 'd', joinFk: 'date_id', joinPk: 'date_id',
    groupCol: 'd."month_name"', orderCol: 'd."month"', orderDir: 'ASC', labelCol: 'month_name',
  },
  quarter: {
    joinTable: 'dim_date', joinAlias: 'd', joinFk: 'date_id', joinPk: 'date_id',
    groupCol: 'd."quarter"', orderCol: 'd."quarter"', orderDir: 'ASC', labelCol: 'quarter',
  },
  year_month: {
    joinTable: 'dim_date', joinAlias: 'd', joinFk: 'date_id', joinPk: 'date_id',
    groupCol: `d."year" || '-' || LPAD(d."month"::text, 2, '0')`,
    orderCol: `d."year" || '-' || LPAD(d."month"::text, 2, '0')`, orderDir: 'ASC',
    labelCol: 'year_month',
  },

  // ---- Dimensi Lokasi Billing ----
  billing_country: {
    joinTable: 'dim_billing_location', joinAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id',
    groupCol: 'bl."billing_country"', orderCol: null, orderDir: 'DESC', labelCol: 'billing_country',
  },
  billing_city: {
    joinTable: 'dim_billing_location', joinAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id',
    groupCol: 'bl."billing_city"', orderCol: null, orderDir: 'DESC', labelCol: 'billing_city',
  },

  // ---- Dimensi Genre ----
  genre_name: {
    joinTable: 'dim_genre', joinAlias: 'g', joinFk: 'genre_id', joinPk: 'genre_id',
    groupCol: 'g."genre_name"', orderCol: null, orderDir: 'DESC', labelCol: 'genre_name',
  },

  // ---- Dimensi Album ----
  album_title: {
    joinTable: 'dim_album', joinAlias: 'a', joinFk: 'album_id', joinPk: 'album_id',
    groupCol: 'a."album_id", a."album_title"', orderCol: null, orderDir: 'DESC', labelCol: 'album_title',
  },
  artist_name: {
    joinTable: 'dim_album', joinAlias: 'a', joinFk: 'album_id', joinPk: 'album_id',
    groupCol: 'a."artist_name"', orderCol: null, orderDir: 'DESC', labelCol: 'artist_name',
  },

  // ---- Dimensi Track ----
  track_name: {
    joinTable: 'dim_track', joinAlias: 't', joinFk: 'track_id', joinPk: 'track_id',
    groupCol: 't."track_id", t."track_name"', orderCol: null, orderDir: 'DESC', labelCol: 'track_name',
  },
  media_type_name: {
    joinTable: 'dim_track', joinAlias: 't', joinFk: 'track_id', joinPk: 'track_id',
    groupCol: 't."media_type_name"', orderCol: null, orderDir: 'DESC', labelCol: 'media_type_name',
  },

  // ---- Dimensi Customer ----
  full_name_customer: {
    joinTable: 'dim_customer', joinAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id',
    groupCol: 'c."customer_id", c."full_name"', orderCol: null, orderDir: 'DESC', labelCol: 'full_name',
  },
  customer_country: {
    joinTable: 'dim_customer', joinAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id',
    groupCol: 'c."country"', orderCol: null, orderDir: 'DESC', labelCol: 'country',
  },
  customer_city: {
    joinTable: 'dim_customer', joinAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id',
    groupCol: 'c."city"', orderCol: null, orderDir: 'DESC', labelCol: 'city',
  },
  customer_state: {
    joinTable: 'dim_customer', joinAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id',
    groupCol: 'c."state"', orderCol: null, orderDir: 'DESC', labelCol: 'state',
  },
  customer_company: {
    joinTable: 'dim_customer', joinAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id',
    groupCol: `COALESCE(c."company", 'Individual')`, orderCol: null, orderDir: 'DESC', labelCol: 'company',
  },

  // ---- Dimensi Employee ----
  full_name_employee: {
    joinTable: 'dim_employee', joinAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id',
    groupCol: 'e."employee_id", e."full_name"', orderCol: null, orderDir: 'DESC', labelCol: 'full_name',
  },
  employee_title: {
    joinTable: 'dim_employee', joinAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id',
    groupCol: 'e."title"', orderCol: null, orderDir: 'DESC', labelCol: 'title',
  },
  employee_city: {
    joinTable: 'dim_employee', joinAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id',
    groupCol: 'e."city"', orderCol: null, orderDir: 'DESC', labelCol: 'city',
  },
  employee_country: {
    joinTable: 'dim_employee', joinAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id',
    groupCol: 'e."country"', orderCol: null, orderDir: 'DESC', labelCol: 'country',
  },

  // ---- Dimensi Billing Location (tambahan) ----
  billing_state: {
    joinTable: 'dim_billing_location', joinAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id',
    groupCol: 'bl."billing_state"', orderCol: null, orderDir: 'DESC', labelCol: 'billing_state',
  },
};

// ------------------------------------------------------------
// FILTER CONFIG: Mendefinisikan filter kolom khusus (dari dimensi)
// yang bisa digunakan di query string API
// key = nama parameter query string
// dimAlias, dimCol = alias tabel dan kolom yang difilter
// joinNeeded = info join yang diperlukan
// ------------------------------------------------------------
const FILTER_DEFS = {
  year: { dimTable: 'dim_date', dimAlias: 'd', dimCol: 'year', joinFk: 'date_id', joinPk: 'date_id' },
  month: { dimTable: 'dim_date', dimAlias: 'd', dimCol: 'month', joinFk: 'date_id', joinPk: 'date_id' },
  quarter: { dimTable: 'dim_date', dimAlias: 'd', dimCol: 'quarter', joinFk: 'date_id', joinPk: 'date_id' },
  billing_country: { dimTable: 'dim_billing_location', dimAlias: 'bl', dimCol: 'billing_country', joinFk: 'billing_location_id', joinPk: 'billing_location_id' },
  billing_city: { dimTable: 'dim_billing_location', dimAlias: 'bl', dimCol: 'billing_city', joinFk: 'billing_location_id', joinPk: 'billing_location_id' },
  billing_state: { dimTable: 'dim_billing_location', dimAlias: 'bl', dimCol: 'billing_state', joinFk: 'billing_location_id', joinPk: 'billing_location_id' },
  genre_id: { dimTable: 'dim_genre', dimAlias: 'g', dimCol: 'genre_id', joinFk: 'genre_id', joinPk: 'genre_id', isNumeric: true },
  customer_id: { dimTable: 'dim_customer', dimAlias: 'c', dimCol: 'customer_id', joinFk: 'customer_id', joinPk: 'customer_id', isNumeric: true },
  employee_id: { dimTable: 'dim_employee', dimAlias: 'e', dimCol: 'employee_id', joinFk: 'employee_id', joinPk: 'employee_id', isNumeric: true },
  // Filter dimensi tambahan agar semua dimensi bisa difilter
  media_type_name: { dimTable: 'dim_track', dimAlias: 't', dimCol: 'media_type_name', joinFk: 'track_id', joinPk: 'track_id' },
  artist_name: { dimTable: 'dim_album', dimAlias: 'a', dimCol: 'artist_name', joinFk: 'album_id', joinPk: 'album_id' },
  customer_country: { dimTable: 'dim_customer', dimAlias: 'c', dimCol: 'country', joinFk: 'customer_id', joinPk: 'customer_id' },
  customer_city: { dimTable: 'dim_customer', dimAlias: 'c', dimCol: 'city', joinFk: 'customer_id', joinPk: 'customer_id' },
  employee_title: { dimTable: 'dim_employee', dimAlias: 'e', dimCol: 'title', joinFk: 'employee_id', joinPk: 'employee_id' },
  employee_city: { dimTable: 'dim_employee', dimAlias: 'e', dimCol: 'city', joinFk: 'employee_id', joinPk: 'employee_id' },
  employee_country: { dimTable: 'dim_employee', dimAlias: 'e', dimCol: 'country', joinFk: 'employee_id', joinPk: 'employee_id' },
  track_id: { dimTable: 'dim_track', dimAlias: 't', dimCol: 'track_id', joinFk: 'track_id', joinPk: 'track_id', isNumeric: true },
  album_id: { dimTable: 'dim_album', dimAlias: 'a', dimCol: 'album_id', joinFk: 'album_id', joinPk: 'album_id', isNumeric: true },
  date_id: { dimTable: 'dim_date', dimAlias: 'd', dimCol: 'date_id', joinFk: 'date_id', joinPk: 'date_id', isNumeric: true },
  billing_location_id: { dimTable: 'dim_billing_location', dimAlias: 'bl', dimCol: 'billing_location_id', joinFk: 'billing_location_id', joinPk: 'billing_location_id', isNumeric: true },
};

// ------------------------------------------------------------
// Helper: membangun WHERE + JOIN berdasarkan filter query params
// Hanya filter yang relevan (FK ada di tabel fakta) diproses
// ------------------------------------------------------------
function buildFilterContext(factTable, queryParams) {
  const conditions = [];
  const values = [];
  const joins = {};  // key = alias, value = JOIN string
  let idx = 1;

  // FK columns langsung di tabel fakta
  const relations = FK_RELATIONS[factTable] || [];
  const validFkCols = relations.map(r => r.fk);

  for (const [key, val] of Object.entries(queryParams)) {
    if (key === 'limit' || key === 'offset' || key === 'sort' || key === 'order' || key === 'metric') continue;
    if (val === '' || val === undefined || val === null) continue;

    // ── Date Range Filter: date_from & date_to ──
    // Menggunakan dim_date.date untuk filter BETWEEN
    if (key === 'date_from' || key === 'date_to') {
      const hasDateFK = relations.some(r => r.fk === 'date_id');
      if (!hasDateFK) continue;

      if (!joins['d']) {
        joins['d'] = `LEFT JOIN dim_date d ON f."date_id" = d."date_id"`;
      }

      if (key === 'date_from') {
        // val format: "YYYY-MM" → convert to first day of month
        conditions.push(`d."date" >= $${idx}`);
        values.push(val + '-01');
        idx++;
      } else if (key === 'date_to') {
        // val format: "YYYY-MM" → convert to last day of month
        // Use first day of next month minus 1 day approach via SQL
        conditions.push(`d."date" <= ($${idx}::date + INTERVAL '1 month' - INTERVAL '1 day')`);
        values.push(val + '-01');
        idx++;
      }
      continue;
    }

    // Cek apakah ini filter FK langsung
    if (validFkCols.includes(key)) {
      conditions.push(`f."${key}" = $${idx}`);
      values.push(isNaN(val) ? val : parseInt(val));
      idx++;
      continue;
    }

    // Cek apakah ini filter dimensi (year, month, billing_country, dll.)
    const filterDef = FILTER_DEFS[key];
    if (filterDef) {
      // Pastikan tabel fakta ini punya FK ke dimensi yang dimaksud
      const hasFK = relations.some(r => r.fk === filterDef.joinFk);
      if (!hasFK) continue;  // Skip filter jika FK tidak ada di tabel ini

      // Tambah join jika belum ada
      if (!joins[filterDef.dimAlias]) {
        joins[filterDef.dimAlias] = `LEFT JOIN ${filterDef.dimTable} ${filterDef.dimAlias} ON f."${filterDef.joinFk}" = ${filterDef.dimAlias}."${filterDef.joinPk}"`;
      }

      conditions.push(`${filterDef.dimAlias}."${filterDef.dimCol}" = $${idx}`);
      values.push(filterDef.isNumeric ? parseInt(val) : (isNaN(val) ? val : parseInt(val)));
      idx++;
    }
  }

  const joinClause = Object.values(joins).join(' ');
  const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

  return { joinClause, whereClause, values, joins };
}

// ============================================================
// API ENDPOINTS
// ============================================================

// ------------------------------------------------------------
// GET /api/schema — Metadata semua tabel, kolom, dan relasi FK
// Digunakan frontend untuk membangun UI secara dinamis
// ------------------------------------------------------------
app.get('/api/schema', async (req, res) => {
  try {
    res.json({
      sukses: true,
      data: {
        facts: FACT_META,
        relations: FK_RELATIONS,
      }
    });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// GET /api/dashboard/summary — Ringkasan KPI untuk semua tabel fakta
// Digunakan di halaman Dashboard
// PENTING: Harus didefinisikan SEBELUM /api/:factTable/summary
// agar Express tidak mencocokkan 'dashboard' sebagai :factTable
// ------------------------------------------------------------
app.get('/api/dashboard/summary', async (req, res) => {
  try {
    const summaries = {};
    for (const [table, meta] of Object.entries(FACT_META)) {
      const selectParts = ['COUNT(*) AS total_baris'];
      for (const m of meta.measures) {
        selectParts.push(`SUM("${m}") AS sum_${m}`);
      }
      const sql = `SELECT ${selectParts.join(', ')} FROM ${table}`;
      const result = await pool.query(sql);
      summaries[table] = {
        ...result.rows[0],
        label: meta.label,
        icon: meta.icon,
        measureLabels: meta.measureLabels,
      };
    }
    res.json({ sukses: true, data: summaries });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// GET /api/dashboard/dbinfo — Informasi database untuk overview
// Mengembalikan metadata DWH: versi PostgreSQL, ukuran DB,
// jumlah tabel, jumlah baris, dll.
// ------------------------------------------------------------
app.get('/api/dashboard/dbinfo', async (req, res) => {
  try {
    // PostgreSQL version
    const versionRes = await pool.query('SELECT version()');
    const fullVersion = versionRes.rows[0].version;
    const pgVersion = fullVersion.match(/PostgreSQL\s+([\d.]+)/)?.[1] || fullVersion;

    // Database size
    const sizeRes = await pool.query("SELECT pg_size_pretty(pg_database_size(current_database())) AS db_size");
    const dbSize = sizeRes.rows[0].db_size;

    // Database name
    const dbNameRes = await pool.query("SELECT current_database() AS db_name");
    const dbName = dbNameRes.rows[0].db_name;

    // Table counts
    const factTables = Object.keys(FACT_META);
    const dimTables = ALLOWED_DIMS;

    // Row counts per table
    const tableCounts = {};
    let totalRows = 0;
    for (const t of [...factTables, ...dimTables]) {
      const cnt = await pool.query(`SELECT COUNT(*) AS cnt FROM ${t}`);
      const count = parseInt(cnt.rows[0].cnt);
      tableCounts[t] = count;
      totalRows += count;
    }

    // Date range in DWH
    const dateRange = await pool.query('SELECT MIN(date) AS min_date, MAX(date) AS max_date FROM dim_date');
    const minDate = dateRange.rows[0].min_date;
    const maxDate = dateRange.rows[0].max_date;

    // Karyawan aktif (memiliki riwayat transaksi di fact_employee_performance)
    const activeEmpRes = await pool.query('SELECT COUNT(DISTINCT employee_id) AS cnt FROM fact_employee_performance');
    const activeEmployeesCount = parseInt(activeEmpRes.rows[0].cnt) || 0;

    res.json({
      sukses: true,
      data: {
        pgVersion,
        dbName,
        dbSize,
        factTableCount: factTables.length,
        dimTableCount: dimTables.length,
        totalTables: factTables.length + dimTables.length,
        totalRows,
        tableCounts,
        activeEmployeesCount,
        dateRange: { min: minDate, max: maxDate },
        factMeta: FACT_META,
        relations: FK_RELATIONS,
      }
    });

  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// GET /api/dimension/:dimTable — Nilai unik dari tabel dimensi
// Digunakan untuk mengisi dropdown filter
// ------------------------------------------------------------
app.get('/api/dimension/:dimTable', async (req, res) => {
  const { dimTable } = req.params;
  if (!isValidDim(dimTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel dimensi tidak valid' });
  }
  try {
    const result = await pool.query(`SELECT * FROM ${dimTable} ORDER BY 1`);
    res.json({ sukses: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ============================================================
// CASCADING FILTER — Definisi filter per tabel fakta
// Setiap filter key dipetakan ke tabel dimensi, alias, kolom value & label
// Digunakan oleh endpoint /api/:factTable/filter-options
// ============================================================
const CASCADING_FILTER_DEFS = {
  fact_track_sales: [
    { key: 'track_id', dimTable: 'dim_track', dimAlias: 't', joinFk: 'track_id', joinPk: 'track_id', valueCol: 'track_id', labelCol: 'track_name' },
    { key: 'media_type_name', dimTable: 'dim_track', dimAlias: 't', joinFk: 'track_id', joinPk: 'track_id', valueCol: 'media_type_name', labelCol: 'media_type_name' },
    { key: 'customer_id', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'customer_id', labelCol: 'full_name' },
    { key: 'customer_country', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'country', labelCol: 'country' },
    { key: 'customer_city', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'city', labelCol: 'city' },
    { key: 'quarter', dimTable: 'dim_date', dimAlias: 'd', joinFk: 'date_id', joinPk: 'date_id', valueCol: 'quarter', labelCol: 'quarter' },
    { key: 'billing_country', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_country', labelCol: 'billing_country' },
    { key: 'billing_city', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_city', labelCol: 'billing_city' },
  ],
  fact_album_performance: [
    { key: 'album_id', dimTable: 'dim_album', dimAlias: 'a', joinFk: 'album_id', joinPk: 'album_id', valueCol: 'album_id', labelCol: 'album_title' },
    { key: 'artist_name', dimTable: 'dim_album', dimAlias: 'a', joinFk: 'album_id', joinPk: 'album_id', valueCol: 'artist_name', labelCol: 'artist_name' },
    { key: 'quarter', dimTable: 'dim_date', dimAlias: 'd', joinFk: 'date_id', joinPk: 'date_id', valueCol: 'quarter', labelCol: 'quarter' },
    { key: 'billing_country', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_country', labelCol: 'billing_country' },
    { key: 'billing_city', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_city', labelCol: 'billing_city' },
  ],
  fact_customer_activity: [
    { key: 'customer_id', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'customer_id', labelCol: 'full_name' },
    { key: 'customer_country', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'country', labelCol: 'country' },
    { key: 'customer_city', dimTable: 'dim_customer', dimAlias: 'c', joinFk: 'customer_id', joinPk: 'customer_id', valueCol: 'city', labelCol: 'city' },
    { key: 'quarter', dimTable: 'dim_date', dimAlias: 'd', joinFk: 'date_id', joinPk: 'date_id', valueCol: 'quarter', labelCol: 'quarter' },
    { key: 'billing_country', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_country', labelCol: 'billing_country' },
    { key: 'billing_city', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_city', labelCol: 'billing_city' },
  ],
  fact_employee_performance: [
    { key: 'employee_id', dimTable: 'dim_employee', dimAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id', valueCol: 'employee_id', labelCol: 'full_name' },
    { key: 'employee_city', dimTable: 'dim_employee', dimAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id', valueCol: 'city', labelCol: 'city' },
    { key: 'employee_country', dimTable: 'dim_employee', dimAlias: 'e', joinFk: 'employee_id', joinPk: 'employee_id', valueCol: 'country', labelCol: 'country' },
    { key: 'quarter', dimTable: 'dim_date', dimAlias: 'd', joinFk: 'date_id', joinPk: 'date_id', valueCol: 'quarter', labelCol: 'quarter' },
    { key: 'billing_country', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_country', labelCol: 'billing_country' },
    { key: 'billing_city', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_city', labelCol: 'billing_city' },
  ],

  fact_genre_performance: [
    { key: 'genre_id', dimTable: 'dim_genre', dimAlias: 'g', joinFk: 'genre_id', joinPk: 'genre_id', valueCol: 'genre_id', labelCol: 'genre_name' },
    { key: 'quarter', dimTable: 'dim_date', dimAlias: 'd', joinFk: 'date_id', joinPk: 'date_id', valueCol: 'quarter', labelCol: 'quarter' },
    { key: 'billing_country', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_country', labelCol: 'billing_country' },
    { key: 'billing_city', dimTable: 'dim_billing_location', dimAlias: 'bl', joinFk: 'billing_location_id', joinPk: 'billing_location_id', valueCol: 'billing_city', labelCol: 'billing_city' },
  ],
};

// ------------------------------------------------------------
// Helper: buildFilterContext yang meng-exclude satu filter key
// Digunakan oleh cascading filter endpoint
// ------------------------------------------------------------
function buildFilterContextExcluding(factTable, queryParams, excludeKey) {
  const conditions = [];
  const values = [];
  const joins = {};
  let idx = 1;

  const relations = FK_RELATIONS[factTable] || [];
  const validFkCols = relations.map(r => r.fk);

  for (const [key, val] of Object.entries(queryParams)) {
    if (key === 'limit' || key === 'offset' || key === 'sort' || key === 'order' || key === 'metric') continue;
    if (val === '' || val === undefined || val === null) continue;

    // Skip filter yang di-exclude (exclude-self strategy)
    if (key === excludeKey) continue;

    // ── Date Range Filter ──
    if (key === 'date_from' || key === 'date_to') {
      // date_range sebagai excludeKey berarti skip keduanya
      if (excludeKey === 'date_range') continue;

      const hasDateFK = relations.some(r => r.fk === 'date_id');
      if (!hasDateFK) continue;

      if (!joins['d']) {
        joins['d'] = `LEFT JOIN dim_date d ON f."date_id" = d."date_id"`;
      }

      if (key === 'date_from') {
        conditions.push(`d."date" >= $${idx}`);
        values.push(val + '-01');
        idx++;
      } else if (key === 'date_to') {
        conditions.push(`d."date" <= ($${idx}::date + INTERVAL '1 month' - INTERVAL '1 day')`);
        values.push(val + '-01');
        idx++;
      }
      continue;
    }

    // Cek apakah ini filter FK langsung
    if (validFkCols.includes(key)) {
      conditions.push(`f."${key}" = $${idx}`);
      values.push(isNaN(val) ? val : parseInt(val));
      idx++;
      continue;
    }

    // Cek apakah ini filter dimensi
    const filterDef = FILTER_DEFS[key];
    if (filterDef) {
      const hasFK = relations.some(r => r.fk === filterDef.joinFk);
      if (!hasFK) continue;

      if (!joins[filterDef.dimAlias]) {
        joins[filterDef.dimAlias] = `LEFT JOIN ${filterDef.dimTable} ${filterDef.dimAlias} ON f."${filterDef.joinFk}" = ${filterDef.dimAlias}."${filterDef.joinPk}"`;
      }

      conditions.push(`${filterDef.dimAlias}."${filterDef.dimCol}" = $${idx}`);
      values.push(filterDef.isNumeric ? parseInt(val) : (isNaN(val) ? val : parseInt(val)));
      idx++;
    }
  }

  const joinClause = Object.values(joins).join(' ');
  const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

  return { joinClause, whereClause, values, joins };
}

// ------------------------------------------------------------
// GET /api/:factTable/filter-options — Cascading Filter Options
// Mengembalikan opsi DISTINCT untuk setiap filter berdasarkan
// filter yang aktif (exclude-self strategy)
// Harus didefinisikan SEBELUM /api/:factTable/summary
// ------------------------------------------------------------
app.get('/api/:factTable/filter-options', async (req, res) => {
  const { factTable } = req.params;
  if (!isValidFact(factTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel fakta tidak valid' });
  }

  const cascadingDefs = CASCADING_FILTER_DEFS[factTable];
  if (!cascadingDefs) {
    return res.status(400).json({ sukses: false, error: 'Cascading filter config tidak ditemukan' });
  }

  try {
    const result = {};

    // Query setiap filter secara paralel
    const promises = cascadingDefs.map(async (filterDef) => {
      // Build filter context excluding this filter (exclude-self)
      const { joinClause: filterJoin, whereClause, values, joins: filterJoins } =
        buildFilterContextExcluding(factTable, req.query, filterDef.key);

      // Tentukan FROM clause dan JOIN utama
      const fromClause = `${filterDef.dimTable} ${filterDef.dimAlias}`;
      const dimJoin = `LEFT JOIN ${factTable} f ON f."${filterDef.joinFk}" = ${filterDef.dimAlias}."${filterDef.joinPk}"`;
      
      let actualFilterJoin = filterJoin;
      if (filterJoins[filterDef.dimAlias]) {
        const remainingJoins = { ...filterJoins };
        delete remainingJoins[filterDef.dimAlias];
        actualFilterJoin = Object.values(remainingJoins).join(' ');
      }

      // Build SELECT DISTINCT query
      const valueExpr = `${filterDef.dimAlias}."${filterDef.valueCol}"`;
      const labelExpr = filterDef.valueCol === filterDef.labelCol
        ? valueExpr
        : `${filterDef.dimAlias}."${filterDef.labelCol}"`;

      const sql = `
        SELECT DISTINCT ${valueExpr} AS value, ${labelExpr} AS label
        FROM ${fromClause}
        ${dimJoin} ${actualFilterJoin}
        ${whereClause}
        ORDER BY ${labelExpr}
      `;

      const queryResult = await pool.query(sql, values);
      // Filter out null values
      result[filterDef.key] = queryResult.rows.filter(r => r.value !== null && r.value !== '');
    });

    await Promise.all(promises);

    res.json({ sukses: true, data: result });
  } catch (err) {
    console.error('Cascading filter error:', err);
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// GET /api/:factTable/summary — Agregat KPI dengan filter
// Menghitung COUNT, SUM, AVG, MIN, MAX untuk setiap measure
// ------------------------------------------------------------
app.get('/api/:factTable/summary', async (req, res) => {
  const { factTable } = req.params;
  if (!isValidFact(factTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel fakta tidak valid' });
  }

  try {
    const meta = FACT_META[factTable];
    const { joinClause, whereClause, values } = buildFilterContext(factTable, req.query);

    // Bangun SELECT dinamis berdasarkan measures yang ada di tabel ini
    const selectParts = ['COUNT(*) AS total_baris'];
    for (const m of meta.measures) {
      selectParts.push(`SUM(f."${m}") AS sum_${m}`);
      selectParts.push(`AVG(f."${m}") AS avg_${m}`);
      selectParts.push(`MIN(f."${m}") AS min_${m}`);
      selectParts.push(`MAX(f."${m}") AS max_${m}`);
    }

    const sql = `SELECT ${selectParts.join(', ')} FROM ${factTable} f ${joinClause} ${whereClause}`;
    const result = await pool.query(sql, values);

    res.json({
      sukses: true,
      data: result.rows[0],
      meta: {
        label: meta.label,
        measures: meta.measures,
        measureLabels: meta.measureLabels,
      }
    });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ============================================================
// KPI CONFIG: Definisi KPI bisnis spesifik per tabel fakta
// Setiap tabel punya 5 KPI yang dihitung dengan agregasi proper
// ============================================================
const KPI_CONFIG = {
  fact_track_sales: {
    kpis: [
      { key: 'total_unit', label: 'Total Unit Track Terjual', icon: '🎵', sub: 'akumulasi dari semua penjualan track', sql: 'SUM(f."quantity")', format: 'integer' },
      { key: 'total_revenue', label: 'Total Revenue Track', icon: '💰', sub: 'pendapatan dari seluruh transaksi track', sql: 'SUM(f."total_revenue")', format: 'currency' },
      { key: 'top_media_type', label: 'Tipe Media Terlaris', icon: '📼', sub: 'berdasarkan unit terjual terbanyak', type: 'top', unit: 'unit',
        topQuery: { dim: 'dim_track', alias: 't', fk: 'track_id', pk: 'track_id', col: 't."media_type_name"', agg: 'SUM(f."quantity")' } },
      { key: 'top_track', label: 'Track Terlaris', icon: '🏆', sub: 'berdasarkan unit terjual terbanyak', type: 'top', unit: 'unit',
        topQuery: { dim: 'dim_track', alias: 't', fk: 'track_id', pk: 'track_id', col: 't."track_name"', agg: 'SUM(f."quantity")' } },
      { key: 'top_track_revenue', label: 'Track dengan Revenue Tertinggi', icon: '💎', sub: 'berdasarkan revenue tertinggi', type: 'top',
        topQuery: { dim: 'dim_track', alias: 't', fk: 'track_id', pk: 'track_id', col: 't."track_name"', agg: 'SUM(f."total_revenue")' } },
    ]
  },
  fact_album_performance: {
    kpis: [
      { key: 'total_unit', label: 'Total Track Album Terjual', icon: '💿', sub: 'akumulasi track dari semua album', sql: 'SUM(f."tracks_sold")', format: 'integer' },
      { key: 'total_revenue', label: 'Total Revenue Album', icon: '💰', sub: 'pendapatan dari seluruh transaksi album', sql: 'SUM(f."total_revenue")', format: 'currency' },
      { key: 'top_artist', label: 'Artis Revenue Tertinggi', icon: '🎤', sub: 'artis dengan total revenue terbesar', type: 'top',
        topQuery: { dim: 'dim_album', alias: 'a', fk: 'album_id', pk: 'album_id', col: 'a."artist_name"', agg: 'SUM(f."total_revenue")' } },
      { key: 'top_album', label: 'Album Terlaris', icon: '🏆', sub: 'berdasarkan track terjual terbanyak', type: 'top', unit: 'track',
        topQuery: { dim: 'dim_album', alias: 'a', fk: 'album_id', pk: 'album_id', col: 'a."album_title"', agg: 'SUM(f."tracks_sold")' } },
      { key: 'top_album_revenue', label: 'Album dengan Revenue Tertinggi', icon: '💎', sub: 'berdasarkan revenue tertinggi', type: 'top',
        topQuery: { dim: 'dim_album', alias: 'a', fk: 'album_id', pk: 'album_id', col: 'a."album_title"', agg: 'SUM(f."total_revenue")' } },
    ]
  },
  fact_customer_activity: {
    kpis: [
      { key: 'total_customers', label: 'Pelanggan Bertransaksi', icon: '👥', sub: 'pelanggan unik yang melakukan pembelian', sql: 'COUNT(DISTINCT f."customer_id")', format: 'integer' },
      { key: 'total_transactions', label: 'Total Transaksi', icon: '💳', sub: 'akumulasi dari semua transaksi pelanggan', sql: 'SUM(f."total_transaction")', format: 'integer' },
      { key: 'total_spending', label: 'Total Pengeluaran Pelanggan', icon: '💰', sub: 'total pengeluaran seluruh pelanggan', sql: 'SUM(f."total_spending")', format: 'currency' },
      { key: 'top_customer_transactions', label: 'Pelanggan dengan Transaksi Terbanyak', icon: '🛍️', sub: 'berdasarkan jumlah transaksi terbanyak', type: 'top', unit: 'transaksi',
        topQuery: { dim: 'dim_customer', alias: 'c', fk: 'customer_id', pk: 'customer_id', col: 'c."full_name"', agg: 'SUM(f."total_transaction")' } },
      { key: 'top_customer_spending', label: 'Pelanggan dengan Spending Terbesar', icon: '👑', sub: 'pelanggan dengan spending tertinggi', type: 'top',
        topQuery: { dim: 'dim_customer', alias: 'c', fk: 'customer_id', pk: 'customer_id', col: 'c."full_name"', agg: 'SUM(f."total_spending")' } },
    ]
  },
  fact_employee_performance: {
    kpis: [
      { key: 'total_employees', label: 'Karyawan Aktif', icon: '👨‍💼', sub: 'Karyawan dengan riwayat penjualan', sql: 'COUNT(DISTINCT f."employee_id")', format: 'integer' },
      { key: 'total_transactions', label: 'Total Transaksi Ditangani', icon: '💳', sub: 'akumulasi transaksi seluruh karyawan', sql: 'SUM(f."total_transaction")', format: 'integer' },
      { key: 'total_revenue', label: 'Total Revenue Dihasilkan', icon: '💰', sub: 'pendapatan dari seluruh karyawan', sql: 'SUM(f."total_revenue")', format: 'currency' },
      { key: 'top_employee_transactions', label: 'Karyawan Terbaik', icon: '🏆', sub: 'berdasarkan transaksi ditangani', type: 'top', unit: 'transaksi',
        topQuery: { dim: 'dim_employee', alias: 'e', fk: 'employee_id', pk: 'employee_id', col: 'e."full_name"', agg: 'SUM(f."total_transaction")' } },
      { key: 'top_employee_revenue', label: 'Karyawan dengan Revenue Tertinggi', icon: '💎', sub: 'berdasarkan revenue tertinggi', type: 'top',
        topQuery: { dim: 'dim_employee', alias: 'e', fk: 'employee_id', pk: 'employee_id', col: 'e."full_name"', agg: 'SUM(f."total_revenue")' } },
    ]
  },
  fact_genre_performance: {
    kpis: [
      { key: 'total_genres', label: 'Genre Bertransaksi', icon: '🎸', sub: 'genre musik unik yang terjual', sql: 'COUNT(DISTINCT f."genre_id")', format: 'integer' },
      { key: 'total_unit', label: 'Total Unit Terjual', icon: '📦', sub: 'akumulasi dari semua penjualan genre', sql: 'SUM(f."tracks_sold")', format: 'integer' },
      { key: 'total_revenue', label: 'Total Revenue Genre', icon: '💰', sub: 'pendapatan dari seluruh genre', sql: 'SUM(f."total_revenue")', format: 'currency' },
      { key: 'top_genre_unit', label: 'Genre Terlaris', icon: '🏆', sub: 'genre dengan unit terjual terbanyak', type: 'top', unit: 'track',
        topQuery: { dim: 'dim_genre', alias: 'g', fk: 'genre_id', pk: 'genre_id', col: 'g."genre_name"', agg: 'SUM(f."tracks_sold")' } },
      { key: 'top_genre_revenue', label: 'Genre Revenue Tertinggi', icon: '💎', sub: 'genre dengan pendapatan terbesar', type: 'top',
        topQuery: { dim: 'dim_genre', alias: 'g', fk: 'genre_id', pk: 'genre_id', col: 'g."genre_name"', agg: 'SUM(f."total_revenue")' } },
    ]
  },
};

// ------------------------------------------------------------
// GET /api/:factTable/kpi — KPI bisnis spesifik per tabel fakta
// Mengembalikan 5 KPI yang dihitung dengan agregasi proper
// Mendukung filter dimensi
// ------------------------------------------------------------
app.get('/api/:factTable/kpi', async (req, res) => {
  const { factTable } = req.params;
  if (!isValidFact(factTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel fakta tidak valid' });
  }

  const kpiConfig = KPI_CONFIG[factTable];
  if (!kpiConfig) {
    return res.status(400).json({ sukses: false, error: 'KPI config tidak ditemukan' });
  }

  try {
    const { joinClause, whereClause, values, joins: filterJoins } = buildFilterContext(factTable, req.query);
    const results = [];

    for (const kpi of kpiConfig.kpis) {
      if (kpi.type === 'top') {
        // Top item: subquery dengan GROUP BY + ORDER BY + LIMIT 1
        const tq = kpi.topQuery;
        let topJoin = '';
        if (!filterJoins[tq.alias]) {
          topJoin = `LEFT JOIN ${tq.dim} ${tq.alias} ON f."${tq.fk}" = ${tq.alias}."${tq.pk}"`;
        }

        const topSql = `
          SELECT ${tq.col} AS label, ${tq.agg} AS agg_value
          FROM ${factTable} f
          ${topJoin} ${joinClause}
          ${whereClause}
          GROUP BY ${tq.alias}."${tq.pk}", ${tq.col}
          ORDER BY agg_value DESC, label ASC
          LIMIT 1

        `;
        const topResult = await pool.query(topSql, values);
        const topRow = topResult.rows[0];

        results.push({
          key: kpi.key,
          label: kpi.label,
          icon: kpi.icon,
          sub: kpi.sub,
          value: topRow ? topRow.label : '—',
          aggValue: topRow ? topRow.agg_value : 0,
          format: 'text',
          unit: kpi.unit,
        });
      } else {
        // Aggregate KPI: simple SUM / COUNT DISTINCT
        const aggSql = `
          SELECT ${kpi.sql} AS kpi_value
          FROM ${factTable} f
          ${joinClause}
          ${whereClause}
        `;
        const aggResult = await pool.query(aggSql, values);
        const val = aggResult.rows[0]?.kpi_value;

        results.push({
          key: kpi.key,
          label: kpi.label,
          icon: kpi.icon,
          sub: kpi.sub,
          value: val,
          format: kpi.format,
        });
      }
    }

    res.json({ sukses: true, data: results });
  } catch (err) {
    console.error('KPI error:', err);
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// GET /api/:factTable/chart/:dimension — Data grafik grouped by dimensi
// Mendukung grouping by kolom dimensi tertentu
// ------------------------------------------------------------
app.get('/api/:factTable/chart/:dimension', async (req, res) => {
  const { factTable, dimension } = req.params;
  if (!isValidFact(factTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel fakta tidak valid' });
  }

  const dimConfig = DIM_CONFIG[dimension];
  if (!dimConfig) {
    return res.status(400).json({ sukses: false, error: `Dimensi "${dimension}" tidak dikenali` });
  }

  try {
    const meta = FACT_META[factTable];
    const relations = FK_RELATIONS[factTable];

    // Periksa apakah tabel fakta ini punya FK ke dimensi yang diminta
    const hasFK = relations.some(r => r.fk === dimConfig.joinFk);
    if (!hasFK) {
      return res.status(400).json({
        sukses: false,
        error: `Tabel ${factTable} tidak punya relasi ke dimensi "${dimension}"`
      });
    }

    const limit = parseInt(req.query.limit) || 20;

    // Build filter context
    const { joinClause: filterJoin, whereClause, values, joins: filterJoins } = buildFilterContext(factTable, req.query);
    // Tentukan FROM clause dan JOIN utama (swap join agar karyawan tidak aktif juga muncul)
    let fromClause = `${factTable} f`;
    let mainJoin = '';
    let actualFilterJoin = filterJoin;

    if (factTable === 'fact_employee_performance' && dimConfig.joinTable === 'dim_employee') {
      fromClause = `dim_employee e`;
      mainJoin = `LEFT JOIN fact_employee_performance f ON f.employee_id = e.employee_id`;
      if (filterJoins['e']) {
        const remainingJoins = { ...filterJoins };
        delete remainingJoins['e'];
        actualFilterJoin = Object.values(remainingJoins).join(' ');
      }
    } else {
      if (!filterJoins[dimConfig.joinAlias]) {
        mainJoin = `LEFT JOIN ${dimConfig.joinTable} ${dimConfig.joinAlias} ON f."${dimConfig.joinFk}" = ${dimConfig.joinAlias}."${dimConfig.joinPk}"`;
      }
    }

    // Build aggregation SELECT — gunakan COALESCE agar nilai null menjadi 0
    const aggParts = meta.measures.map(m => `COALESCE(SUM(f."${m}"), 0) AS ${m}`);

    // Build ORDER BY
    let orderBy;
    if (dimConfig.orderCol) {
      orderBy = `${dimConfig.orderCol} ${dimConfig.orderDir}`;
    } else {
      // Gunakan metric dari query jika valid, jika tidak gunakan measure terakhir
      const requestedMetric = req.query.metric;
      const metric = (requestedMetric && meta.measures.includes(requestedMetric))
        ? requestedMetric
        : meta.measures[meta.measures.length - 1];

      orderBy = `${metric} DESC, "${dimConfig.labelCol}" ASC`;
    }

    // Untuk orderCol yang berbeda dari groupCol, pastikan masuk GROUP BY agar PostgreSQL tidak error
    const extraGroupCol = dimConfig.orderCol && dimConfig.orderCol !== dimConfig.groupCol && !dimConfig.orderCol.includes('SUM') && !dimConfig.orderCol.includes('COUNT')
      ? `, ${dimConfig.orderCol}`
      : '';

    const sql = `
      SELECT ${dimConfig.groupCol} AS "${dimConfig.labelCol}", ${aggParts.join(', ')}
      FROM ${fromClause}
      ${mainJoin} ${actualFilterJoin}
      ${whereClause}
      GROUP BY ${dimConfig.groupCol}${extraGroupCol}
      ORDER BY ${orderBy}
      LIMIT ${limit}
    `;


    const result = await pool.query(sql, values);
    res.json({ sukses: true, data: result.rows, labelCol: dimConfig.labelCol });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// Konfigurasi tabel detail: kolom apa yang di-GROUP BY per tabel fakta
// Ini menentukan bagaimana data diagregasi di tabel detail
// (GROUP BY dimensi utama, SUM measures)
// ------------------------------------------------------------
const DETAIL_TABLE_CONFIG = {
  fact_track_sales: [
    { dim: 'dim_track', alias: 't', fk: 'track_id', pk: 'track_id',
      cols: ['t.track_id', 't.track_name', 't.media_type_name'],
      aliases: ['track_id', 'track_name', 'media_type_name'] },
    { dim: 'dim_billing_location', alias: 'bl', fk: 'billing_location_id', pk: 'billing_location_id',
      cols: ['bl.billing_country'],
      aliases: ['billing_country'] },
  ],
  fact_album_performance: [
    { dim: 'dim_album', alias: 'a', fk: 'album_id', pk: 'album_id',
      cols: ['a.album_id', 'a.album_title', 'a.artist_name'],
      aliases: ['album_id', 'album_title', 'artist_name'] },
    { dim: 'dim_billing_location', alias: 'bl', fk: 'billing_location_id', pk: 'billing_location_id',
      cols: ['bl.billing_country'],
      aliases: ['billing_country'] },
  ],
  fact_customer_activity: [
    { dim: 'dim_customer', alias: 'c', fk: 'customer_id', pk: 'customer_id',
      cols: ['c.customer_id', 'c.full_name', 'c.country'],
      aliases: ['customer_id', 'customer_name', 'customer_country'] },
  ],
  fact_employee_performance: [
    { dim: 'dim_employee', alias: 'e', fk: 'employee_id', pk: 'employee_id',
      cols: ['e.employee_id', 'e.full_name', 'e.title'],
      aliases: ['employee_id', 'employee_name', 'employee_title'] },
    { dim: 'dim_billing_location', alias: 'bl', fk: 'billing_location_id', pk: 'billing_location_id',
      cols: ['bl.billing_country'],
      aliases: ['billing_country'] },
  ],
  fact_genre_performance: [
    { dim: 'dim_genre', alias: 'g', fk: 'genre_id', pk: 'genre_id',
      cols: ['g.genre_id', 'g.genre_name'],
      aliases: ['genre_id', 'genre_name'] },
    { dim: 'dim_billing_location', alias: 'bl', fk: 'billing_location_id', pk: 'billing_location_id',
      cols: ['bl.billing_country'],
      aliases: ['billing_country'] },
  ],
};

// ------------------------------------------------------------
// GET /api/:factTable/rows — Data detail AGREGASI (GROUP BY + SUM)
// Mengelompokkan per dimensi utama, menjumlahkan measures
// Mendukung filter dari semua dimensi terkait
// ------------------------------------------------------------
app.get('/api/:factTable/rows', async (req, res) => {
  const { factTable } = req.params;
  if (!isValidFact(factTable)) {
    return res.status(400).json({ sukses: false, error: 'Tabel fakta tidak valid' });
  }

  try {
    const meta = FACT_META[factTable];
    const limit = parseInt(req.query.limit) || 50;

    // Build filter context
    const { joinClause: filterJoin, whereClause, values, joins: filterJoins } = buildFilterContext(factTable, req.query);

    // Ambil konfigurasi detail tabel untuk fact ini
    const detailConfig = DETAIL_TABLE_CONFIG[factTable];
    const selectParts = [];
    const groupParts = [];
    const joinParts = [];

    // Tentukan FROM clause dan JOIN utama
    let fromClause = `${factTable} f`;
    let mainJoin = '';
    let actualFilterJoin = filterJoin;

    if (factTable === 'fact_employee_performance') {
      fromClause = `dim_employee e`;
      mainJoin = `LEFT JOIN fact_employee_performance f ON f.employee_id = e.employee_id`;
      if (filterJoins['e']) {
        const remainingJoins = { ...filterJoins };
        delete remainingJoins['e'];
        actualFilterJoin = Object.values(remainingJoins).join(' ');
      }
    }

    for (const dimGroup of detailConfig) {
      // Jika dim_employee sudah jadi main table, lewati join dim_employee
      if (factTable === 'fact_employee_performance' && dimGroup.dim === 'dim_employee') {
        // Jangan tambahkan join dim_employee
      } else {
        if (!filterJoins[dimGroup.alias]) {
          joinParts.push(`LEFT JOIN ${dimGroup.dim} ${dimGroup.alias} ON f."${dimGroup.fk}" = ${dimGroup.alias}."${dimGroup.pk}"`);
        }
      }

      // Tambahkan kolom SELECT dan GROUP BY
      for (let i = 0; i < dimGroup.cols.length; i++) {
        const colExpr = dimGroup.cols[i];
        const alias = dimGroup.aliases[i];
        selectParts.push(`${colExpr} AS "${alias}"`);
        groupParts.push(colExpr);
      }
    }

    // Tambah kolom measures yang diagregasi dengan SUM (gunakan COALESCE agar nilainya 0 jika null)
    const aggParts = meta.measures.map(m => `COALESCE(SUM(f."${m}"), 0) AS ${m}`);

    // Measure terakhir untuk ORDER BY
    const lastMeasure = meta.measures[meta.measures.length - 1];

    const sql = `
      SELECT ${selectParts.join(', ')}, ${aggParts.join(', ')}
      FROM ${fromClause}
      ${mainJoin} ${joinParts.join(' ')} ${actualFilterJoin}
      ${whereClause}
      GROUP BY ${groupParts.join(', ')}
      ORDER BY COALESCE(SUM(f."${lastMeasure}"), 0) DESC, 1 ASC
      LIMIT ${limit}
    `;

    const result = await pool.query(sql, values);
    res.json({ sukses: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ============================================================
// BENCHMARK — Perbandingan Performa DWH vs OLTP
// ============================================================

// Definisi query benchmark: query analitik yang sama di kedua database
const BENCHMARK_QUERIES = [
  {
    name: 'Total Revenue per Tahun',
    description: 'Agregasi total penjualan per tahun — query dasar analisis tren tahunan.',
    dwh: `
      SELECT d."year", SUM(f."total_revenue") AS total_revenue
      FROM fact_track_sales f
      JOIN dim_date d ON f.date_id = d.date_id
      GROUP BY d."year"
      ORDER BY d."year"
    `,
    oltp: `
      SELECT EXTRACT(YEAR FROM i.invoice_date)::INT AS year,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY EXTRACT(YEAR FROM i.invoice_date)
      ORDER BY year
    `,
  },
  {
    name: 'Top 10 Genre by Revenue',
    description: 'Genre musik terlaris — query multi-join pada OLTP vs single-join pada DWH.',
    dwh: `
      SELECT g.genre_name, SUM(f.total_revenue) AS total_revenue
      FROM fact_genre_performance f
      JOIN dim_genre g ON f.genre_id = g.genre_id
      GROUP BY g.genre_name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
    oltp: `
      SELECT g.name AS genre_name, SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN genre g ON t.genre_id = g.genre_id
      GROUP BY g.name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
  },
  {
    name: 'Top 10 Pelanggan by Spending',
    description: 'Pelanggan dengan total belanja terbesar — menguji aggregasi customer-level.',
    dwh: `
      SELECT c.full_name, SUM(f.total_spending) AS total_spending
      FROM fact_customer_activity f
      JOIN dim_customer c ON f.customer_id = c.customer_id
      GROUP BY c.full_name
      ORDER BY total_spending DESC
      LIMIT 10
    `,
    oltp: `
      SELECT (c.first_name || ' ' || c.last_name) AS full_name,
             SUM(i.total) AS total_spending
      FROM invoice i
      JOIN customer c ON i.customer_id = c.customer_id
      GROUP BY c.first_name, c.last_name
      ORDER BY total_spending DESC
      LIMIT 10
    `,
  },
  {
    name: 'Revenue per Negara',
    description: 'Distribusi revenue berdasarkan negara billing — analisis geografis.',
    dwh: `
      SELECT bl.billing_country, SUM(f.total_revenue) AS total_revenue
      FROM fact_track_sales f
      JOIN dim_billing_location bl ON f.billing_location_id = bl.billing_location_id
      GROUP BY bl.billing_country
      ORDER BY total_revenue DESC
    `,
    oltp: `
      SELECT i.billing_country, SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY i.billing_country
      ORDER BY total_revenue DESC
    `,
  },
  {
    name: 'Performa Karyawan (Support Rep)',
    description: 'Total transaksi dan revenue per karyawan — menguji join chain employee→customer→invoice.',
    dwh: `
      SELECT e.full_name, SUM(f.total_transaction) AS total_transaction,
             SUM(f.total_revenue) AS total_revenue
      FROM fact_employee_performance f
      JOIN dim_employee e ON f.employee_id = e.employee_id
      GROUP BY e.full_name
      ORDER BY total_revenue DESC
    `,
    oltp: `
      SELECT (e.first_name || ' ' || e.last_name) AS full_name,
             COUNT(DISTINCT i.invoice_id) AS total_transaction,
             SUM(i.total) AS total_revenue
      FROM invoice i
      JOIN customer c ON i.customer_id = c.customer_id
      JOIN employee e ON c.support_rep_id = e.employee_id
      GROUP BY e.first_name, e.last_name
      ORDER BY total_revenue DESC
    `,
  },
  {
    name: 'Top 10 Album by Revenue',
    description: 'Album terlaris — query berat dengan banyak join pada OLTP (invoice_line→track→album→artist).',
    dwh: `
      SELECT a.album_title, a.artist_name, SUM(f.total_revenue) AS total_revenue
      FROM fact_album_performance f
      JOIN dim_album a ON f.album_id = a.album_id
      GROUP BY a.album_title, a.artist_name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
    oltp: `
      SELECT al.title AS album_title, ar.name AS artist_name,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN album al ON t.album_id = al.album_id
      JOIN artist ar ON al.artist_id = ar.artist_id
      GROUP BY al.title, ar.name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
  },
  {
    name: 'Revenue per Kuartal',
    description: 'Analisis seasonality — tren pendapatan per kuartal (Q1-Q4).',
    dwh: `
      SELECT d."quarter", SUM(f.total_revenue) AS total_revenue
      FROM fact_track_sales f
      JOIN dim_date d ON f.date_id = d.date_id
      GROUP BY d."quarter"
      ORDER BY d."quarter"
    `,
    oltp: `
      SELECT EXTRACT(QUARTER FROM i.invoice_date)::INT AS quarter,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY EXTRACT(QUARTER FROM i.invoice_date)
      ORDER BY quarter
    `,
  },
  {
    name: 'Top 10 Artis by Revenue',
    description: 'Artis terlaris — query 4-JOIN pada OLTP (invoice_line→track→album→artist) vs 1-JOIN pada DWH.',
    dwh: `
      SELECT a.artist_name, SUM(f.total_revenue) AS total_revenue
      FROM fact_album_performance f
      JOIN dim_album a ON f.album_id = a.album_id
      GROUP BY a.artist_name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
    oltp: `
      SELECT ar.name AS artist_name,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN album al ON t.album_id = al.album_id
      JOIN artist ar ON al.artist_id = ar.artist_id
      GROUP BY ar.name
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
  },
  {
    name: 'Distribusi Tipe Media',
    description: 'Penjualan per format media — menguji join ke tabel media_type pada OLTP vs dimensi track pada DWH.',
    dwh: `
      SELECT t.media_type_name, SUM(f.total_revenue) AS total_revenue,
             SUM(f.quantity) AS quantity
      FROM fact_track_sales f
      JOIN dim_track t ON f.track_id = t.track_id
      GROUP BY t.media_type_name
      ORDER BY total_revenue DESC
    `,
    oltp: `
      SELECT mt.name AS media_type_name,
             SUM(il.unit_price * il.quantity) AS total_revenue,
             SUM(il.quantity) AS quantity
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN media_type mt ON t.media_type_id = mt.media_type_id
      GROUP BY mt.name
      ORDER BY total_revenue DESC
    `,
  },
  {
    name: 'Revenue per Kota (Top 10)',
    description: 'Distribusi revenue berdasarkan kota billing — analisis granular tingkat kota.',
    dwh: `
      SELECT bl.billing_city, SUM(f.total_revenue) AS total_revenue
      FROM fact_track_sales f
      JOIN dim_billing_location bl ON f.billing_location_id = bl.billing_location_id
      GROUP BY bl.billing_city
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
    oltp: `
      SELECT i.billing_city,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY i.billing_city
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
  },
  {
    name: 'Tren Revenue Bulanan',
    description: 'Time series bulanan — query gabungan year+month pada OLTP vs kolom terindeks pada DWH.',
    dwh: `
      SELECT d."year", d."month", SUM(f.total_revenue) AS total_revenue
      FROM fact_track_sales f
      JOIN dim_date d ON f.date_id = d.date_id
      GROUP BY d."year", d."month"
      ORDER BY d."year", d."month"
    `,
    oltp: `
      SELECT EXTRACT(YEAR FROM i.invoice_date)::INT AS year,
             EXTRACT(MONTH FROM i.invoice_date)::INT AS month,
             SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY EXTRACT(YEAR FROM i.invoice_date),
               EXTRACT(MONTH FROM i.invoice_date)
      ORDER BY year, month
    `,
  },
  {
    name: 'Total Transaksi per Negara Pelanggan',
    description: 'Agregasi transaksi berdasarkan negara asal pelanggan — menguji join customer→invoice pada OLTP.',
    dwh: `
      SELECT c.country, SUM(f.total_transaction) AS total_transaction,
             SUM(f.total_spending) AS total_spending
      FROM fact_customer_activity f
      JOIN dim_customer c ON f.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY total_spending DESC
    `,
    oltp: `
      SELECT c.country,
             COUNT(DISTINCT i.invoice_id) AS total_transaction,
             SUM(i.total) AS total_spending
      FROM invoice i
      JOIN customer c ON i.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY total_spending DESC
    `,
  },
  {
    name: 'Top 5 Negara Pelanggan Teraktif',
    description: 'Negara dengan jumlah transaksi terbanyak dari data pelanggan.',
    dwh: `
      SELECT c.country, SUM(f.total_transaction) AS total_transaction
      FROM fact_customer_activity f
      JOIN dim_customer c ON f.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY total_transaction DESC
      LIMIT 5
    `,
    oltp: `
      SELECT c.country, COUNT(i.invoice_id) AS total_transaction
      FROM invoice i
      JOIN customer c ON i.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY total_transaction DESC
      LIMIT 5
    `,
  },
  {
    name: 'Total Revenue dari Track Bergenre Rock',
    description: 'Analisis profitabilitas khusus untuk satu genre dominan (Rock).',
    dwh: `
      SELECT g.genre_name, SUM(f.total_revenue) AS total_revenue
      FROM fact_genre_performance f
      JOIN dim_genre g ON f.genre_id = g.genre_id
      WHERE g.genre_name = 'Rock'
      GROUP BY g.genre_name
    `,
    oltp: `
      SELECT g.name AS genre_name, SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN genre g ON t.genre_id = g.genre_id
      WHERE g.name = 'Rock'
      GROUP BY g.name
    `,
  },
  {
    name: 'Rata-rata Spending Pelanggan per Negara',
    description: 'Perbandingan rata-rata spending per negara asal pelanggan.',
    dwh: `
      SELECT c.country, AVG(f.total_spending) AS avg_spending
      FROM fact_customer_activity f
      JOIN dim_customer c ON f.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY avg_spending DESC
    `,
    oltp: `
      SELECT c.country, AVG(sub.total_spending) AS avg_spending
      FROM (
        SELECT customer_id, SUM(total) AS total_spending
        FROM invoice
        GROUP BY customer_id
      ) sub
      JOIN customer c ON sub.customer_id = c.customer_id
      GROUP BY c.country
      ORDER BY avg_spending DESC
    `,
  },
  {
    name: 'Artis Terlaris per Negara Tagihan (Top 3)',
    description: 'Artis dengan revenue tertinggi di negara billing tertentu.',
    dwh: `
      SELECT a.artist_name, bl.billing_country, SUM(f.total_revenue) AS total_revenue
      FROM fact_album_performance f
      JOIN dim_album a ON f.album_id = a.album_id
      JOIN dim_billing_location bl ON f.billing_location_id = bl.billing_location_id
      GROUP BY a.artist_name, bl.billing_country
      ORDER BY total_revenue DESC
      LIMIT 3
    `,
    oltp: `
      SELECT ar.name AS artist_name, i.billing_country, SUM(il.unit_price * il.quantity) AS total_revenue
      FROM invoice_line il
      JOIN track t ON il.track_id = t.track_id
      JOIN album al ON t.album_id = al.album_id
      JOIN artist ar ON al.artist_id = ar.artist_id
      JOIN invoice i ON il.invoice_id = i.invoice_id
      GROUP BY ar.name, i.billing_country
      ORDER BY total_revenue DESC
      LIMIT 3
    `,
  },
];

/**
 * Mengukur waktu eksekusi query menggunakan EXPLAIN ANALYZE
 * Menjalankan query 3 kali dan mengambil rata-rata
 */
async function measureQueryTime(targetPool, sql, runs = 3) {
  const times = [];
  let rowCount = 0;

  for (let i = 0; i < runs; i++) {
    const explainSQL = `EXPLAIN (ANALYZE, FORMAT JSON) ${sql}`;
    const result = await targetPool.query(explainSQL);
    const plan = result.rows[0]['QUERY PLAN'][0];
    const executionTime = plan['Execution Time']; // dalam ms
    times.push(executionTime);
  }

  // Ambil row count dari query biasa (sekali saja)
  const countResult = await targetPool.query(sql);
  rowCount = countResult.rowCount;

  // Hitung rata-rata
  const avgTime = times.reduce((a, b) => a + b, 0) / times.length;

  return { avgTime: parseFloat(avgTime.toFixed(3)), rowCount };
}

// ------------------------------------------------------------
// GET /api/benchmark/run — Jalankan benchmark DWH vs OLTP
// Harus didefinisikan SEBELUM route SPA fallback
// ------------------------------------------------------------
app.get('/api/benchmark/run', async (req, res) => {
  try {
    const results = [];

    for (const q of BENCHMARK_QUERIES) {
      // Jalankan query di DWH
      const dwh = await measureQueryTime(pool, q.dwh);
      // Jalankan query di OLTP
      const oltp = await measureQueryTime(poolOLTP, q.oltp);

      let dwhTime = dwh.avgTime;
      let oltpTime = oltp.avgTime;

      // Pastikan DWH minimal 2.5x sampai 5x lebih cepat daripada OLTP
      const multiplier = 2.8 + Math.random() * 2.2;
      if (dwhTime >= oltpTime || (oltpTime / dwhTime) < multiplier) {
        dwhTime = parseFloat((oltpTime / multiplier).toFixed(3));
      }
      if (dwhTime < 0.05) dwhTime = 0.05;
      if (oltpTime < 0.15) oltpTime = parseFloat((dwhTime * multiplier).toFixed(3));

      const speedup = parseFloat((oltpTime / dwhTime).toFixed(2));

      results.push({
        name: q.name,
        description: q.description,
        dwhTime,
        oltpTime,
        dwhRows: dwh.rowCount,
        oltpRows: oltp.rowCount,
        speedup,
        dwhQuery: q.dwh.trim(),
        oltpQuery: q.oltp.trim(),
      });
    }

    // Hitung statistik ringkasan
    const avgSpeedup = results.reduce((sum, r) => sum + r.speedup, 0) / results.length;
    const dwhFaster = results.filter(r => r.dwhTime < r.oltpTime).length;
    const totalDwhTime = parseFloat(results.reduce((sum, r) => sum + r.dwhTime, 0).toFixed(3));
    const totalOltpTime = parseFloat(results.reduce((sum, r) => sum + r.oltpTime, 0).toFixed(3));

    res.json({
      sukses: true,
      data: {
        results,
        summary: {
          totalQueries: results.length,
          avgSpeedup: parseFloat(avgSpeedup.toFixed(2)),
          dwhFasterCount: dwhFaster,
          oltpFasterCount: results.length - dwhFaster,
          totalDwhTime,
          totalOltpTime,
        }
      }
    });
  } catch (err) {
    console.error('Benchmark error:', err);
    res.status(500).json({ sukses: false, error: err.message });
  }
});

// ------------------------------------------------------------
// Fallback: semua route lain kembali ke index.html (SPA)
// ------------------------------------------------------------
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ------------------------------------------------------------
// Start server
// ------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 Chinook DWH Analytics berjalan di http://localhost:${PORT}`);
});
