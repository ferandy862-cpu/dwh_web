// ============================================================
// factPage.js — Template Halaman Fakta (reusable untuk 5 fakta)
// Setiap halaman fakta menampilkan: KPI, Filter, Grafik, Tabel
// ============================================================

/**
 * Konfigurasi grafik per halaman fakta
 * Menentukan dimensi yang digunakan, tipe chart, dan label
 * locationContext: keterangan sumber data lokasi
 */
const FACT_CHART_CONFIG = {
  // ── fact_track_sales ──────────────────────────────────────
  // Urutan: Revenue charts → Quantity charts
  fact_track_sales: {
    charts: [
      // --- Revenue ---
      { dim: 'year_month', type: 'line', label: 'Revenue per Bulan', metric: 'total_revenue', icon: '📈' },
      { dim: 'quarter', type: 'bar', label: 'Revenue per Kuartal', metric: 'total_revenue', icon: '📅' },
      { dim: 'year', type: 'bar', label: 'Revenue per Tahun', metric: 'total_revenue', icon: '📆' },
      { dim: 'track_name', type: 'horizontalBar', label: 'Top 5 Track Terlaris (Revenue)', metric: 'total_revenue', icon: '🏆', limit: 5 },
      { dim: 'media_type_name', type: 'doughnut', label: 'Distribusi Revenue per Tipe Media', metric: 'total_revenue', icon: '🎞️' },
      { dim: 'customer_country', type: 'doughnut', label: 'Revenue per Negara Pelanggan - Top 5', metric: 'total_revenue', icon: '🗺️', limit: 5,
        locationContext: '📍 Berdasarkan negara tempat tinggal pelanggan (customer address)' },
      { dim: 'billing_city', type: 'horizontalBar', label: 'Top 5 Kota Tagihan (Revenue)', metric: 'total_revenue', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota pada alamat tagihan (billing address)' },
      { dim: 'customer_city', type: 'horizontalBar', label: 'Top 5 Kota Pelanggan (Revenue)', metric: 'total_revenue', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota tempat tinggal pelanggan (customer address)' },
      { dim: 'customer_company', type: 'doughnut', label: 'Distribusi Company vs Individual (Revenue)', metric: 'total_revenue', icon: '👥' },
      // --- Quantity ---
      { dim: 'year_month', type: 'line', label: 'Total Track Terjual per Bulan (Unit)', metric: 'quantity', icon: '🎵' },
      { dim: 'year', type: 'bar', label: 'Total Track Terjual per Tahun (Unit)', metric: 'quantity', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Total Track Terjual per Kuartal (Unit)', metric: 'quantity', icon: '📅' },
      { dim: 'track_name', type: 'horizontalBar', label: 'Top 5 Track Terjual (Unit)', metric: 'quantity', icon: '🔥', limit: 5 },
      { dim: 'billing_country', type: 'doughnut', label: 'Penjualan per Negara Tagihan - Top 5', metric: 'quantity', icon: '🌍', limit: 5,
        locationContext: '📍 Berdasarkan alamat tagihan (billing address) pelanggan' },
      { dim: 'full_name_customer', type: 'horizontalBar', label: 'Top 5 Pelanggan (Unit Track)', metric: 'quantity', icon: '👥', limit: 5 },
      { dim: 'media_type_name', type: 'bar', label: 'Perbandingan Unit per Tipe Media', metric: 'quantity', icon: '🎞️' },
    ],
    filters: [
      { key: 'track_id', label: 'Track', source: 'dim_track', valueCol: 'track_id', labelCol: 'track_name' },
      { key: 'media_type_name', label: 'Tipe Media', source: 'dim_track', valueCol: 'media_type_name', labelCol: 'media_type_name' },
      { key: 'customer_id', label: 'Pelanggan', source: 'dim_customer', valueCol: 'customer_id', labelCol: 'full_name' },
      { key: 'customer_country', label: 'Negara Pelanggan', source: 'dim_customer', valueCol: 'country', labelCol: 'country' },
      { key: 'customer_city', label: 'Kota Pelanggan', source: 'dim_customer', valueCol: 'city', labelCol: 'city' },
      { key: 'date_range', label: 'Rentang Tanggal', type: 'daterange' },
      { key: 'quarter', label: 'Kuartal', source: 'dim_date', valueCol: 'quarter', labelCol: 'quarter' },
      { key: 'billing_country', label: 'Negara Tagihan', source: 'dim_billing_location', valueCol: 'billing_country', labelCol: 'billing_country' },
      { key: 'billing_city', label: 'Kota Tagihan', source: 'dim_billing_location', valueCol: 'billing_city', labelCol: 'billing_city' },
    ],
  },

  // ── fact_album_performance ──────────────────────────────────────
  // Urutan: Revenue charts → Tracks Sold charts
  fact_album_performance: {
    charts: [
      // --- Revenue ---
      { dim: 'year_month', type: 'line', label: 'Revenue per Bulan', metric: 'total_revenue', icon: '📈' },
      { dim: 'quarter', type: 'bar', label: 'Revenue per Kuartal', metric: 'total_revenue', icon: '📅' },
      { dim: 'year', type: 'bar', label: 'Revenue per Tahun', metric: 'total_revenue', icon: '📆' },
      { dim: 'album_title', type: 'horizontalBar', label: 'Top 5 Album Terlaris (Revenue)', metric: 'total_revenue', icon: '🏆', limit: 5 },
      { dim: 'artist_name', type: 'doughnut', label: 'Revenue per Artis - Top 5', metric: 'total_revenue', icon: '🎤', limit: 5 },
      { dim: 'billing_city', type: 'horizontalBar', label: 'Top 5 Kota Tagihan (Revenue)', metric: 'total_revenue', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota pada alamat tagihan (billing address)' },
      // --- Tracks Sold ---
      { dim: 'year_month', type: 'line', label: 'Track Terjual per Bulan (Unit)', metric: 'tracks_sold', icon: '📈' },
      { dim: 'year', type: 'bar', label: 'Track Terjual per Tahun (Unit)', metric: 'tracks_sold', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Track Terjual per Kuartal (Unit)', metric: 'tracks_sold', icon: '📅' },
      { dim: 'album_title', type: 'horizontalBar', label: 'Top 5 Album (Track Terjual)', metric: 'tracks_sold', icon: '🔥', limit: 5 },
      { dim: 'artist_name', type: 'horizontalBar', label: 'Top 5 Artis (Track Terjual)', metric: 'tracks_sold', icon: '🎙️', limit: 5 },
      { dim: 'billing_country', type: 'doughnut', label: 'Penjualan per Negara Tagihan (Track) - Top 5', metric: 'tracks_sold', icon: '🌍', limit: 5,
        locationContext: '📍 Berdasarkan alamat tagihan (billing address) pelanggan' },
    ],
    filters: [
      { key: 'album_id', label: 'Album', source: 'dim_album', valueCol: 'album_id', labelCol: 'album_title' },
      { key: 'artist_name', label: 'Artis', source: 'dim_album', valueCol: 'artist_name', labelCol: 'artist_name' },
      { key: 'date_range', label: 'Rentang Tanggal', type: 'daterange' },
      { key: 'quarter', label: 'Kuartal', source: 'dim_date', valueCol: 'quarter', labelCol: 'quarter' },
      { key: 'billing_country', label: 'Negara Tagihan', source: 'dim_billing_location', valueCol: 'billing_country', labelCol: 'billing_country' },
      { key: 'billing_city', label: 'Kota Tagihan', source: 'dim_billing_location', valueCol: 'billing_city', labelCol: 'billing_city' },
    ],
  },

  // ── fact_customer_activity ────────────────────────────────
  // Urutan: Spending charts → Transaction charts
  fact_customer_activity: {
    charts: [
      // --- Spending ---
      { dim: 'year_month', type: 'line', label: 'Spending per Bulan', metric: 'total_spending', icon: '📈' },
      { dim: 'year', type: 'bar', label: 'Spending per Tahun', metric: 'total_spending', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Spending per Kuartal', metric: 'total_spending', icon: '📅' },
      { dim: 'full_name_customer', type: 'horizontalBar', label: 'Top 5 Pelanggan (Spending)', metric: 'total_spending', icon: '🏆', limit: 5 },
      { dim: 'customer_country', type: 'doughnut', label: 'Spending per Negara Pelanggan - Top 5', metric: 'total_spending', icon: '🌍', limit: 5,
        locationContext: '📍 Berdasarkan negara tempat tinggal pelanggan (customer address)' },
      { dim: 'billing_country', type: 'doughnut', label: 'Spending per Negara Tagihan - Top 5', metric: 'total_spending', icon: '🌐', limit: 5,
        locationContext: '📍 Berdasarkan alamat tagihan (billing address) pelanggan' },
      { dim: 'billing_city', type: 'horizontalBar', label: 'Top 5 Kota Tagihan (Spending)', metric: 'total_spending', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota pada alamat tagihan (billing address)' },
      { dim: 'customer_city', type: 'horizontalBar', label: 'Top 5 Kota Pelanggan (Spending)', metric: 'total_spending', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota tempat tinggal pelanggan (customer address)' },
      { dim: 'customer_company', type: 'bar', label: 'Analisis Company vs Individual', metric: 'total_spending', icon: '👥' },
      // --- Transaction ---
      { dim: 'year_month', type: 'line', label: 'Transaksi per Bulan', metric: 'total_transaction', icon: '💳' },
      { dim: 'year', type: 'bar', label: 'Transaksi per Tahun', metric: 'total_transaction', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Transaksi per Kuartal', metric: 'total_transaction', icon: '📅' },
      { dim: 'full_name_customer', type: 'horizontalBar', label: 'Top 5 Pelanggan (Jumlah Transaksi)', metric: 'total_transaction', icon: '🔥', limit: 5 },
    ],
    filters: [
      { key: 'customer_id', label: 'Pelanggan', source: 'dim_customer', valueCol: 'customer_id', labelCol: 'full_name' },
      { key: 'customer_country', label: 'Negara Pelanggan', source: 'dim_customer', valueCol: 'country', labelCol: 'country' },
      { key: 'customer_city', label: 'Kota Pelanggan', source: 'dim_customer', valueCol: 'city', labelCol: 'city' },
      { key: 'date_range', label: 'Rentang Tanggal', type: 'daterange' },
      { key: 'quarter', label: 'Kuartal', source: 'dim_date', valueCol: 'quarter', labelCol: 'quarter' },
      { key: 'billing_country', label: 'Negara Tagihan', source: 'dim_billing_location', valueCol: 'billing_country', labelCol: 'billing_country' },
      { key: 'billing_city', label: 'Kota Tagihan', source: 'dim_billing_location', valueCol: 'billing_city', labelCol: 'billing_city' },
    ],
  },

  // ── fact_employee_performance ─────────────────────────────
  // Urutan: Revenue charts → Transaction charts
  // DIHAPUS: Revenue per Jabatan Karyawan
  fact_employee_performance: {
    charts: [
      // --- Revenue ---
      { dim: 'year_month', type: 'line', label: 'Revenue per Bulan', metric: 'total_revenue', icon: '📈' },
      { dim: 'year', type: 'bar', label: 'Revenue per Tahun', metric: 'total_revenue', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Revenue per Kuartal', metric: 'total_revenue', icon: '📅' },
      { dim: 'full_name_employee', type: 'horizontalBar', label: 'Revenue per Karyawan', metric: 'total_revenue', icon: '👨‍💼' },
      { dim: 'billing_country', type: 'doughnut', label: 'Revenue per Negara Tagihan - Top 5', metric: 'total_revenue', icon: '🌍', limit: 5,
        locationContext: '📍 Berdasarkan alamat tagihan (billing address) pelanggan yang ditangani karyawan' },
      { dim: 'billing_city', type: 'horizontalBar', label: 'Top 5 Kota Tagihan (Revenue)', metric: 'total_revenue', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota pada alamat tagihan (billing address)' },
      { dim: 'employee_city', type: 'doughnut', label: 'Revenue per Kota Karyawan', metric: 'total_revenue', icon: '🏙️' },
      // --- Transaction ---
      { dim: 'year_month', type: 'line', label: 'Kinerja per Bulan (Transaksi)', metric: 'total_transaction', icon: '💳' },
      { dim: 'year', type: 'bar', label: 'Kinerja per Tahun (Transaksi)', metric: 'total_transaction', icon: '📆' },
      { dim: 'quarter', type: 'line', label: 'Kinerja per Kuartal (Transaksi)', metric: 'total_transaction', icon: '📅' },
      { dim: 'full_name_employee', type: 'horizontalBar', label: 'Transaksi per Karyawan', metric: 'total_transaction', icon: '🔥' },
      { dim: 'employee_country', type: 'bar', label: 'Transaksi per Negara Karyawan', metric: 'total_transaction', icon: '🌍' },
    ],
    filters: [
      { key: 'employee_id', label: 'Karyawan', source: 'dim_employee', valueCol: 'employee_id', labelCol: 'full_name' },
      { key: 'employee_city', label: 'Kota Karyawan', source: 'dim_employee', valueCol: 'city', labelCol: 'city' },
      { key: 'employee_country', label: 'Negara Karyawan', source: 'dim_employee', valueCol: 'country', labelCol: 'country' },
      { key: 'date_range', label: 'Rentang Tanggal', type: 'daterange' },
      { key: 'quarter', label: 'Kuartal', source: 'dim_date', valueCol: 'quarter', labelCol: 'quarter' },
      { key: 'billing_country', label: 'Negara Tagihan', source: 'dim_billing_location', valueCol: 'billing_country', labelCol: 'billing_country' },
      { key: 'billing_city', label: 'Kota Tagihan', source: 'dim_billing_location', valueCol: 'billing_city', labelCol: 'billing_city' },
    ],

  },

  // ── fact_genre_performance ────────────────────────────────
  // Urutan: Revenue charts → Quantity charts
  // DIHAPUS: Track Terjual per Bulan, Revenue per State Tagihan - Top 5
  fact_genre_performance: {
    charts: [
      // --- Revenue ---
      { dim: 'year_month', type: 'line', label: 'Revenue per Bulan', metric: 'total_revenue', icon: '📈' },
      { dim: 'year', type: 'bar', label: 'Revenue per Tahun', metric: 'total_revenue', icon: '📆' },
      { dim: 'quarter', type: 'bar', label: 'Revenue per Kuartal', metric: 'total_revenue', icon: '📅' },
      { dim: 'genre_name', type: 'horizontalBar', label: 'Top 5 Genre (Revenue)', metric: 'total_revenue', icon: '🎸', limit: 5 },
      { dim: 'billing_country', type: 'doughnut', label: 'Revenue per Negara Tagihan - Top 5', metric: 'total_revenue', icon: '🌍', limit: 5,
        locationContext: '📍 Berdasarkan alamat tagihan (billing address) pelanggan' },
      { dim: 'billing_city', type: 'horizontalBar', label: 'Top 5 Kota Tagihan (Penjualan Genre)', metric: 'total_revenue', icon: '🏙️', limit: 5,
        locationContext: '📍 Berdasarkan kota pada alamat tagihan (billing address)' },
      // --- Quantity ---
      { dim: 'genre_name', type: 'horizontalBar', label: 'Top 5 Genre Terlaris (Unit)', metric: 'tracks_sold', icon: '🔥', limit: 5 },
      { dim: 'year', type: 'bar', label: 'Tren Penjualan Genre per Tahun (Unit)', metric: 'tracks_sold', icon: '📆' },
      { dim: 'year_month', type: 'line', label: 'Tren Penjualan Genre per Bulan (Unit)', metric: 'tracks_sold', icon: '📈' },
      { dim: 'quarter', type: 'line', label: 'Tren Penjualan Genre per Kuartal (Unit)', metric: 'tracks_sold', icon: '📅' },
    ],
    filters: [
      { key: 'genre_id', label: 'Genre', source: 'dim_genre', valueCol: 'genre_id', labelCol: 'genre_name' },
      { key: 'date_range', label: 'Rentang Tanggal', type: 'daterange' },
      { key: 'quarter', label: 'Kuartal', source: 'dim_date', valueCol: 'quarter', labelCol: 'quarter' },
      { key: 'billing_country', label: 'Negara Tagihan', source: 'dim_billing_location', valueCol: 'billing_country', labelCol: 'billing_country' },
      { key: 'billing_city', label: 'Kota Tagihan', source: 'dim_billing_location', valueCol: 'billing_city', labelCol: 'billing_city' },
    ],
  },
};

// ============================================================
// BI INSIGHT CONFIG — Konfigurasi insight per chart
// Setiap chart memiliki 3 level analisis BI:
//   1. Deskriptif  (🔍) — Apa yang terjadi saat ini?
//   2. Prediktif   (🔮) — Apa yang akan terjadi di masa depan?
//   3. Preskriptif (🎯) — Apa yang harus dilakukan?
// ============================================================
const CHART_INSIGHT_CONFIG = {
  // ─── fact_track_sales ──────────────────────────────────────
  // Urutan: Revenue → Quantity (sesuai FACT_CHART_CONFIG)
  fact_track_sales: [
    // [0] Revenue per Bulan (line)
    {
      descriptive: 'Grafik ini menunjukkan tren revenue bulanan dari penjualan track. Perhatikan pola naik-turun untuk mengidentifikasi bulan-bulan dengan performa terbaik dan terburuk.',
      predictive: 'Berdasarkan pola historis, bulan-bulan berikutnya diperkirakan mengikuti tren yang sama. Jika tren menurun, revenue diprediksi terus turun tanpa intervensi.',
      prescriptive: 'Fokuskan promosi pada bulan-bulan yang biasanya lemah. Pertimbangkan kampanye diskon atau bundling di periode penurunan untuk mendorong penjualan.'
    },
    // [1] Revenue per Kuartal (bar)
    {
      descriptive: 'Performa revenue per kuartal menunjukkan musim bisnis. Identifikasi kuartal terkuat dan terlemah.',
      predictive: 'Pola musiman akan berulang. Q4 biasanya kuat karena periode liburan dan akhir tahun.',
      prescriptive: 'Alokasikan budget marketing lebih besar di kuartal lemah. Manfaatkan momentum kuartal kuat dengan kampanye premium.'
    },
    // [2] Revenue per Tahun (bar)
    {
      descriptive: 'Tren revenue tahunan menunjukkan pertumbuhan bisnis secara keseluruhan dari tahun ke tahun.',
      predictive: 'Jika tren saat ini berlanjut, revenue tahun depan diperkirakan sesuai arah tren (naik/turun/stabil).',
      prescriptive: 'Evaluasi strategi tahunan. Jika revenue menurun, diversifikasi produk atau ekspansi ke pasar baru.'
    },
    // [3] Top 5 Track Terlaris Revenue (horizontalBar)
    {
      descriptive: 'Menampilkan 5 track dengan revenue tertinggi. Track teratas menghasilkan revenue paling besar bagi bisnis.',
      predictive: 'Track-track top cenderung mempertahankan posisinya. Namun, track baru berpotensi menggeser posisi jika menjadi tren.',
      prescriptive: 'Investasikan promosi pada track-track top ini dan pastikan stok/lisensi tetap tersedia. Identifikasi track baru potensial untuk dimasukkan ke rekomendasi.'
    },
    // [4] Distribusi Revenue per Tipe Media (doughnut)
    {
      descriptive: 'Distribusi revenue berdasarkan tipe media (MPEG, AAC, dll). Menunjukkan format media mana yang paling diminati pelanggan.',
      predictive: 'Tipe media digital akan terus mendominasi. Format lossless mungkin tumbuh seiring meningkatnya kualitas audio konsumen.',
      prescriptive: 'Fokus pada tipe media dengan margin tertinggi. Pertimbangkan untuk menawarkan upgrade format premium dengan harga lebih tinggi.'
    },
    // [5] Revenue per Negara Pelanggan (doughnut)
    {
      descriptive: 'Distribusi revenue berdasarkan negara asal pelanggan. Menunjukkan kontribusi tiap pasar terhadap pendapatan.',
      predictive: 'Kontribusi pasar akan bergeser seiring pertumbuhan ekonomi dan penetrasi digital di berbagai negara.',
      prescriptive: 'Perkuat kehadiran di pasar dengan revenue tertinggi. Investasikan di pasar potensial yang menunjukkan pertumbuhan.'
    },
    // [6] Top 5 Kota Tagihan Revenue (horizontalBar)
    {
      descriptive: 'Top 5 kota tagihan berdasarkan revenue. Menunjukkan pusat-pusat urban yang paling banyak menghasilkan pendapatan berdasarkan billing address.',
      predictive: 'Kota-kota besar akan tetap dominan. Urbanisasi akan terus mendorong pertumbuhan di kota-kota ini.',
      prescriptive: 'Targetkan iklan dan promosi di kota-kota top ini. Pertimbangkan event atau kampanye lokal di kota-kota potensial.'
    },
    // [7] Top 5 Kota Pelanggan Revenue (horizontalBar)
    {
      descriptive: 'Menampilkan 5 kota asal pelanggan dengan kontribusi revenue tertinggi. Membantu memetakan demografi pasar utama.',
      predictive: 'Kota-kota dengan tingkat adopsi digital tinggi akan terus mendominasi pasar musik digital.',
      prescriptive: 'Rancang kampanye lokal khusus untuk kota-kota top ini dan lakukan penetrasi pasar pada kota sekitarnya yang masih tertinggal.'
    },
    // [8] Distribusi Company vs Individual Revenue (doughnut)
    {
      descriptive: 'Perbandingan revenue yang dihasilkan oleh akun korporat (memiliki nama perusahaan) vs pelanggan individu.',
      predictive: 'Segmen individu diperkirakan akan tetap menjadi mayoritas mutlak, tetapi korporat dapat memberikan stabilitas volume pembelian lebih tinggi.',
      prescriptive: 'Buat paket khusus korporat (B2B) seperti musik latar untuk bisnis atau kantor guna mendongkrak segmen perusahaan.'
    },
    // [9] Total Track Terjual per Bulan (line)
    {
      descriptive: 'Tren jumlah unit track yang terjual setiap bulan. Pola ini mencerminkan volume transaksi aktual bisnis.',
      predictive: 'Volume penjualan diperkirakan stabil jika tidak ada perubahan strategi. Musim liburan berpotensi meningkatkan volume.',
      prescriptive: 'Tingkatkan volume penjualan dengan paket bundling. Optimalkan harga untuk meningkatkan konversi tanpa mengorbankan revenue.'
    },
    // [10] Total Track Terjual per Tahun (bar)
    {
      descriptive: 'Grafik ini menunjukkan total unit track terjual dari tahun ke tahun.',
      predictive: 'Tren volume penjualan akan mencerminkan laju pertumbuhan ukuran pasar musik digital Anda.',
      prescriptive: 'Jika volume penjualan tahunan menurun, pertimbangkan strategi bundling atau pembaruan lisensi track populer.'
    },
    // [11] Total Track Terjual per Kuartal (bar)
    {
      descriptive: 'Menampilkan volume penjualan track secara kuartalan untuk analisis musiman.',
      predictive: 'Kuartal tertentu (seperti Q4 saat liburan) diproyeksikan akan mencatat volume penjualan track tertinggi.',
      prescriptive: 'Gunakan promosi musiman bertarget untuk mendongkrak penjualan track di kuartal yang historisnya sepi.'
    },
    // [12] Top 5 Track Terjual Unit (horizontalBar)
    {
      descriptive: 'Menampilkan 5 track dengan unit terjual terbanyak. Ini adalah track paling populer berdasarkan kuantitas, bukan revenue.',
      predictive: 'Track populer akan terus diminati, tetapi siklus hidup track bisa menurun seiring waktu dan munculnya rilis baru.',
      prescriptive: 'Buat playlist atau rekomendasi berbasis track-track populer ini. Gunakan sebagai anchor untuk cross-selling track lain.'
    },
    // [11] Penjualan per Negara Tagihan Unit (doughnut)
    {
      descriptive: 'Distribusi penjualan track per negara tagihan. Menunjukkan pasar geografis mana yang paling aktif membeli track berdasarkan billing address.',
      predictive: 'Negara-negara teratas akan tetap mendominasi. Pasar baru dapat muncul dari negara berkembang dengan pertumbuhan internet.',
      prescriptive: 'Fokuskan pemasaran di negara top. Eksplorasi pasar baru dengan promosi lokal dan konten yang disesuaikan budaya.'
    },
    // [12] Top 5 Pelanggan Unit (horizontalBar)
    {
      descriptive: 'Pelanggan dengan pembelian unit track terbanyak. Ini adalah pelanggan paling loyal berdasarkan volume pembelian.',
      predictive: 'Pelanggan loyal cenderung terus membeli, tetapi risiko churn meningkat jika tidak ada engagement berkelanjutan.',
      prescriptive: 'Buat program loyalitas untuk pelanggan top. Kirimkan rekomendasi personal dan early access ke rilis baru.'
    },
    // [13] Perbandingan Unit per Tipe Media (bar)
    {
      descriptive: 'Perbandingan jumlah unit terjual per format media. Melengkapi chart doughnut revenue untuk melihat volume aktual.',
      predictive: 'Format digital mainstream akan terus mendominasi volume penjualan. Format premium akan tetap niche.',
      prescriptive: 'Pastikan format terpopuler selalu tersedia. Evaluasi apakah perlu menambah atau mengurangi dukungan format tertentu.'
    }
  ],

  // ─── fact_album_performance ──────────────────────────────────────
  // Urutan: Revenue → Tracks Sold
  fact_album_performance: [
    // [0] Revenue per Bulan (line)
    {
      descriptive: 'Tren revenue album bulanan menunjukkan performa penjualan album dari waktu ke waktu.',
      predictive: 'Revenue album diperkirakan mengikuti pola musiman. Rilis album baru akan membuat spike di bulan tertentu.',
      prescriptive: 'Jadwalkan rilis album strategis di bulan-bulan yang biasanya lemah untuk meratakan pendapatan.'
    },
    // [1] Revenue per Kuartal (bar)
    {
      descriptive: 'Revenue album per kuartal menunjukkan siklus penjualan tahunan album.',
      predictive: 'Pola kuartalan akan berulang dengan potensi spike saat rilis album besar atau liburan.',
      prescriptive: 'Optimalkan jadwal rilis dan promosi berdasarkan pola kuartalan. Hindari rilis di kuartal jenuh.'
    },
    // [2] Revenue per Tahun (bar)
    {
      descriptive: 'Tren revenue album tahunan menunjukkan kesehatan bisnis album secara keseluruhan.',
      predictive: 'Tren tahunan memberikan gambaran apakah bisnis album bertumbuh, stagnan, atau menurun.',
      prescriptive: 'Jika revenue menurun, diversifikasi ke format baru (vinyl, edisi koleksi). Evaluasi katalog album secara berkala.'
    },
    // [3] Top 5 Album Terlaris Revenue (horizontalBar)
    {
      descriptive: '5 album dengan revenue tertinggi. Album-album ini menjadi pilar pendapatan bisnis.',
      predictive: 'Album klasik akan tetap menghasilkan revenue stabil, sementara album baru bisa mendominasi sementara.',
      prescriptive: 'Promosikan album top secara berkelanjutan. Buat versi remaster atau deluxe edition untuk mendorong penjualan ulang.'
    },
    // [4] Revenue per Artis (doughnut)
    {
      descriptive: 'Kontribusi revenue per artis. Menunjukkan artis mana yang paling bernilai bagi bisnis.',
      predictive: 'Artis top akan terus mendominasi, tetapi artis emerging bisa naik peringkat dengan promosi tepat.',
      prescriptive: 'Jalin kemitraan eksklusif dengan artis top. Investasikan dalam discovery dan promosi artis baru yang potensial.'
    },
    // [5] Top 5 Kota Tagihan Revenue (horizontalBar)
    {
      descriptive: 'Top 5 kota tagihan berdasarkan revenue album. Pusat penjualan album terkonsentrasi di kota-kota ini berdasarkan billing address.',
      predictive: 'Kota-kota ini akan tetap menjadi pusat penjualan utama dengan pertumbuhan stabil.',
      prescriptive: 'Pertimbangkan pop-up store atau event promosi album di kota-kota top ini untuk meningkatkan engagement.'
    },
    // [6] Track Terjual per Bulan (line)
    {
      descriptive: 'Volume track terjual dari album per bulan menunjukkan popularitas album dari waktu ke waktu.',
      predictive: 'Volume penjualan track akan bervariasi sesuai jadwal rilis dan tren musik. Prediksi bergantung pada lineup rilis.',
      prescriptive: 'Sesuaikan inventori dengan prediksi demand. Tawarkan pre-order untuk album yang dinanti.'
    },
    // [7] Track Terjual per Tahun (bar)
    {
      descriptive: 'Menampilkan tren total unit track album yang terjual setiap tahun.',
      predictive: 'Perubahan volume penjualan tahunan dapat mengindikasikan pergeseran minat dari pembelian album penuh ke single track.',
      prescriptive: 'Jika penjualan unit album melambat, tawarkan diskon pembelian album penuh untuk mendorong volume penjualan.'
    },
    // [8] Track Terjual per Kuartal (bar)
    {
      descriptive: 'Menampilkan volume penjualan track album per kuartal.',
      predictive: 'Fluktuasi penjualan per kuartal dipengaruhi oleh tanggal rilis album besar sepanjang tahun.',
      prescriptive: 'Jadwalkan kampanye rilis album baru dan promosi diskon di kuartal-kuartal yang memiliki historis volume penjualan track rendah.'
    },
    // [9] Top 5 Album Track Terjual (horizontalBar)
    {
      descriptive: '5 album dengan track terjual terbanyak. Ini adalah album paling populer di kalangan pelanggan.',
      predictive: 'Album populer akan tetap diminati tetapi dengan volume menurun. Album baru berpotensi masuk daftar.',
      prescriptive: 'Gunakan album populer sebagai gateway untuk memperkenalkan album lain dari artis yang sama.'
    },
    // [8] Top 5 Artis Track Terjual (horizontalBar)
    {
      descriptive: 'Top 5 artis berdasarkan track album terjual. Melengkapi chart revenue per artis untuk insight volume.',
      predictive: 'Artis dengan basis fans besar akan mempertahankan volume tinggi. Artis baru bisa masuk jika viral.',
      prescriptive: 'Bandingkan ranking revenue vs track per artis untuk identifikasi artis dengan harga jual tinggi vs volume tinggi.'
    },
    // [9] Penjualan per Negara Tagihan Track (doughnut)
    {
      descriptive: 'Distribusi penjualan track album per negara tagihan menunjukkan pasar utama untuk album berdasarkan billing address.',
      predictive: 'Negara-negara dengan basis penggemar musik besar akan tetap mendominasi penjualan album.',
      prescriptive: 'Lokalkan marketing album sesuai selera musik tiap negara. Buat bundling album yang sesuai preferensi regional.'
    }
  ],

  // ─── fact_customer_activity ────────────────────────────────
  // Urutan: Spending → Transaction
  fact_customer_activity: [
    // [0] Spending per Bulan (line)
    {
      descriptive: 'Tren spending pelanggan per bulan. Menunjukkan seberapa banyak uang yang dihabiskan pelanggan dari waktu ke waktu.',
      predictive: 'Spending diperkirakan mengikuti pola historis. Kenaikan spending bisa terjadi saat promosi atau rilis baru.',
      prescriptive: 'Tingkatkan spending rata-rata dengan upselling dan cross-selling. Tawarkan paket premium dengan value lebih.'
    },
    // [1] Spending per Tahun (bar)
    {
      descriptive: 'Spending tahunan menunjukkan tren jangka panjang daya beli dan loyalitas pelanggan.',
      predictive: 'Tren spending tahunan memberikan indikasi arah bisnis. Penurunan konsisten perlu tindakan korektif.',
      prescriptive: 'Lakukan survey kepuasan pelanggan untuk memahami penurunan spending. Sesuaikan penawaran dengan feedback.'
    },
    // [2] Spending per Kuartal (bar)
    {
      descriptive: 'Distribusi spending pelanggan berdasarkan kuartal (quarter). Menunjukkan pola musiman pengeluaran pelanggan sepanjang tahun.',
      predictive: 'Pola pengeluaran musiman akan terlihat, dengan lonjakan potensial di kuartal liburan atau akhir tahun.',
      prescriptive: 'Rencanakan kampanye promosi besar pada kuartal dengan spending tinggi, dan buat insentif menarik pada kuartal yang cenderung sepi.'
    },
    // [3] Top 5 Pelanggan Spending (horizontalBar)
    {
      descriptive: '5 pelanggan dengan spending tertinggi. Ini adalah pelanggan VIP yang paling bernilai bagi bisnis.',
      predictive: 'Pelanggan VIP cenderung mempertahankan spending tinggi. Risiko churn perlu dimonitor secara proaktif.',
      prescriptive: 'Buat program VIP eksklusif dengan benefit khusus. Assign relationship manager untuk pelanggan top.'
    },
    // [3] Spending per Negara Pelanggan (doughnut)
    {
      descriptive: 'Distribusi spending per negara pelanggan. Menunjukkan kontribusi tiap negara berdasarkan domisili pelanggan.',
      predictive: 'Negara-negara maju akan tetap dominan. Pasar baru dapat muncul dari kawasan Asia dan Amerika Latin.',
      prescriptive: 'Investasikan dalam customer acquisition di negara-negara baru potensial. Perkuat retensi di pasar utama.'
    },
    // [4] Spending per Negara Tagihan (doughnut)
    {
      descriptive: 'Distribusi spending berdasarkan negara tagihan (billing). Menunjukkan pusat transaksi finansial berdasarkan billing address.',
      predictive: 'Pola spending per negara tagihan akan stabil. Perubahan regulasi payment bisa menggeser distribusi.',
      prescriptive: 'Optimalkan metode pembayaran per negara. Dukung payment lokal populer di masing-masing negara.'
    },
    // [5] Top 5 Kota Tagihan Spending (horizontalBar)
    {
      descriptive: 'Top 5 kota tagihan berdasarkan spending pelanggan. Menunjukkan pusat-pusat urban dengan aktivitas spending tertinggi berdasarkan billing address.',
      predictive: 'Kota-kota ini akan tetap menjadi pusat transaksi utama dengan pertumbuhan seiring urbanisasi.',
      prescriptive: 'Pertimbangkan kemitraan lokal atau event di kota-kota top untuk meningkatkan brand awareness.'
    },
    // [6] Top 5 Kota Pelanggan Spending (horizontalBar)
    {
      descriptive: 'Menampilkan 5 kota domisili pelanggan dengan total pengeluaran tertinggi.',
      predictive: 'Spending di kota-kota utama akan tetap tinggi seiring dengan loyalitas pelanggan di area tersebut.',
      prescriptive: 'Tingkatkan retensi pelanggan di kota-kota utama ini dengan program loyalitas eksklusif.'
    },
    // [7] Analisis Company vs Individual (bar)
    {
      descriptive: 'Perbandingan total pengeluaran belanja antara pelanggan korporat (perusahaan) vs pelanggan individual.',
      predictive: 'Meskipun jumlah akun korporat kecil, rata-rata spending per akun mereka diperkirakan lebih tinggi daripada pelanggan individual.',
      prescriptive: 'Optimalkan onboarding untuk akun korporasi dan sediakan invoice penagihan khusus untuk kebutuhan administratif perusahaan.'
    },
    // [8] Transaksi per Bulan (line)
    {
      descriptive: 'Jumlah transaksi per bulan menunjukkan frekuensi pembelian pelanggan dari waktu ke waktu.',
      predictive: 'Frekuensi transaksi diperkirakan stabil. Peningkatan bisa terjadi dengan promosi dan kemudahan pembayaran.',
      prescriptive: 'Kurangi friction dalam proses checkout. Implementasikan one-click purchase dan rekomendasi otomatis.'
    },
    // [9] Transaksi per Tahun (bar)
    {
      descriptive: 'Menampilkan tren frekuensi transaksi pelanggan secara tahunan.',
      predictive: 'Jika jumlah transaksi tahunan meningkat, ini menunjukkan retensi pelanggan dan aktivitas belanja yang sehat.',
      prescriptive: 'Pertahankan pertumbuhan transaksi dengan program loyalitas berkelanjutan dan promosi musiman.'
    },
    // [10] Transaksi per Kuartal (bar)
    {
      descriptive: 'Transaksi per kuartal menunjukkan pola musiman aktivitas pelanggan sepanjang tahun.',
      predictive: 'Kuartal dengan transaksi tinggi akan berulang. Kuartal lemah memerlukan strategi khusus.',
      prescriptive: 'Rancang kampanye re-engagement di kuartal lemah. Manfaatkan kuartal kuat untuk akuisisi pelanggan baru.'
    },
    // [10] Top 5 Pelanggan Jumlah Transaksi (horizontalBar)
    {
      descriptive: '5 pelanggan dengan transaksi terbanyak. Menunjukkan pelanggan paling aktif berbelanja.',
      predictive: 'Pelanggan aktif akan terus bertransaksi jika pengalaman tetap positif. Penurunan frekuensi bisa indikasi churn.',
      prescriptive: 'Monitor aktivitas pelanggan aktif secara real-time. Kirim notifikasi jika ada penurunan aktivitas signifikan.'
    }
  ],

  // ─── fact_employee_performance ─────────────────────────────
  // Urutan: Revenue → Transaction (tanpa Jabatan Karyawan)
  fact_employee_performance: [
    // [0] Revenue per Bulan (line)
    {
      descriptive: 'Tren revenue bulanan yang dihasilkan oleh tim karyawan. Menunjukkan produktivitas tim dari waktu ke waktu.',
      predictive: 'Revenue tim diperkirakan stabil jika tidak ada perubahan personel. Training bisa meningkatkan produktivitas.',
      prescriptive: 'Identifikasi bulan-bulan lemah dan berikan training atau insentif tambahan. Evaluasi workload distribusi.'
    },
    // [1] Revenue per Tahun (bar)
    {
      descriptive: 'Revenue tahunan per tim menunjukkan tren produktivitas jangka panjang karyawan.',
      predictive: 'Tren tahunan menunjukkan apakah tim semakin produktif atau stagnan. Training berkelanjutan penting.',
      prescriptive: 'Investasikan dalam program pengembangan karyawan. Review dan update KPI tahunan secara berkala.'
    },
    // [2] Revenue per Kuartal (bar)
    {
      descriptive: 'Revenue yang dihasilkan oleh karyawan per kuartal. Membantu melihat pola musiman dari produktivitas penjualan tim.',
      predictive: 'Pola kuartalan akan berulang seiring siklus penjualan tahunan bisnis.',
      prescriptive: 'Rancang target performa dan bonus kuartalan yang dinamis untuk memotivasi tim di setiap siklus penjualan.'
    },
    // [3] Revenue per Karyawan (horizontalBar)
    {
      descriptive: 'Revenue yang dihasilkan masing-masing karyawan. Menunjukkan kontribusi individual terhadap bisnis.',
      predictive: 'Karyawan top akan terus perform baik. Gap performa bisa melebar tanpa program pengembangan.',
      prescriptive: 'Gunakan karyawan top sebagai mentor. Identifikasi best practice mereka dan replikasikan ke seluruh tim.'
    },
    // [3] Revenue per Negara Tagihan (doughnut)
    {
      descriptive: 'Distribusi revenue per negara tagihan pelanggan yang dikelola karyawan. Menunjukkan cakupan geografis tim berdasarkan billing address.',
      predictive: 'Distribusi geografis akan bergeser seiring perubahan assignment dan pertumbuhan pasar.',
      prescriptive: 'Sesuaikan assignment karyawan dengan potensi pasar. Pastikan coverage di negara-negara growth.'
    },
    // [4] Top 5 Kota Tagihan Revenue (horizontalBar)
    {
      descriptive: 'Top 5 kota tagihan berdasarkan revenue yang dikelola karyawan. Menunjukkan efektivitas tim di lokasi tertentu berdasarkan billing address.',
      predictive: 'Performa per kota bergantung pada alokasi sumber daya dan potensi pasar lokal.',
      prescriptive: 'Alokasikan karyawan terbaik ke kota dengan potensi tertinggi. Evaluasi ROI per lokasi secara berkala.'
    },
    // [5] Revenue per Kota Karyawan (doughnut)
    {
      descriptive: 'Menampilkan distribusi revenue yang dihasilkan oleh karyawan berdasarkan kota tempat mereka bertugas.',
      predictive: 'Kota dengan jumlah staff sales terbanyak atau kantor pusat akan mencatat revenue terbesar.',
      prescriptive: 'Lakukan benchmarking kinerja antar kota untuk menyelaraskan best practice penanganan pelanggan.'
    },
    // [6] Transaksi per Bulan (line)
    {
      descriptive: 'Jumlah transaksi per bulan yang ditangani tim. Menunjukkan volume kerja dan efisiensi operasional.',
      predictive: 'Volume transaksi akan meningkat seiring pertumbuhan bisnis. Kapasitas tim perlu dievaluasi.',
      prescriptive: 'Evaluasi rasio karyawan-transaksi. Rekrut tambahan jika beban kerja melebihi kapasitas optimal.'
    },
    // [7] Kinerja per Tahun (Transaksi) (bar)
    {
      descriptive: 'Menampilkan jumlah total transaksi yang ditangani oleh tim karyawan secara tahunan.',
      predictive: 'Membantu memproyeksikan produktivitas jangka panjang dari tim penjualan Anda.',
      prescriptive: 'Gunakan data ini untuk merencanakan kapasitas tim and pembagian target penjualan tahunan.'
    },

    // [8] Kinerja per Kuartal Transaksi (line)
    {
      descriptive: 'Tren kinerja per kuartal menunjukkan konsistensi performa tim sepanjang tahun.',
      predictive: 'Performa kuartalan akan berfluktuasi sesuai musim bisnis. Q1 dan Q4 biasanya berbeda signifikan.',
      prescriptive: 'Set target per kuartal yang realistis berdasarkan historis. Berikan insentif tambahan di kuartal kritis.'
    },
    // [9] Transaksi per Karyawan (horizontalBar)
    {
      descriptive: 'Transaksi per karyawan menunjukkan beban kerja individual. Identifikasi karyawan yang overloaded.',
      predictive: 'Ketidakseimbangan beban kerja bisa menyebabkan burnout dan penurunan performa di masa depan.',
      prescriptive: 'Redistribusi beban kerja secara merata. Pertimbangkan automasi untuk tugas-tugas repetitif.'
    },
    // [9] Transaksi per Negara Karyawan (bar)
    {
      descriptive: 'Menampilkan jumlah transaksi yang berhasil ditangani karyawan berdasarkan negara asal mereka.',
      predictive: 'Negara dengan basis operasional utama akan mengelola volume transaksi terbesar.',
      prescriptive: 'Gunakan data ini untuk penyesuaian alokasi sumber daya staff support agar seimbang dengan beban transaksi per wilayah.'
    }
  ],

  // ─── fact_genre_performance ────────────────────────────────
  // Urutan: Revenue → Quantity (tanpa Track Terjual/Bulan & State Tagihan)
  fact_genre_performance: [
    // [0] Revenue per Bulan (line)
    {
      descriptive: 'Tren revenue genre per bulan. Menunjukkan apakah ada pergeseran preferensi musik pelanggan.',
      predictive: 'Preferensi genre akan bergeser perlahan seiring tren musik global dan viral moment.',
      prescriptive: 'Pantau tren musik global dan sesuaikan katalog. Buat playlist tematik berdasarkan genre trending.'
    },
    // [1] Revenue per Tahun (bar)
    {
      descriptive: 'Revenue genre tahunan menunjukkan tren jangka panjang popularitas and profitabilitas genre.',
      predictive: 'Tren tahunan memberikan gambaran evolusi selera musik. Genre tradisional mungkin perlahan berkurang.',
      prescriptive: 'Diversifikasi portofolio genre. Jangan terlalu bergantung pada satu genre meskipun dominan saat ini.'
    },
    // [2] Revenue per Kuartal (bar)
    {
      descriptive: 'Revenue genre musik per kuartal. Membantu melihat pola musiman dari profitabilitas genre sepanjang tahun.',
      predictive: 'Pola kuartalan akan berulang seiring siklus rilis dan promosi musiman.',
      prescriptive: 'Manfaatkan kuartal tinggi untuk merilis kompilasi album genre tersebut dan tingkatkan promosi.'
    },
    // [3] Top 5 Genre Revenue (horizontalBar)
    {
      descriptive: 'Revenue per genre musik menunjukkan genre mana yang paling menguntungkan secara finansial.',
      predictive: 'Genre populer (Rock, Latin, Metal) akan tetap dominan. Genre niche bisa tumbuh dengan promosi tepat.',
      prescriptive: 'Perluas katalog genre top. Investasikan dalam discovery genre-genre yang sedang naik daun.'
    },
    // [3] Revenue per Negara Tagihan (doughnut)
    {
      descriptive: 'Distribusi revenue genre per negara tagihan. Menunjukkan preferensi genre berbeda di setiap negara berdasarkan billing address.',
      predictive: 'Preferensi regional akan tetap unik. Globalisasi musik bisa membuat beberapa genre lebih universal.',
      prescriptive: 'Sesuaikan rekomendasi genre per negara. Buat kampanye marketing yang relevan secara kultural.'
    },
    // [4] Top 5 Kota Tagihan (horizontalBar)
    {
      descriptive: 'Top 5 kota tagihan penjualan genre menunjukkan di mana genre-genre tertentu paling laku berdasarkan billing address.',
      predictive: 'Kota-kota ini akan tetap menjadi pasar utama genre dengan pertumbuhan mengikuti urbanisasi.',
      prescriptive: 'Buat event musik atau promosi genre-spesifik di kota-kota top. Kolaborasi dengan venue lokal.'
    },
    // [5] Top 5 Genre Terlaris Unit (horizontalBar)
    {
      descriptive: 'Genre terlaris berdasarkan unit menunjukkan genre mana yang paling banyak diminati konsumen berdasarkan volume.',
      predictive: 'Volume penjualan per genre akan stabil dengan variasi musiman. Genre baru bisa emerge secara tiba-tiba.',
      prescriptive: 'Pastikan ketersediaan konten genre populer. Kolaborasi dengan artis genre top untuk konten eksklusif.'
    },
    // [6] Tren Penjualan Genre per Tahun (bar)
    {
      descriptive: 'Grafik ini menampilkan tren tahunan volume penjualan track berdasarkan genre (Unit).',
      predictive: 'Memprediksi apakah genre musik tertentu mengalami pertumbuhan jangka panjang atau penurunan popularitas.',
      prescriptive: 'Prioritaskan perluasan katalog untuk genre-genre yang menunjukkan pertumbuhan konsisten dari tahun ke tahun.'
    },
    // [7] Tren Penjualan Genre per Bulan (line)
    {
      descriptive: 'Menampilkan volume penjualan bulanan track per genre musik secara time series.',
      predictive: 'Mengidentifikasi tren musiman jangka pendek dan mendeteksi lonjakan penjualan genre tertentu secara bulanan.',
      prescriptive: 'Tingkatkan promosi playlist genre tertentu di bulan-bulan yang menunjukkan tren kenaikan volume penjualan.'
    },
    // [8] Tren Penjualan Genre per Kuartal (line)
    {
      descriptive: 'Tren penjualan genre per kuartal menunjukkan siklus tahunan preferensi genre musik.',
      predictive: 'Pola kuartalan akan berulang. Beberapa genre mungkin lebih populer di musim tertentu.',
      prescriptive: 'Sesuaikan promosi genre dengan musim. Misalnya, genre upbeat untuk musim panas.'
    }
  ]
};

// State filter aktif per halaman
let currentFilters = {};
let currentFactTable = '';
// Menyimpan data filter terakhir dari server untuk cascading
let lastFilterOptionsData = {};

/**
 * Render halaman fakta lengkap (KPI + Filter + Charts + Table)
 * @param {string} factTable - Nama tabel fakta
 * @param {object} schema - Metadata schema dari API
 */
async function renderFactPage(factTable, schema) {
  currentFactTable = factTable;
  currentFilters = {};
  const main = document.getElementById('main-content');
  const meta = schema.facts[factTable];
  const config = FACT_CHART_CONFIG[factTable];

  if (!meta || !config) {
    main.innerHTML = `<div class="empty-state"><div class="empty-state-icon">${Icons.get('⚠️')}</div><h3>Halaman tidak ditemukan</h3></div>`;
    return;
  }

  // Render skeleton loading
  main.innerHTML = buildFactPageSkeleton(meta);

  try {
    // Muat filter options via cascading endpoint (tanpa filter = semua opsi)
    const filterOptionsRes = await API.getFilterOptions(factTable, {});
    lastFilterOptionsData = filterOptionsRes.data || {};

    // Build filtersData dari cascading response untuk renderFactPageShell
    const filtersData = config.filters.map(f => {
      if (f.type === 'daterange') {
        return { ...f, values: [] };
      }
      // Konversi dari format cascading {value, label} ke format dimensi row
      const options = lastFilterOptionsData[f.key] || [];
      const values = options.map(opt => {
        const row = {};
        row[f.valueCol] = opt.value;
        row[f.labelCol] = opt.label;
        return row;
      });
      return { ...f, values };
    });

    // Render halaman lengkap dengan shell
    main.innerHTML = buildFactPageShell(factTable, meta, config, filtersData);

    // Pasang event listeners untuk filter
    setupFilterListeners(factTable, config, filtersData);

    // Load data awal (tanpa filter)
    await refreshFactPageData(factTable, meta, config);

  } catch (err) {
    main.innerHTML = `
      <div class="page-top-bar">
        <div class="page-breadcrumb">
          <h2>Analitik</h2>
          <span class="breadcrumb-sep">/</span>
          <span class="breadcrumb-sub">${meta.label}</span>
        </div>
      </div>
      <div class="page-header">
        <h2>${Icons.get(factTable)} ${meta.label}</h2>
      </div>
      <div class="empty-state">
        <div class="empty-state-icon">${Icons.get('⚠️')}</div>
        <h3>Gagal Memuat Data</h3>
        <p>${err.message}</p>
      </div>
    `;
  }
}

/**
 * Bangun skeleton loading untuk halaman fakta
 */
function buildFactPageSkeleton(meta) {
  return `
    <div class="page-top-bar">
      <div class="page-breadcrumb">
        <h2>Analitik</h2>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-sub">${meta.label}</span>
      </div>
    </div>
    <div class="page-header">
      <h2>${Icons.get(currentFactTable)} ${meta.label}</h2>
      <p class="page-subtitle">${meta.description}</p>
    </div>
    <div class="kpi-grid">
      ${Array(5).fill('<div class="skeleton skeleton-kpi"></div>').join('')}
    </div>
    <div class="skeleton skeleton-chart" style="height:60px;margin-bottom:24px"></div>
    <div class="charts-grid">
      ${Array(3).fill('<div class="skeleton skeleton-chart"></div>').join('')}
    </div>
    <div class="skeleton skeleton-table"></div>
  `;
}

/**
 * Bangun shell HTML untuk halaman fakta (header + filter + placeholder)
 */
function buildFactPageShell(factTable, meta, config, filtersData) {
  // Filter bar HTML
  const filterControlsHTML = filtersData.map(f => {
    if (f.type === 'daterange') {
      const fromVal = currentFilters['date_from'] || '';
      const toVal = currentFilters['date_to'] || '';
      return `
        <div class="filter-group date-range-filter-group" style="min-width: 300px; flex: 1.5;">
          <label>${f.label}</label>
          <div class="date-range-container">
            <input type="month" id="filter-date-from" class="date-range-input ${fromVal ? 'active-filter' : ''}" data-filter-key="date_from" value="${escapeHtml(fromVal)}" />
            <span style="color: var(--text-secondary); font-size: 0.85rem;">s.d</span>
            <input type="month" id="filter-date-to" class="date-range-input ${toVal ? 'active-filter' : ''}" data-filter-key="date_to" value="${escapeHtml(toVal)}" />
          </div>
        </div>
      `;
    }

    // Deduplikasi dan sortir nilai unik
    const uniqueVals = getUniqueFilterValues(f.values, f.valueCol, f.labelCol);

    const optionsHTML = uniqueVals.map(v =>
      `<div class="searchable-option" data-value="${escapeHtml(String(v.value))}" data-label="${escapeHtml(String(v.label))}">${escapeHtml(String(v.label))}</div>`
    ).join('');

    return `
      <div class="filter-group">
        <label for="filter-${f.key}">${f.label}</label>
        <div class="searchable-select" id="filter-${f.key}" data-filter-key="${f.key}">
          <div class="searchable-select-trigger" data-placeholder="Semua ${escapeHtml(f.label)}">
            <span class="searchable-select-text">Semua ${escapeHtml(f.label)}</span>
            <span class="searchable-select-arrow">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
          </div>
          <div class="searchable-select-dropdown">
            <div class="searchable-select-search-wrap">
              <input type="text" class="searchable-select-search" placeholder="🔍 Cari ${escapeHtml(f.label)}..." autocomplete="off" />
            </div>
            <div class="searchable-select-options">
              <div class="searchable-option searchable-option-all selected" data-value="" data-label="Semua ${escapeHtml(f.label)}">Semua ${escapeHtml(f.label)}</div>
              ${optionsHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="page-top-bar">
      <div class="page-breadcrumb">
        <h2>Analitik</h2>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-sub">${meta.label}</span>
      </div>
    </div>
    <div class="page-header">
      <h2>${Icons.get(factTable)} ${meta.label}</h2>
      <p class="page-subtitle">${meta.description}</p>
    </div>

    <div id="kpi-container" class="kpi-grid">
      ${Array(5).fill('<div class="skeleton skeleton-kpi"></div>').join('')}
    </div>

    <div class="filter-bar">
      <div class="filter-bar-header">
        <div class="filter-bar-title">
          ${Icons.get('🔍')} Filter Data
          <span class="filter-badge" id="filter-badge">0</span>
        </div>
        <button class="filter-reset-btn" id="filter-reset-btn" onclick="resetAllFilters()">
          Reset Semua Filter
        </button>
      </div>
      <div class="filter-controls">
        ${filterControlsHTML}
      </div>
    </div>

    <div id="charts-container" class="charts-grid">
      ${config.charts.map((c, i) => {
        const insights = (CHART_INSIGHT_CONFIG[factTable] && CHART_INSIGHT_CONFIG[factTable][i]) || null;
        const insightsHTML = insights ? `
          <div class="chart-insights">
            <button class="insights-toggle" onclick="toggleInsights(${i})">
              <span>💡 Analisis Bisnis (BI Insights)</span>
              <span class="toggle-icon">▼</span>
            </button>
            <div class="insights-content" id="insights-content-${i}">
              <div class="insight-item descriptive">
                <div class="insight-label">🔍 Apa yang terjadi saat ini?</div>
                <div class="insight-text">${escapeHtml(insights.descriptive)}</div>
              </div>
              <div class="insight-item predictive">
                <div class="insight-label">🔮 Apa yang akan terjadi di masa depan?</div>
                <div class="insight-text">${escapeHtml(insights.predictive)}</div>
              </div>
              <div class="insight-item prescriptive">
                <div class="insight-label">🎯 Apa yang harus dilakukan?</div>
                <div class="insight-text">${escapeHtml(insights.prescriptive)}</div>
              </div>
            </div>
          </div>
        ` : '';

        // Location context subtitle
        const locationHTML = c.locationContext ? `<div class="chart-location-context">${c.locationContext}</div>` : '';

        return `
          <div class="chart-card">
            <div class="chart-header">
              <div class="chart-title"><span class="chart-icon">${Icons.get(c.icon)}</span> ${c.label}</div>
              <button class="btn-chart-detail" onclick="openChartModal('${factTable}', ${i})">
                <span class="detail-icon">${Icons.get('🔍')}</span>
                <span class="detail-text">Lihat Detail</span>
              </button>
            </div>
            ${locationHTML}
            <div class="chart-container" id="chart-container-${i}">
              <canvas id="fact-chart-${i}"></canvas>
            </div>
            ${insightsHTML}
          </div>
        `;
      }).join('')}
    </div>

    <div id="table-container">
      <div class="skeleton skeleton-table"></div>
    </div>
  `;
}

/**
 * Toggle visibilitas panel Business Intelligence insights
 */
function toggleInsights(index) {
  const content = document.getElementById(`insights-content-${index}`);
  const button = content ? content.previousElementSibling : null;
  if (content && button) {
    const isVisible = content.classList.contains('visible');
    if (isVisible) {
      content.classList.remove('visible');
      button.classList.remove('expanded');
    } else {
      content.classList.add('visible');
      button.classList.add('expanded');
    }
  }
}


/**
 * Memformat string tanggal ISO (contoh: 2023-04-27T17:00:00.000Z) menjadi YYYY-MM-DD
 */
function formatDateString(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  } catch (e) {
    return dateStr;
  }
}

/**
 * Ekstrak nilai unik untuk filter dropdown, deduplikasi
 */
function getUniqueFilterValues(data, valueCol, labelCol) {
  const seen = new Set();
  const result = [];
  for (const row of data) {
    const val = row[valueCol];
    if (val === null || val === undefined || val === '' || seen.has(String(val))) continue;
    seen.add(String(val));
    
    let label = row[labelCol] || val;
    // Format tanggal jika kolom labelnya adalah 'date'
    if (labelCol === 'date' && typeof label === 'string' && label.includes('T')) {
      label = formatDateString(label);
    }
    
    result.push({ value: val, label: label });
  }
  
  // Sortir secara cerdas:
  result.sort((a, b) => {
    // 1. Jika ini filter bulan, sort berdasarkan value (yang merupakan nomor bulan 1-12)
    if (labelCol === 'month_name' || valueCol === 'month') {
      return Number(a.value) - Number(b.value);
    }
    // 2. Jika ini filter tanggal (date), sort secara kronologis
    if (labelCol === 'date') {
      return new Date(a.value) - new Date(b.value);
    }
    // 3. Jika label-nya berupa angka murni (misal tahun), sort secara numerik
    const aNum = Number(a.label);
    const bNum = Number(b.label);
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return aNum - bNum;
    }
    // 4. Pisahkan item huruf vs non-huruf: huruf dulu (A-Z), non-huruf di bawah
    const aStr = String(a.label);
    const bStr = String(b.label);
    const aStartsWithLetter = /^[a-zA-Z]/.test(aStr);
    const bStartsWithLetter = /^[a-zA-Z]/.test(bStr);
    if (aStartsWithLetter && !bStartsWithLetter) return -1;
    if (!aStartsWithLetter && bStartsWithLetter) return 1;
    // 5. Default: sort secara alfabetis berdasarkan label (case-insensitive)
    return aStr.localeCompare(bStr, 'id', { sensitivity: 'base' });
  });
  
  return result;
}

/**
 * Pasang event listener pada semua searchable dropdown filter
 * Setiap perubahan filter memicu refresh data
 */
function setupFilterListeners(factTable, config) {
  const searchableSelects = document.querySelectorAll('.searchable-select');

  searchableSelects.forEach(selectEl => {
    const trigger = selectEl.querySelector('.searchable-select-trigger');
    const dropdown = selectEl.querySelector('.searchable-select-dropdown');
    const searchInput = selectEl.querySelector('.searchable-select-search');
    const optionsContainer = selectEl.querySelector('.searchable-select-options');
    const textSpan = selectEl.querySelector('.searchable-select-text');
    const filterKey = selectEl.dataset.filterKey;

    // Toggle dropdown
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      // Tutup semua dropdown lain
      document.querySelectorAll('.searchable-select.open').forEach(el => {
        if (el !== selectEl) el.classList.remove('open');
      });
      selectEl.classList.toggle('open');
      if (selectEl.classList.contains('open')) {
        searchInput.value = '';
        searchInput.focus();
        // Tampilkan semua opsi saat baru buka
        optionsContainer.querySelectorAll('.searchable-option').forEach(opt => {
          opt.style.display = '';
        });
      }
    });

    // Search filter
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase().trim();
      const options = optionsContainer.querySelectorAll('.searchable-option');
      let visibleCount = 0;
      options.forEach(opt => {
        if (opt.classList.contains('searchable-option-all')) {
          // "Semua ..." selalu tampil jika tidak ada query
          opt.style.display = query ? 'none' : '';
          if (!query) visibleCount++;
          return;
        }
        const label = (opt.dataset.label || '').toLowerCase();
        if (label.startsWith(query)) {
          opt.style.display = '';
          visibleCount++;
        } else {
          opt.style.display = 'none';
        }
      });

      // Tampilkan pesan "tidak ditemukan" jika perlu
      let noResult = optionsContainer.querySelector('.searchable-no-result');
      if (visibleCount === 0) {
        if (!noResult) {
          noResult = document.createElement('div');
          noResult.className = 'searchable-no-result';
          noResult.textContent = 'Tidak ditemukan';
          optionsContainer.appendChild(noResult);
        }
        noResult.style.display = '';
      } else if (noResult) {
        noResult.style.display = 'none';
      }
    });

    // Prevent search input click from closing dropdown
    searchInput.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // Pilih opsi
    optionsContainer.addEventListener('click', (e) => {
      const option = e.target.closest('.searchable-option');
      if (!option) return;
      e.stopPropagation();

      const value = option.dataset.value;
      const label = option.dataset.label;

      // Update visual
      optionsContainer.querySelectorAll('.searchable-option').forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      textSpan.textContent = label;

      // Update state
      if (value) {
        currentFilters[filterKey] = value;
        selectEl.classList.add('active-filter');
      } else {
        delete currentFilters[filterKey];
        selectEl.classList.remove('active-filter');
      }

      // Tutup dropdown
      selectEl.classList.remove('open');

      // Update badge counter
      updateFilterBadge();

      // Refresh cascading filter options + data secara paralel
      const schema = App.schema;
      const meta = schema.facts[factTable];
      refreshFilterOptions(factTable, config);
      refreshFactPageData(factTable, meta, config);
    });
  });

  // Event listener untuk date range inputs
  const dateRangeInputs = document.querySelectorAll('.date-range-input');
  dateRangeInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      const filterKey = e.target.dataset.filterKey;
      const value = e.target.value;

      if (value) {
        currentFilters[filterKey] = value;
        e.target.classList.add('active-filter');
      } else {
        delete currentFilters[filterKey];
        e.target.classList.remove('active-filter');
      }

      updateFilterBadge();
      const schema = App.schema;
      const meta = schema.facts[factTable];
      refreshFilterOptions(factTable, config);
      refreshFactPageData(factTable, meta, config);
    });
  });

  // Tutup dropdown saat klik di luar
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.searchable-select')) {
      document.querySelectorAll('.searchable-select.open').forEach(el => {
        el.classList.remove('open');
      });
    }
  });
}

