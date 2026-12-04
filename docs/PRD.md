---
title: "Product Requirements Document (PRD)"
subtitle: "Dopy SCM: Sistem Informasi Persediaan dan Peramalan Permintaan, Dopy Coffee Roastery Jember"
---

| | |
|---|---|
| **Produk** | Dopy SCM, Sistem Informasi Persediaan dan Peramalan Permintaan |
| **Studi kasus** | Dopy Coffee Roastery, Kel. Kebonsari, Kec. Sumbersari, Kab. Jember (Jl. Kahuripan 1A DC 5B); pemilik Pradopo Kresnayana, SP. |
| **Mata kuliah** | Supply Chain Management, lanjutan Proposal Analisis SCM (UTS) |
| **Versi dokumen** | 1.1, 4 Desember 2026 (lihat Riwayat perubahan) |
| **Aplikasi demo** | https://scm.tiyoouw.app |

**Disusun oleh Kelompok 3:**

| No | Nama | NIM |
|---|---|---|
| 1 | Rhenata Evrilia Putri | 232410101035 |
| 2 | Dewi Andini Putri | 232410101039 |
| 3 | Nathania Eka Yanuamalia | 232410101065 |
| 4 | Ahimsa Jenar Bramsaifstyo Kusuma | 232410101090 |

---

## 1. Latar Belakang

Kopi memiliki rantai pasok panjang dengan risiko yang berbeda bobotnya di tiap simpul. Pelaku rantai pasok kopi arabika menghadapi risiko produksi, kualitas, harga, dan sumber daya manusia (Baihaqi et al., 2022), dan risiko keberlanjutan kopi Indonesia saling terkait dari hulu ke hilir (Bashiri et al., 2021). Nilai tambah terbesar ada pada pengolahan: pada usaha kopi di Kabupaten Jember mencapai Rp10.158 per kilogram atau 54,40% (Wibowo & Palupi, 2022). Penyangraian karena itu paling menuntut ketelitian dalam menyeimbangkan green bean yang dibeli borongan dengan produk jadi yang umur simpannya pendek.

Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro. Usaha ini menjual green bean, roast bean, dan bubuk langsung ke kafe langganan di Jember dan ke konsumen akhir. Produk diambil sendiri tanpa pengantaran, sehingga risiko terkonsentrasi pada pengadaan bahan baku dan persediaan. Akurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024), dan digitalisasi terbukti menjadi pengungkit kinerja (Tseng et al., 2025).

## 2. Permasalahan

Empat permasalahan yang saling berkaitan (Proposal §1.2 dan §2.3):

1. **Kelebihan persediaan green bean** karena pembelian borongan dilakukan tanpa perhitungan permintaan.
2. **Kekurangan persediaan** saat permintaan naik karena kapasitas sangrai terbatas dan jadwal sangrai ditentukan untung-untungan.
3. **Pencatatan manual tanpa prosedur baku** menimbulkan selisih stok dan membuat FIFO tidak konsisten.
4. **Informasi tersebar** di WhatsApp, buku, dan spreadsheet, sehingga tidak ada satu tempat yang menjawab berapa kilogram green bean harus disangrai dan dibeli.

Akibatnya modal kerja tertahan pada stok yang menua, sementara pesanan tidak terpenuhi saat permintaan memuncak. Karena itu, perbaikan paling awal harus menyentuh pencatatan, bukan pengadaan.

## 3. Tujuan dan Metrik Keberhasilan

### 3.1 Tujuan produk

| # | Tujuan | Kaitan masalah |
|---|---|---|
| T1 | Satu sumber data stok untuk semua SKU (jenis × bentuk × kemasan) per batch | 3, 4 |
| T2 | FIFO otomatis pada produksi dan penjualan | 3 |
| T3 | Ramalan permintaan mingguan SMA-4 yang akurasinya terukur (MAPE) | 1, 2 |
| T4 | Rekomendasi kg sangrai dan kg green bean yang harus dibeli setiap minggu | 1, 2, 4 |
| T5 | Peringatan dini: di bawah reorder point dan batch mendekati kedaluwarsa | 1, 2 |

