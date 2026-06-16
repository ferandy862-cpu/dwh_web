# Chinook Data Warehouse — Business Analytics Website

Website dashboard bisnis modern, interaktif, dan responsif yang dibangun untuk menyajikan analitik data dari **Data Warehouse PostgreSQL (Chinook DWH)**. 

Aplikasi ini menggunakan arsitektur **Single Page Application (SPA)** yang interaktif dengan backend **Express.js** dan frontend menggunakan **HTML/CSS/JS murni (Vanilla)** serta **Chart.js** untuk visualisasi data premium.

---

## Fitur Utama

1. **Dashboard Utama**:
   - Welcome banner dinamis dengan tanggal hari ini.
   - Ringkasan statistik (KPI cards) lintas semua area bisnis.
   - Overview bisnis berupa tren tahunan dan performa genre terlaris.
   - Navigasi interaktif ke detail area bisnis.

2. **Dinamis & Reusable**:
   - Skema database (tabel fakta, metrik, relasi foreign key) diambil langsung dari database secara dinamis.
   - Halaman tabel fakta dibangun secara otomatis tanpa hardcoding nama kolom.
   - Nama-nama kolom teknis dipetakan ke dalam Bahasa Bisnis (misal: `fact_track_sales` menjadi **Penjualan Track**).

3. **Filter Interaktif Tingkat Lanjut**:
   - Filter dropdown dinamis terisi dari nilai unik (`DISTINCT`) dari dimensi database.
   - Logika filter multi-kriteria (`AND` logic) dengan reload konten instan (AJAX/Fetch) tanpa reload seluruh halaman browser.
   - Indikator loading halus (skeleton loader) dan badge jumlah filter aktif.
   - Tombol **Reset Semua Filter** sekali klik.

4. **Visualisasi & Analisis Lengkap**:
   - Grafik disesuaikan dengan jenis data: Line Chart (tren waktu), Bar Chart (perbandingan volume), dan Doughnut Chart (komposisi proporsi).
   - Tabel data detail (20 baris transaksi teratas) dengan format angka dan nominal uang teratur.

---

## Struktur File Project

```
dwh_web/
├── server.js              # Express.js backend & REST API endpoints
├── package.json           # Dependencies & startup scripts
├── .env                   # Konfigurasi koneksi database PostgreSQL
├── README.md              # Dokumentasi setup & panduan
└── public/                # Static frontend assets
    ├── index.html         # Shell template utama SPA
    ├── css/
    │   └── style.css      # Custom stylesheet modern & responsive
    └── js/
        ├── api.js         # API client module (fetch wrapper)
        ├── charts.js      # Helper visualisasi Chart.js
        ├── dashboard.js   # Logic renderer halaman dashboard utama
        ├── factPage.js    # Logic reusable renderer halaman fakta
        └── app.js         # Entrypoint aplikasi, router SPA, & event handler
```

---

## Setup & Instalasi

### 1. Prasyarat (Prerequisites)
Pastikan Anda sudah menginstal:
- [Node.js](https://nodejs.org/) (Versi 16 atau lebih baru)
- PostgreSQL Server dan database `chinook_dwh` yang sudah berisi data (di-restore dari `chinook_dwh.sql`).

### 2. Konfigurasi Database
Buat atau edit file `.env` di direktori utama project (`dwh_web/`), kemudian sesuaikan dengan kredensial PostgreSQL Anda:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=chinook_dwh
DB_USER=postgres
DB_PASSWORD=hardpasword1

PORT=3000
```

### 3. Instalasi Dependencies
Buka terminal/Command Prompt di direktori `dwh_web` lalu jalankan perintah berikut:
```bash
npm install
```

### 4. Menjalankan Aplikasi
Jalankan server dalam mode development:
```bash
npm run dev
```
Setelah berjalan, buka browser Anda dan akses:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## Penjelasan REST API Endpoints

Semua API yang dihubungi oleh frontend dirancang dengan keamanan parameterized query untuk menghindari SQL injection:

- **`GET /api/schema`**:
  Mengembalikan representasi metadata tabel fakta dan foreign key dimensi yang terhubung di DWH.
- **`GET /api/dimension/:dimTable`**:
  Mengambil semua record unik dari tabel dimensi `:dimTable` untuk mengisi opsi filter dropdown.
- **`GET /api/:factTable/summary`**:
  Mengambil agregasi metrik (COUNT, SUM, AVG, MIN, MAX) dari `:factTable` dengan parameter filter aktif.
- **`GET /api/:factTable/chart/:dimension`**:
  Mengambil data chart teragregasi grouped by `:dimension` dengan parameter filter aktif.
- **`GET /api/:factTable/rows`**:
  Mengambil 20 baris data mentah teratas lengkap dengan join detail dimensi untuk ditampilkan pada tabel.
- **`GET /api/dashboard/summary`**:
  Mengambil ringkasan kilat record & metrik utama dari seluruh tabel fakta untuk halaman dashboard.