/**
 * Update badge yang menampilkan jumlah filter aktif
 */
function updateFilterBadge() {
  const badge = document.getElementById('filter-badge');
  const count = Object.keys(currentFilters).length;
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
  }
}

/**
 * Reset semua filter dan refresh data
 */
function resetAllFilters() {
  currentFilters = {};
  const searchableSelects = document.querySelectorAll('.searchable-select');
  searchableSelects.forEach(selectEl => {
    // Reset text to placeholder
    const trigger = selectEl.querySelector('.searchable-select-trigger');
    const textSpan = selectEl.querySelector('.searchable-select-text');
    const placeholder = trigger.dataset.placeholder;
    textSpan.textContent = placeholder;
    selectEl.classList.remove('active-filter', 'open');

    // Reset selected option
    const options = selectEl.querySelectorAll('.searchable-option');
    options.forEach(opt => opt.classList.remove('selected'));
    const allOption = selectEl.querySelector('.searchable-option-all');
    if (allOption) allOption.classList.add('selected');
  });

  // Reset date range inputs
  const dateRangeInputs = document.querySelectorAll('.date-range-input');
  dateRangeInputs.forEach(input => {
    input.value = '';
    input.classList.remove('active-filter');
  });

  updateFilterBadge();

  if (currentFactTable && App.schema) {
    const meta = App.schema.facts[currentFactTable];
    const config = FACT_CHART_CONFIG[currentFactTable];
    // Refresh filter options (kembali ke semua opsi) + refresh data
    refreshFilterOptions(currentFactTable, config);
    refreshFactPageData(currentFactTable, meta, config);
  }
}