### 3.2 Metrik keberhasilan

| Metrik | Target | Cara ukur di sistem |
|---|---|---|
| Akurasi ramalan SMA-4 | MAPE < 10% (sangat akurat, Lewis 1982) untuk SKU utama | Menu Peramalan |
| Selisih stok saat opname | < 2% dari stok sistem | Riwayat stock opname |
| Kepatuhan FIFO | 100% transaksi memotong batch tertua lebih dulu | Rincian batch di tiap transaksi |
| Kejadian stok habis | Tidak ada SKU utama di bawah ROP lebih dari 1 minggu | Peringatan dashboard |
| Stok green bean menganggur | Pembelian ≤ kebutuhan rekomendasi + safety stock | Laporan rekomendasi |
| Waktu catat transaksi | ≤ 30 detik per penjualan di ponsel | Uji pengguna |

## 4. Persona dan Peran

| Peran | Persona | Kebutuhan utama | Akses di aplikasi |
|---|---|---|---|
| **Owner** | Pradopo, pemilik dan penyangrai utama | Melihat posisi stok, memutuskan jadwal sangrai dan pembelian, memantau akurasi ramalan dan pemasok | Semua menu |
| **Staf Produksi/Gudang** | Staf yang menerima green bean, menyortir, menyangrai, menggiling, dan mengemas | Mencatat penerimaan dan produksi dengan cepat, tahu batch mana yang dipakai | Dashboard, Penerimaan, Produksi, Stok & Batch, Rekomendasi (lihat), Pemasok |
| **Kasir** | Staf penjualan di toko | Mencatat penjualan ke kafe dan konsumen akhir, cek stok | Dashboard, Penjualan, Stok & Batch (lihat) |

Pelanggan dibagi menjadi dua segmen: **Kafe langganan (B2B)**, yang membeli rutin tiap minggu, dan **Konsumen akhir**, yang datang ke toko. Pemasok terdiri atas tiga pemasok green bean (Arabika, Robusta, Liberika) dan satu pemasok kemasan.

## 5. Ruang Lingkup

### 5.1 Termasuk (in scope)

- Master data: jenis kopi, bentuk produk, ukuran kemasan, harga, pelanggan, pemasok, dan parameter produksi/peramalan (semua dapat diubah).
- Penerimaan green bean per nomor batch, dan penerimaan kemasan (pouch) per ukuran.
- Produksi: sortasi, sangrai, giling, kemas (termasuk green bean yang dikemas langsung).
- Penjualan POS dengan potong stok FIFO otomatis.
- Stok per batch, kartu stok, dan stock opname.
- Peramalan SMA-4 dengan evaluasi MAPE dan kategori Lewis (1982); catatan "pertimbangkan metode adaptif" bila MAPE ≥ 10%.
- Rekomendasi sangrai dan pembelian dengan safety stock dan reorder point, terpisah untuk roast (lead time sangrai) dan green bean (lead time pemasok), plus tanggal "beli paling lambat".
- Kinerja pemasok sederhana.
- Laporan dengan ekspor CSV dan tampilan cetak/PDF.
- PWA mobile-first yang bisa dipasang di ponsel.

### 5.2 Tidak termasuk (out of scope) pada versi demo

- Budidaya, fermentasi di pemasok, pemasaran digital, dan kelayakan investasi peralatan (sesuai batasan proposal §2.4).
- Akuntansi lengkap (buku besar, pajak), hutang-piutang, dan pembayaran digital.
- Pengantaran/logistik keluar (produk diambil sendiri).
- Login dengan kata sandi, multi-pengguna real-time, dan sinkronisasi cloud (masuk roadmap).
- Peramalan adaptif (WMA, Exponential Smoothing) dan pembanding metode lain: hanya disebut sebagai pengembangan (proposal §6.3).

## 6. Alur Bisnis

### 6.1 Tiga arus rantai pasok