/**
 * Refresh opsi filter secara cascading berdasarkan filter yang aktif
 * Memanggil endpoint /api/:factTable/filter-options dengan currentFilters
 * dan memperbarui dropdown options di UI
 */
async function refreshFilterOptions(factTable, config) {
  try {
    const res = await API.getFilterOptions(factTable, currentFilters);
    const optionsData = res.data || {};
    lastFilterOptionsData = optionsData;

    // Update setiap filter dropdown (kecuali daterange)
    config.filters.forEach(filterConfig => {
      if (filterConfig.type === 'daterange') return;

      const filterKey = filterConfig.key;
      const selectEl = document.getElementById(`filter-${filterKey}`);
      if (!selectEl) return;

      const optionsContainer = selectEl.querySelector('.searchable-select-options');
      const textSpan = selectEl.querySelector('.searchable-select-text');
      const trigger = selectEl.querySelector('.searchable-select-trigger');
      if (!optionsContainer || !textSpan || !trigger) return;

      const placeholder = trigger.dataset.placeholder;
      const newOptions = optionsData[filterKey] || [];
      const currentSelectedValue = currentFilters[filterKey];

      // Cek apakah pilihan saat ini masih valid
      let selectionStillValid = false;
      if (currentSelectedValue !== undefined && currentSelectedValue !== null) {
        selectionStillValid = newOptions.some(opt => String(opt.value) === String(currentSelectedValue));
      }

      // Jika pilihan tidak valid lagi, reset filter ini
      if (currentSelectedValue && !selectionStillValid) {
        delete currentFilters[filterKey];
        selectEl.classList.remove('active-filter');
        textSpan.textContent = placeholder;
      }

      // Bangun ulang opsi dropdown
      // Konversi ke format yang dipakai getUniqueFilterValues
      const uniqueVals = newOptions.map(opt => ({ value: opt.value, label: opt.label }));

      // Sort menggunakan logika yang sama
      uniqueVals.sort((a, b) => {
        const aNum = Number(a.label);
        const bNum = Number(b.label);
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
        const aStr = String(a.label);
        const bStr = String(b.label);
        const aStartsWithLetter = /^[a-zA-Z]/.test(aStr);
        const bStartsWithLetter = /^[a-zA-Z]/.test(bStr);
        if (aStartsWithLetter && !bStartsWithLetter) return -1;
        if (!aStartsWithLetter && bStartsWithLetter) return 1;
        return aStr.localeCompare(bStr, 'id', { sensitivity: 'base' });
      });

      const currentActive = currentFilters[filterKey];
      const isAllSelected = !currentActive;

      // Rebuild options HTML
      let optionsHTML = `<div class="searchable-option searchable-option-all ${isAllSelected ? 'selected' : ''}" data-value="" data-label="${escapeHtml(placeholder)}">${escapeHtml(placeholder)}</div>`;

      uniqueVals.forEach(v => {
        const isSelected = currentActive && String(v.value) === String(currentActive);
        optionsHTML += `<div class="searchable-option ${isSelected ? 'selected' : ''}" data-value="${escapeHtml(String(v.value))}" data-label="${escapeHtml(String(v.label))}">${escapeHtml(String(v.label))}</div>`;
      });

      optionsContainer.innerHTML = optionsHTML;

      // Update counter badge (jumlah opsi tersedia)
      // Tambahkan subtle visual feedback bahwa opsi berubah
      selectEl.classList.add('filter-updating');
      setTimeout(() => selectEl.classList.remove('filter-updating'), 300);
    });

    // Update badge setelah ada auto-reset
    updateFilterBadge();

  } catch (err) {
    console.error('Error refreshing filter options:', err);
  }
}

/**
 * Refresh semua data di halaman fakta (KPI + Charts + Table)
 * Dipanggil saat pertama load dan setiap filter berubah
 */
async function refreshFactPageData(factTable, meta, config) {
  try {
    // Fetch semua data secara paralel
    const chartPromises = config.charts.map(c =>
      API.getChartData(factTable, c.dim, { ...currentFilters, metric: c.metric }, c.limit || 20)
    );


    const [kpiRes, rowsRes, ...chartResults] = await Promise.all([
      API.getFactKPI(factTable, currentFilters),
      API.getFactRows(factTable, currentFilters, 50),
      ...chartPromises,
    ]);

    // Render KPI cards (data baru: array of KPI objects)
    renderKPICards(kpiRes.data);

    // Render Charts
    config.charts.forEach((c, i) => {
      const chartData = chartResults[i].data;
      const canvasId = `fact-chart-${i}`;
      const containerId = `chart-container-${i}`;
      const labelKey = chartResults[i].labelCol;
      
      // Kembalikan elemen canvas jika sebelumnya hilang karena empty state
      const container = document.getElementById(containerId);
      if (container && !document.getElementById(canvasId)) {
        container.innerHTML = `<canvas id="${canvasId}"></canvas>`;
      }

      if (!chartData || chartData.length === 0) {
        renderEmptyChart(canvasId, containerId);
        return;
      }

      const labels = chartData.map(r => r[labelKey] || 'N/A');
      const metricKey = c.metric || (meta.measures && meta.measures[meta.measures.length - 1]);
      const values = chartData.map(r => parseFloat(r[metricKey] !== undefined ? r[metricKey] : 0));

      const savedType = localStorage.getItem(`chart_type_pref_${factTable}_${i}`);
      const activeType = savedType || c.type;

      switch (activeType) {
        case 'line':
          createLineChart(canvasId, labels, values, (meta.measureLabels && meta.measureLabels[c.metric]) || c.metric, i);
          break;
        case 'bar':
          createBarChart(canvasId, labels, values, (meta.measureLabels && meta.measureLabels[c.metric]) || c.metric, i);
          break;
        case 'horizontalBar':
          createHorizontalBarChart(canvasId, labels, values, (meta.measureLabels && meta.measureLabels[c.metric]) || c.metric, i);
          break;
        case 'doughnut':
          createDoughnutChart(canvasId, labels, values);
          break;
        case 'pie':
          createDoughnutChart(canvasId, labels, values, true);
          break;
      }
    });

    // Render data table
    renderDataTable(rowsRes.data, meta);

  } catch (err) {
    console.error('Error refreshing fact page data:', err);
  }
}