```
HULU                         TENGAH (Dopy Coffee Roastery)                       HILIR
Pemasok green bean ──►  Gudang ─► Sortasi ─► Sangrai ─► Giling ─► Kemas ─► Penjualan ─► Kafe langganan (B2B)
(Arabika/Robusta/            │                    │                ▲  ▲                └─► Konsumen akhir
 Liberika)                   └───── green bean dikemas langsung ───┘  │
Pemasok kemasan ──────────────────────────────────────────────────────┘

Arus material  : ───►  (pemasok → gudang → produksi → kemas → pelanggan)
Arus keuangan  : - - -  berlawanan arah: pelanggan → kas usaha → pemasok green bean & kemasan
Arus informasi : ·····  pesanan, stok, ramalan, rekomendasi; di sistem ini terpusat di satu aplikasi
```

| Arus | Sebelum sistem | Dengan sistem |
|---|---|---|
| **Material** | Green bean dibeli borongan, disangrai menurut perkiraan, FIFO tergantung ingatan | Setiap kiriman jadi batch; setiap tahap produksi memotong batch tertua; produk jadi punya nomor batch dan tanggal kedaluwarsa |
| **Informasi** | WhatsApp, buku, spreadsheet; tidak ada umpan balik dari hilir ke hulu | Penjualan langsung memperbarui stok, data mingguan masuk ke peramalan, lalu rekomendasi sangrai dan pembelian |
| **Keuangan** | Pembelian diputuskan berdasarkan harga | Pembelian dibatasi kebutuhan rekomendasi; pendapatan per segmen dan pengeluaran per pemasok terlihat di laporan |

### 6.2 Alur produksi

1. **Penerimaan:** staf mencatat pemasok, jenis, kg, harga/kg, tanggal, dan nomor batch. Batch berstatus *belum disortasi*.
2. **Sortasi:** staf memilih batch dan mencatat kg biji cacat (standar 4%). Batch menjadi *sudah disortasi*.
3. **Sangrai:** staf memasukkan kg green bean. Sistem memotong green bean yang sudah disortasi secara FIFO dan membuat batch roast bean seberat green × yield (82%).
4. **Giling:** roast bean curah dipotong FIFO, lalu menjadi bubuk seberat roast × (1 − 1%).
5. **Kemas:** staf memilih bentuk (green/roast/bubuk), jenis, kemasan (200 g, 500 g, 1 kg), dan jumlah pcs. Bahan curah dipotong FIFO, lalu sistem membuat batch SKU dengan nomor batch, tanggal produksi, dan tanggal kedaluwarsa (green 12 bulan, roast 8 minggu, bubuk 4 minggu).

### 6.3 Alur penjualan

1. Kasir memilih segmen (Kafe langganan / Konsumen akhir) dan pelanggan.
2. Kasir mengetuk produk (SKU) untuk menambahkannya ke keranjang. Jumlah dibatasi stok tersedia.
3. Saat disimpan, sistem memvalidasi stok seluruh item, lalu memotong batch kemasan tertua lebih dulu (FIFO).
4. Struk menampilkan nomor invoice, total, dan **batch yang dipotong** untuk setiap item.
5. Penjualan mingguan otomatis menjadi data aktual peramalan minggu berikutnya.

## 7. User Stories dan Kriteria Penerimaan

| ID | Fitur | User story | Kriteria penerimaan |
|---|---|---|---|
| US-01 | Login peran | Sebagai penguji, saya ingin masuk dengan satu ketuk sebagai Owner/Staf Produksi/Kasir agar bisa mencoba tiap peran. | (1) Tiga tombol peran tanpa kata sandi. (2) Menu menyesuaikan peran. (3) URL halaman di luar hak akses dialihkan ke Dashboard. (4) Peran bisa diganti dari menu. |
| US-02 | Dashboard | Sebagai Owner, saya ingin melihat posisi stok, penjualan, peringatan, dan rekomendasi dalam satu layar. | (1) Kartu stok per bentuk (curah + kemasan, kg). (2) Grafik stok per jenis & bentuk. (3) Matriks stok per SKU (pcs), merah bila di bawah ROP. (4) Grafik penjualan mingguan 16 minggu per segmen. (5) Daftar SKU di bawah ROP. (6) Daftar batch ≤ 14 hari menuju kedaluwarsa. (7) Rekomendasi sangrai & beli per jenis minggu ini. |
| US-03 | Penerimaan | Sebagai Staf Gudang, saya ingin mencatat green bean masuk per batch. | (1) Input pemasok, jenis, kg, harga/kg, tanggal, no. batch (otomatis bila kosong). (2) No. batch tidak boleh ganda. (3) Batch muncul di riwayat dengan status sortasi. (4) Kartu stok mencatat mutasi *Penerimaan*. |
| US-04 | Sortasi | Sebagai Staf Produksi, saya ingin mencatat biji cacat per batch. | (1) Hanya batch belum disortasi yang dapat dipilih. (2) Berat cacat terisi otomatis 4% dan dapat diubah. (3) Stok berkurang sebesar kg cacat; % cacat masuk ke kinerja pemasok. |
| US-05 | Sangrai | Sebagai Staf Produksi, saya ingin menyangrai dan stok green berkurang FIFO. | (1) Hanya green bean tersortasi yang dipakai. (2) Pratinjau batch yang dipotong (tertua dulu) dan hasil = green × yield. (3) Ditolak bila stok kurang. (4) Batch roast baru dengan nomor `RB-…` dan kedaluwarsa 8 minggu. (5) Tombol "isi dari rekomendasi". |
| US-06 | Giling & Kemas | Sebagai Staf Produksi, saya ingin menggiling dan mengemas ke SKU dengan nomor batch. | (1) Giling: hasil = roast × (1 − susut). (2) Kemas: kebutuhan kg = pcs × gram; bahan dipotong FIFO. (3) Batch SKU punya nomor batch, tanggal produksi, dan kedaluwarsa. (4) Green bean dapat dikemas langsung. |
| US-07 | Penjualan FIFO | Sebagai Kasir, saya ingin mencatat penjualan dan stok berkurang otomatis dari batch tertua. | (1) Pilih segmen, pelanggan, dan SKU. (2) Jumlah tidak dapat melebihi stok. (3) Transaksi gagal tidak mengubah stok. (4) Struk menampilkan batch yang dipotong per item. (5) Riwayat transaksi dapat dibuka untuk melihat batch. (6) Harga B2B diskon 5% untuk kemasan ≥ 500 g. |
| US-08 | Stok & Batch | Sebagai Owner/Staf, saya ingin melihat batch per SKU dan riwayat mutasinya. | (1) Daftar batch berurutan FIFO dengan tanggal, sisa, dan kedaluwarsa. (2) Kartu stok: tanggal, jenis mutasi, batch, masuk, keluar, saldo; dapat diekspor CSV. (3) Stock opname per batch wajib disertai alasan dan tercatat di kartu stok. |
| US-09 | Peramalan | Sebagai Owner, saya ingin meramal permintaan mingguan per SKU atau per bentuk. | (1) Tabel SMA-4 dengan kolom Minggu, Aktual, Ramalan, Selisih absolut, Error % sesuai proposal; minggu dengan aktual 0 kg ditandai "-*" dan tidak ikut MAPE. (2) Akurasi hanya MAPE dan kategori Lewis. (3) Bila MAPE ≥ 10% muncul catatan "akurasi kurang, pertimbangkan metode adaptif (proposal §6.3)". (4) Grafik aktual vs ramalan. (5) Data Tabel 2 menghasilkan F5..F9 = 19,50; 20,00; 20,50; 20,00; 20,50 dan MAPE = 6,0025%. (6) Bagian lipat "Penjelasan istilah". |
| US-10 | Rekomendasi | Sebagai Owner, saya ingin tahu berapa kg harus disangrai dan dibeli minggu ini beserta alasannya. | (1) 14 langkah perhitungan; tiap langkah berisi judul, satu kalimat penjelasan, rumus, dan angka. (2) Penjualan minggu ini yang sudah terjadi dikurangkan dari ramalan. (3) z (0,5–3) dan lead time sangrai dapat diubah Owner; lead time pemasok diambil dari menu Pemasok. (4) Safety stock dan ROP terpisah untuk roast dan green bean, dengan tanggal "beli paling lambat". (5) Hasil tidak pernah negatif. (6) Satu bagian lipat "Penjelasan istilah" (setara roast, SS, z, σ, lead time, ROP, yield, sortasi/susut). |
| US-11 | Pemasok | Sebagai Owner, saya ingin menilai pemasok. | (1) Daftar pemasok. (2) % biji cacat, % tepat waktu (tanggal terima ≤ tanggal dijanjikan), dan tren harga dengan grafik. (3) Owner dapat menambah pemasok. |
| US-12 | Laporan | Sebagai Owner, saya ingin laporan stok, penjualan, dan rekomendasi. | (1) Tiga bagian laporan (akurasi ramalan hanya di menu Peramalan). (2) Ekspor CSV per bagian. (3) Tampilan cetak A4 / simpan PDF. (4) Filter periode untuk penjualan. |
| US-13 | Pengaturan & reset | Sebagai Owner, saya ingin mengubah parameter domain dan mengembalikan data demo. | (1) Jenis kopi, label bentuk, kemasan, % cacat, yield, susut giling, umur simpan, z, lead time sangrai, harga, pelanggan dapat diubah; nilai di luar batas ditolak dengan pesan (mis. sortasi/susut < 50%, yield 50–100%, z 0,5–3). (2) Jenis/kemasan yang sudah punya batch tidak dapat dihapus. (3) Tombol *Reset data demo* dengan konfirmasi. |