/**
 * Render KPI cards berdasarkan data summary
 */
function renderKPICards(kpis) {
  const container = document.getElementById('kpi-container');
  if (!container) return;

  if (!kpis || kpis.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>KPI tidak tersedia</p></div>';
    return;
  }

  container.innerHTML = kpis.map(kpi => {
    let displayValue;
    if (kpi.format === 'text') {
      // Top item: tampilkan nama sebagai teks
      displayValue = kpi.value || '—';
    } else if (kpi.format === 'currency') {
      displayValue = formatNumber(kpi.value);
    } else if (kpi.format === 'integer') {
      const num = parseInt(kpi.value);
      displayValue = isNaN(num) ? '—' : num.toLocaleString('id-ID');
    } else {
      displayValue = formatNumber(kpi.value);
    }

    // Untuk KPI top item, tampilkan juga aggValue sebagai sub info
    let subText = kpi.sub || '';
    if (kpi.format === 'text' && kpi.aggValue) {
      const formatted = formatNumber(kpi.aggValue);
      subText = kpi.unit ? `${formatted} ${kpi.unit}` : formatted;
    }

    return `
      <div class="kpi-card ${kpi.format === 'text' ? 'kpi-card-highlight' : ''}">
        <div class="kpi-circle-icon">${Icons.get(kpi.icon || '📊')}</div>
        <div class="kpi-label">${kpi.label}</div>
        <div class="kpi-value ${kpi.format === 'text' ? 'kpi-value-text' : ''}">${displayValue}</div>
        <div class="kpi-sub">${subText}</div>
      </div>
    `;
  }).join('');
}