## 8. Model Data

Semua entitas disimpan dalam satu objek basis data di IndexedDB melalui antarmuka `DataRepository` (`load`, `save`, `clear`), sehingga penyimpanan dapat diganti dengan database cloud tanpa mengubah logika aplikasi.

| Entitas | Field utama | Keterangan |
|---|---|---|
| **Settings** | coffeeTypes[{id, name, code}], formLabels{green, roast, ground}, packs[{id, grams}], sortasiDefect, roastYield, grindLoss, shelfLife{greenMonths, roastWeeks, groundWeeks}, nearExpiryDays, z, leadTimeWeeks (lead time sangrai), pricePerKg[type][form] | Parameter domain yang dapat diubah |
| **Supplier** | id, name, kind (green/packaging), typeId, city, phone, leadTimeDays | 3 pemasok green bean + 1 pemasok kemasan |
| **Customer** | id, name, segment (b2b/retail), phone | Kafe langganan dan konsumen akhir |
| **Lot (batch)** | id, batchNo, kind (bulk/pack), form, typeId, packId, unit (kg/pcs), qtyIn, qtyLeft, date, expiry, sorted, supplierId, seq | Satu baris per batch; kunci FIFO = (date, seq) |
| **Receipt** | id, kind, supplierId, typeId/item, packId (kemasan), qty, unit, unitPrice, date, expectedDate, batchNo, lotId, defectKg | Penerimaan green bean / kemasan |
| **Production** | id, step (sortasi/roast/grind/pack), date, typeId, form, packId, inputKg, outputQty, outputUnit, defectKg, outLotId, outBatchNo, cuts[] | Setiap langkah produksi beserta batch bahan yang dipotong |
| **Sale** | id, no, at, customerId, segment, lines[{skuKey, qty, price, cuts[]}], total | Transaksi penjualan; *cuts* = batch yang dipotong |
| **Cut** | lotId, batchNo, qty | Hasil alokasi FIFO |
| **Movement** | id, date, itemKey, lotId, batchNo, qty (±), unit, type, ref, note | Kartu stok (receive, sortasi, roast_in/out, grind_in/out, pack_in/out, sale, opname) |
| **Adjustment** | id, date, lotId, batchNo, itemKey, before, after, reason | Stock opname |

**SKU** diturunkan dari `jenis × bentuk × kemasan`, misalnya `S|arabika|roast|p200` (Roast bean Arabika 200 g). Dengan 3 jenis, 3 bentuk, dan 3 kemasan, ada 27 SKU. Item curah memakai kunci `B|bentuk|jenis` dalam kg.

## 9. Rumus Peramalan dan Rekomendasi

### 9.1 Simple Moving Average 4 minggu (SMA-4)

F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4

Selisih absolut = |Aktual − Ramalan|; Error (%) = |Aktual − Ramalan| / Aktual × 100%.

MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100%.

**Kategori Lewis (1982):** < 10% sangat akurat; 10–20% baik; 20–50% cukup; > 50% tidak akurat.

### 9.2 Contoh perhitungan (Tabel 2: Roast Bean Arabika kemasan 200 g, kg)

| Minggu | Aktual (kg) | Ramalan SMA-4 (kg) | Selisih absolut (kg) | Error (%) |
|---|---|---|---|---|
| 1-4 | 20, 18, 21, 19 | - | - | - |
| 5 | 22 | 19,50 | 2,50 | 11,36 |
| 6 | 20 | 20,00 | 0,00 | 0,00 |
| 7 | 19 | 20,50 | 1,50 | 7,89 |
| 8 | 21 | 20,00 | 1,00 | 4,76 |
| 9 | ? | 20,50 | - | - |

F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg; F(9) = (22 + 20 + 19 + 21) / 4 = 20,50 kg.

MAPE = (1/4) × (11,36 + 0,00 + 7,89 + 4,76) = **6,0025%**, sehingga ramalan tergolong **sangat akurat**.

Error (%) tiap minggu dibulatkan dua desimal sebelum dirata-rata, sama dengan proposal. Data contoh di aplikasi memakai deret ini untuk SKU Roast bean Arabika 200 g pada 8 minggu terakhir, dan unit test memastikan hasilnya persis.

### 9.3 Batas akurasi dan peramalan adaptif

Sistem hanya memakai SMA-4 dan mengukurnya dengan MAPE. Bila MAPE suatu SKU ≥ 10% (di luar kategori "sangat akurat"), halaman Peramalan menampilkan catatan **"akurasi kurang, pertimbangkan metode adaptif (proposal §6.3)"**. Metode adaptif (WMA atau Exponential Smoothing) adalah pengembangan, bukan bagian versi ini.

### 9.4 Rekomendasi sangrai dan pembelian

| Langkah | Rumus |
|---|---|
| Ramalan minggu ini (setara roast) | F = F(roast) + F(bubuk) ÷ (1 − susut giling) |
| Sisa kebutuhan minggu ini | D = maks(0, F(roast) − terjual roast) + maks(0, F(bubuk) − terjual bubuk) ÷ (1 − susut) |
| Safety stock roast | SS = z × σ(permintaan mingguan) × √LT sangrai |
| Reorder point roast | ROP = d̄ × LT sangrai + SS |
| Roast bean disangrai | R = maks(0, D + SS − stok roast setara) |
| Green bean untuk sangrai | G = R ÷ yield ÷ (1 − sortasi) |
| Safety stock green | SS_g = z × σ(permintaan green mentah mingguan) × √(LT pemasok ÷ 7) |
| Reorder point green | ROP_g = rata-rata green mingguan × LT pemasok ÷ 7 + SS_g |
| Green bean dibeli | B = maks(0, G + sisa F(green) ÷ (1 − sortasi) + SS_g − stok green setara mentah) |
| Beli paling lambat | hari ini + maks(0, (sisa green setelah dipakai − ROP_g) ÷ pemakaian per hari) |

Bawaan: z = 1,65 (tingkat layanan ±95%), lead time sangrai = 1 minggu, lead time pemasok dari data pemasok (Arabika 5, Robusta 3, Liberika 7 hari), yield = 82%, sortasi = 4%, susut giling = 1%. σ memakai simpangan baku sampel permintaan mingguan. Stok yang dihitung hanya batch yang belum kedaluwarsa.

**Contoh dengan Tabel 2** (hanya SKU Roast bean Arabika 200 g; awal minggu sehingga belum ada penjualan; stok contoh: roast 5 kg, green 10 kg; lead time pemasok 7 hari):