/**
 * Render tabel data di bagian bawah halaman
 */
function renderDataTable(rows, meta) {
  const container = document.getElementById('table-container');
  if (!container) return;

  if (!rows || rows.length === 0) {
    container.innerHTML = `
      <div class="data-table-container">
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>
          <h3>Tidak Ada Data</h3>
          <p>Coba ubah filter untuk melihat data yang berbeda</p>
        </div>
      </div>
    `;
    return;
  }

  const columns = Object.keys(rows[0]);
  // Buat header yang lebih manusiawi
  const headerLabels = columns.map(col => prettyColumnName(col));

  const theadHTML = headerLabels.map(h => `<th>${h}</th>`).join('');
  const tbodyHTML = rows.map(row =>
    '<tr>' + columns.map(col => {
      let val = row[col];
      const isNum = typeof val === 'number' || (!isNaN(parseFloat(val)) && col.match(/revenue|spending|quantity|transaction|total/i));
      
      // Menghapus format tanggal khusus di frontend karena sudah di-format SQL `TO_CHAR`
      return `<td class="${isNum ? 'numeric' : ''}">${val !== null && val !== undefined ? (isNum ? formatNumber(val) : escapeHtml(String(val))) : '—'}</td>`;
    }).join('') + '</tr>'
  ).join('');

  container.innerHTML = `
    <div class="data-table-container">
      <div class="data-table-header">
        <div class="data-table-title">${Icons.get('clipboard_chart')} Data Detail</div>
        <div class="data-table-info">Menampilkan ${rows.length} baris teratas</div>
      </div>
      <div class="data-table-scroll">
        <table class="data-table">
          <thead><tr>${theadHTML}</tr></thead>
          <tbody>${tbodyHTML}</tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Render empty state ketika chart tidak ada data
 */
function renderEmptyChart(canvasId, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="empty-state" style="padding:40px 10px">
      <div class="empty-state-icon">📭</div>
      <p style="font-size:0.82rem">Tidak ada data untuk ditampilkan</p>
    </div>
  `;
}

/**
 * Konversi nama kolom teknis ke label yang mudah dibaca
 * Contoh: "billing_country" → "Negara Tagihan"
 */
function prettyColumnName(col) {
  const map = {
    track_id: 'ID Track',
    album_id: 'ID Album',
    customer_id: 'ID Pelanggan',
    employee_id: 'ID Karyawan',
    genre_id: 'ID Genre',
    track_name: 'Nama Track',
    media_type_name: 'Tipe Media',
    album_title: 'Judul Album',
    artist_name: 'Artis',
    customer_name: 'Pelanggan',
    customer_country: 'Negara Pelanggan',
    employee_name: 'Karyawan',
    employee_title: 'Jabatan',
    genre_name: 'Genre',
    date: 'Tanggal',
    year: 'Tahun',
    month_name: 'Bulan',
    billing_city: 'Kota Tagihan',
    billing_country: 'Negara Tagihan',
    quantity: 'Jumlah',
    total_revenue: 'Revenue',
    total_spending: 'Total Pengeluaran',
    total_transaction: 'Transaksi',
    full_name: 'Nama Lengkap',
  };
  return map[col] || col.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Escape HTML untuk mencegah XSS
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