1. F(9) = 20,50 kg; D = 20,50 kg.
2. σ dari 20, 18, 21, 19, 22, 20, 19, 21 = 1,309 kg; SS = 1,65 × 1,309 × √1 = **2,16 kg**.
3. ROP = 20,00 × 1 + 2,16 = **22,16 kg**.
4. Roast disangrai = 20,50 + 2,16 − 5 = **17,66 kg**.
5. Green untuk sangrai = 17,66 ÷ 0,82 ÷ 0,96 = **22,43 kg**.
6. σ green mentah = 1,309 ÷ 0,82 ÷ 0,96 = 1,663 kg; SS_g = 1,65 × 1,663 × √1 = **2,74 kg**.
7. Green dibeli = 22,43 + 2,74 − 10 = **15,18 kg**, dibeli hari ini.

Di aplikasi, rekomendasi dihitung per jenis kopi dari seluruh SKU roast dan bubuk jenis tersebut, dengan stok aktual saat itu.

## 10. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
|---|---|
| Platform | Aplikasi web statis (SPA), di-deploy di Vercel tanpa server atau database; bisa dipasang sebagai PWA dan tetap terbuka saat offline setelah kunjungan pertama |
| Responsif | Mobile-first; diuji pada lebar 390 px dan 1440 px tanpa scroll horizontal halaman; tabel lebar dapat digeser di dalam kartu |
| Kinerja | Data contoh (±900 transaksi, 16 minggu) dibuat < 0,5 detik di perangkat; aksi tersimpan seketika |
| Bahasa | Antarmuka berbahasa Indonesia; format angka Indonesia (koma desimal) dan rupiah |
| Kualitas | 43 unit test (Vitest) untuk SMA-4/MAPE, FIFO dan kedaluwarsa, konversi rendemen, rekomendasi, validasi, dan data contoh; 17 skenario e2e Playwright di 390 dan 1440 px; CI GitHub Actions; tanpa error console |
| Integritas data | Setiap aksi divalidasi dulu; aksi gagal tidak mengubah data; stok setiap batch = jumlah mutasinya |
| Privasi & keamanan | Data hanya di peramban pengguna; situs diberi `noindex`; header CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy; font di-host sendiri |
| Keterpeliharaan | Logika domain terpisah dari UI; penyimpanan di balik antarmuka repository yang dapat diganti |

## 11. Asumsi dan Batasan

- **Data contoh (dummy).** Seluruh data adalah rekaan yang wajar: 16 minggu penjualan per SKU dengan musiman ringan dan noise, lima kafe langganan yang membeli rutin, serta riwayat penerimaan, sortasi, sangrai, giling, dan kemas yang konsisten sehingga stok selalu cocok. Angka bukan data riil Dopy Coffee Roastery.
- **Penyimpanan di peramban.** Data tersimpan di IndexedDB peramban tiap penguji. Data hilang bila data situs dihapus dan tidak tersinkron antarperangkat atau antarpengguna.
- **Login demo.** Tidak ada autentikasi; peran dipilih dengan satu ketuk.
- **Satuan peramalan.** Permintaan diramal dalam kg produk jadi per minggu (Senin–Minggu); minggu berjalan tidak dipakai sebagai aktual.
- **Rekomendasi per jenis.** Kebutuhan bubuk dikonversi menjadi setara roast bean; rekomendasi pengemasan per SKU tidak dibuat.
- **Kemasan.** Stok pouch kosong dilacak per ukuran (pcs): bertambah saat penerimaan kemasan, berkurang satu per kemasan saat Kemas; kemas ditolak bila pouch habis.
- **Kedaluwarsa** batch hasil giling/kemas = yang lebih awal antara kedaluwarsa bahan asalnya dan tanggal produksi + umur simpan. Batch yang sudah lewat kedaluwarsa dilewati FIFO, tidak dihitung sebagai stok, dan ditandai "kedaluwarsa, perlu dibuang".
- **Data contoh** dibuat untuk minggu berjalan; bila dibuka di minggu berikutnya, data contoh dibuat ulang otomatis dengan pemberitahuan.

## 12. Roadmap (dari Proposal §6.3)

| Tahap | Fitur | Status di demo |
|---|---|---|
| 1 | **Safety stock dan reorder point otomatis** dengan peringatan dini | Sudah tersedia (Rekomendasi, peringatan Dashboard) |
| 2 | **Peramalan adaptif** (WMA atau Exponential Smoothing) bila MAPE bulanan > 10% | SKU dengan MAPE SMA-4 ≥ 10% sudah diberi catatan; metode adaptif belum diterapkan |
| 3 | **Portal self-order B2B** agar kafe langganan dapat cek stok dan pre-order | Belum; membutuhkan akun pelanggan dan backend |
| 4 | **Modul evaluasi kinerja pemasok** (biji cacat, harga, ketepatan waktu) | Versi sederhana tersedia; berikutnya skor dan peringkat pemasok |
| 5 | **Database cloud** (Lightweight Cloud-based SCM System) untuk multi-perangkat dan multi-pengguna | Antarmuka `DataRepository` sudah disiapkan untuk diganti implementasi cloud |

## 13. Tangkapan Layar Aplikasi (https://scm.tiyoouw.app)

![Login dengan peran demo](screenshots/login-d.png)

![Dashboard (desktop)](screenshots/dashboard-d.png)

![Dashboard dan Penjualan (ponsel 390 px)](screenshots/dashboard-m.png){ width=45% } ![](screenshots/penjualan-m.png){ width=45% }

![Produksi: sortasi, sangrai, giling, kemas](screenshots/produksi-d.png)

![Penjualan POS dengan potong FIFO](screenshots/penjualan-d.png)

![Stok & Batch FIFO](screenshots/stok-d.png)

![Peramalan SMA-4 (Tabel 2) dengan MAPE](screenshots/peramalan-d.png)

![Rekomendasi sangrai dan pembelian](screenshots/rekomendasi-d.png)

![Kinerja pemasok](screenshots/pemasok-d.png)

![Laporan](screenshots/laporan-d.png)

## Riwayat perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 23 Nov 2026 | Versi awal. |
| 1.1 | 4 Des 2026 | Perbaikan audit 1 Des dan masukan Dewi (disetujui pemilik): data contoh dibuat ulang otomatis bila sudah lewat minggu; penjualan minggu berjalan dikurangkan dari ramalan; kedaluwarsa batch giling/kemas mengikuti bahan asal; FIFO melewati batch kedaluwarsa ("perlu dibuang"); Peramalan hanya SMA-4 + MAPE (WMA-4, SES, MAD, α dihapus) dengan catatan adaptif bila MAPE ≥ 10%; Laporan tinggal 3 bagian (laporan peramalan dihapus); Rekomendasi 14 langkah dengan lead time sangrai dan pemasok terpisah, SS/ROP green bean, dan tanggal "beli paling lambat"; tombol "apa ini?" diganti satu bagian "Penjelasan istilah"; validasi Pengaturan dan z; konfirmasi stock opname yang janggal; stok dan penerimaan pouch kemasan; tabel Stok ringkas di HP; versi data antar-tab; header keamanan; label aksesibilitas; font di-host sendiri; CI GitHub Actions. URL demo: https://scm.tiyoouw.app. |

## 14. Referensi

- Azis, A. M.; Irjayanti, M. (2024). Strengthening the accuracy and visibility of supply chain management data in the coffee industry. *Cogent Business & Management*, 11(1), 2380811.
- Baihaqi, A. et al. (2022). Risk analysis of arabica coffee supply chain in Aceh Tengah regency. *Coffee Science*, 16, 1–9.
- Bashiri, M. et al. (2021). The dynamics of sustainability risks in the global coffee supply chain: a case of Indonesia-UK. *Sustainability*, 13(2), 589.
- Lewis, C. D. (1982). *Industrial and business forecasting methods*. London: Butterworth Scientific.
- Noviana, A. S.; Setiadi, A.; Budiraharjo, K. (2022). Analisis kinerja rantai pasok kopi robusta di Kecamatan Ulubelu. *Mimbar Agribisnis*, 8(2), 1014–1025.
- Tseng, M.-L. et al. (2025). Causality sustainable supply chain management practices in the Indonesian coffee industry. *International Journal of Logistics Research and Applications*, 28(2), 210–240.
- Wibowo, Y.; Palupi, C. B. (2022). Analisis nilai tambah pengolahan biji kopi arabika (studi kasus: Rumah Kopi Banjarsengen, Jember). *Jurnal Agroteknologi*, 16(1), 37–48.
