# Dopy SCM: Penjelasan Sistem Lengkap

Dokumen tunggal tentang aplikasi **Dopy SCM** (Sistem Informasi Persediaan dan Peramalan Permintaan, Dopy Coffee Roastery, Jember).

- Aplikasi live: **https://scm.tiyoouw.app** (alamat lama **https://dopy-scm.vercel.app** juga jalan, aplikasinya sama).
- Kode: https://github.com/tiyouw/dopy-scm
- Dokumen ini ditulis dari kode di `src/` (commit terakhir per 1 Des 2026), PRD (`docs/PRD.md`), dan aplikasi live yang dicoba pada **Selasa, 1 Desember 2026**.
- Tanda **{{cek}}** = bagian yang belum 100% pasti atau bisa berbeda di layar. Cocokkan dengan layar.

---

## 0. Cara memakai dokumen ini (untuk AI yang membaca)

Kamu (AI) akan menjelaskan sistem ini ke pemilik, yang merasa sistemnya membingungkan. Kamu bisa melihat layarnya. Caranya:

1. **Satu layar, satu langkah.** Mulai dari halaman login. Jelaskan layar yang sedang terlihat saja, pakai bagian 3 dokumen ini sebagai contekan. Jangan lompat ke rumus sebelum dia paham alurnya.
2. **Cocokkan layar dengan dokumen.** Sebelum menjelaskan, baca angka dan label di layar. Kalau berbeda dengan dokumen ini, **percayai layar**, lalu sebutkan bedanya. Angka contoh di dokumen ini berasal dari data contoh yang dibuat **1 Des 2026**. Di hari lain angkanya bergeser (lihat bagian 7).
3. **Bahasa sehari-hari dulu, istilah belakangan.** Contoh: "batch = satu kelompok barang yang masuk atau dibuat bersamaan, punya nomor sendiri", baru sesudahnya "FIFO".
4. **Pakai contoh angka.** Bagian 4 berisi satu cerita utuh dengan angka asli: dari green bean datang sampai rekomendasi sangrai. Bagian 5 berisi semua rumus yang dihitung sampai selesai.
5. **Kalau dia bingung karena angka aneh** (misalnya MAPE ratusan persen, atau minggu terakhir 0 kg), kemungkinan besar data contoh di browsernya sudah basi. Minta dia klik **Reset data demo** (bagian 7).
6. **Urutan yang disarankan:** bagian 1 (gambaran besar) → bagian 2 (peran) → tur bagian 6 sambil membuka bagian 3 per layar → bagian 4 (cerita angka) → bagian 5 (rumus) → bagian 8 (FAQ).
7. **Perbaikan sedang berjalan.** Dokumen ini menjelaskan perilaku aplikasi **saat ini** (1 Des 2026). Hasil audit 1 Des sedang diperbaiki di branch `fix/audit-1des`. Daftar perubahannya ada di **bagian 10**. Kalau layar sudah berbeda dari bagian 3–5 (misalnya ada lead time pemasok terpisah atau stok pouch), cek bagian 10 dulu: kemungkinan perbaikannya sudah live.
8. Tangkapan layar pembanding ada di `docs/tugas-akhir/screenshots/` (nama file disebut di tiap layar). Folder lama `docs/screenshots/` berisi tampilan **sebelum** perbaikan 23 Nov, jadi jangan dipakai sebagai patokan.

---

## 1. Gambaran besar

### 1.1 Dalam 5 baris

1. **Usaha:** Dopy Coffee Roastery, penyangraian kopi skala mikro di Kebonsari, Sumbersari, Jember (pemilik Pradopo Kresnayana). Menjual green bean, roast bean, dan bubuk ke kafe langganan dan konsumen akhir.
2. **Masalah:** stok dicatat manual (buku, WhatsApp, spreadsheet), FIFO tidak konsisten, dan tidak ada dasar hitungan **berapa kg harus disangrai dan berapa kg green bean harus dibeli**.
3. **Aplikasi mencatat semua barang per batch:** penerimaan, sortasi, sangrai, giling, kemas, jual, opname. Setiap pemakaian otomatis memotong **batch tertua dulu (FIFO)**.
4. **Dari penjualan mingguan, aplikasi meramal minggu ini** pakai **SMA-4** (rata-rata 4 minggu) dan mengukur akurasinya dengan **MAPE**.
5. **Dari ramalan + stok, aplikasi menghitung rekomendasi** kg roast bean yang perlu disangrai dan kg green bean yang perlu dibeli, lengkap dengan safety stock dan reorder point.

### 1.2 Kamus istilah

| Istilah | Arti sederhana | Di aplikasi |
|---|---|---|
| **Green bean** | Biji kopi mentah (belum disangrai), dibeli dari petani/koperasi. | Bentuk 1. Bisa disangrai atau dijual mentah dalam kemasan. |
| **Roast bean** | Biji kopi yang sudah disangrai. | Bentuk 2. |
| **Bubuk** | Roast bean yang sudah digiling. | Bentuk 3. |
| **Curah** | Barang belum dikemas, dihitung dalam **kg**. | Kunci item `B|bentuk|jenis`, mis. "Roast bean Arabika (curah)". |
| **Kemasan / SKU** | Barang siap jual dalam bungkus, dihitung dalam **pcs**. | SKU = jenis × bentuk × ukuran. 3 jenis × 3 bentuk × 3 ukuran (200 g, 500 g, 1 kg) = **27 SKU**. Kunci `S|jenis|bentuk|ukuran`. |
| **Jenis kopi** | Arabika, Robusta, Liberika. | Bisa ditambah di Pengaturan. |
| **Sortasi** | Memilah dan membuang biji cacat (pecah, berlubang, hitam) sebelum disangrai. | Standar 4%. Green bean wajib disortasi sebelum bisa disangrai atau dikemas. |
| **Sangrai (roasting)** | Memanggang green bean jadi roast bean. Beratnya turun karena air menguap. | |
| **Yield / rendemen sangrai** | Perbandingan berat roast yang keluar dengan green yang masuk. | 82%: 10 kg green → 8,2 kg roast. |
| **Giling** | Menggiling roast bean jadi bubuk. | Susut giling 1%: 10 kg roast → 9,9 kg bubuk. |
| **Kemas** | Memasukkan barang curah ke bungkus 200 g / 500 g / 1 kg. | Membuat batch kemasan baru dengan tanggal kedaluwarsa. |
| **Batch** | Satu kelompok barang yang masuk atau dibuat bersamaan, punya **nomor batch** sendiri. | Contoh: `GB-ARA-261111-025` (green bean Arabika diterima 11 Nov 2026, urutan 25). |
| **FIFO** (First In, First Out) | Yang masuk duluan dipakai/dijual duluan. Penting karena kopi punya umur simpan. | Otomatis: setiap penjualan dan produksi memotong batch dengan tanggal paling tua dulu. |
| **Kedaluwarsa** | Batas umur simpan. | Green 12 bulan, roast 8 minggu, bubuk 4 minggu sejak tanggal produksi. |
| **Stock opname** | Menghitung stok fisik lalu menyesuaikan angka sistem kalau beda. | Per batch, wajib ada alasan, tercatat di kartu stok. |
| **Kartu stok** | Buku riwayat keluar-masuk satu item, dengan saldo berjalan. | Tab "Kartu stok" di Stok & Batch. |
| **Mutasi** | Satu kejadian keluar/masuk stok. | Penerimaan, Sortasi (cacat), Sangrai (pakai/hasil), Giling (pakai/hasil), Kemas (pakai/hasil), Penjualan, Stock opname. |
| **Peramalan (forecast)** | Tebakan penjualan minggu ini berdasarkan minggu-minggu lalu. | Dalam **kg produk jadi per minggu** (Senin–Minggu). |
| **SMA-4** (Simple Moving Average 4 minggu) | Ramalan = rata-rata penjualan 4 minggu terakhir. | **Metode utama**, sesuai proposal. |
| **WMA-4** (Weighted Moving Average) | Rata-rata 4 minggu tapi minggu terbaru diberi bobot lebih (1, 2, 3, 4). | Hanya **pembanding**. |
| **SES** (Single Exponential Smoothing) | Ramalan baru = α × penjualan terakhir + (1 − α) × ramalan sebelumnya. | Hanya **pembanding**. α bawaan 0,3. |
| **α (alpha)** | Seberapa besar SES mengikuti penjualan terbaru (0–1). | Slider di Peramalan, atau di Pengaturan. |
| **MAPE** | Rata-rata meleset dalam **persen**. | < 10% sangat akurat, 10–20% baik, 20–50% cukup, > 50% tidak akurat (**Lewis, 1982**). |
| **MAD** | Rata-rata meleset dalam **kg**. | Lebih mudah dibayangkan daripada persen. |
| **Safety stock (SS)** | Stok cadangan supaya tidak kehabisan kalau penjualan lebih ramai dari ramalan. | SS = z × σ × √LT. |
| **z** | Angka target layanan dari tabel distribusi normal. | 1,65 ≈ 95% minggu stok cukup. 1,28 = 90%, 2,05 = 98%, 2,33 = 99%. |
| **σ (sigma)** | Seberapa naik-turun penjualan mingguan, dalam kg (simpangan baku sampel). | Penjualan stabil → σ kecil. |
| **Lead time (LT)** | Waktu tunggu dari keputusan sangrai/beli sampai barang siap jual. | Bawaan 1 minggu (satu angka untuk semua). |
| **ROP** (reorder point, titik pesan ulang) | Kalau stok turun sampai angka ini, saatnya sangrai/beli lagi. | ROP = rata-rata mingguan × LT + SS. |
| **Setara roast** | Bubuk dihitung balik ke kg roast yang dibutuhkan untuk membuatnya. | bubuk ÷ (1 − susut giling). 9,9 kg bubuk = 10 kg roast. |
| **Setara mentah** | Green yang sudah disortasi dihitung balik ke berat sebelum sortasi. | sudah sortasi ÷ (1 − sortasi). 96 kg bersih = 100 kg mentah. |
| **B2B** | Pelanggan bisnis: kafe langganan. | Diskon 5% untuk kemasan ≥ 500 g. |
| **Konsumen akhir (retail)** | Pembeli perorangan yang datang ke toko. | Pelanggan "Konsumen umum (walk-in)". |
| **Pemasok** | Penjual green bean (3) dan kemasan (1). | Dinilai dari % biji cacat, % tepat waktu, dan tren harga. |
| **POS** | Point of Sale, layar kasir. | Menu Penjualan. |
| **PWA** | Website yang bisa "dipasang" seperti aplikasi di HP dan tetap terbuka saat offline. | Chrome/Safari → "Add to Home Screen". |
| **IndexedDB** | Tempat penyimpanan data di dalam browser. | Semua data aplikasi disimpan di sini, **per browser** (bagian 7). |
| **Seed / data contoh** | Data rekaan 16 minggu yang dibuat otomatis saat aplikasi pertama dibuka. | Bukan data asli Dopy. |

---

## 2. Peran dan menu yang terlihat

Login tanpa kata sandi: di halaman awal ketuk salah satu dari tiga kartu peran. Ganti peran lewat sidebar (desktop) atau **Menu → Ganti peran** (HP).

| Menu (urutan sidebar) | Owner | Staf Produksi/Gudang | Kasir |
|---|:-:|:-:|:-:|
| Dashboard | ✓ | ✓ | ✓ |
| Penjualan | ✓ | – | ✓ |
| Penerimaan | ✓ | ✓ | – |
| Produksi | ✓ | ✓ | – |
| Stok & Batch | ✓ (+ opname) | ✓ (+ opname) | ✓ (tanpa tab Stock opname) |
| Peramalan | ✓ | – | – |
| Rekomendasi | ✓ (bisa ubah z & lead time) | ✓ (lihat saja, input terkunci) | – |
| Pemasok | ✓ (+ form Tambah pemasok) | ✓ (tanpa form tambah) | – |
| Laporan | ✓ | – | – |
| Pengaturan | ✓ | – | – |

Catatan:
- Kalau peran tanpa akses mengetik alamat terlarang (mis. kasir membuka `/pengaturan`), aplikasi otomatis kembali ke Dashboard.
- **HP (lebar ±390 px):** navigasi pindah ke bawah layar. Isinya 4 menu pertama peran itu + tombol **Menu**, yang membuka semua menu, **Reset data demo**, dan **Ganti peran**. Owner melihat Dashboard, Penjualan, Penerimaan, Produksi di bawah, dan Stok/Peramalan/dst. ada di **Menu**. Kasir melihat Dashboard, Penjualan, Stok + Menu.
- **Desktop:** sidebar kiri. Di bawahnya ada "Masuk sebagai", **Reset data demo**, dan **Ganti peran**.

---

## 3. Setiap layar

Gambar: `docs/tugas-akhir/screenshots/` (desktop 1440 px nomor 01–20, HP 390 px nomor 21–26).

### 3.0 Login
**Gambar:** `01-login.png`, `21-m-login.png`

- **Untuk apa:** memilih peran demo.
- **Isi:** judul "Sistem Informasi Persediaan & Peramalan Permintaan", catatan bahwa data contoh disimpan di peramban masing-masing, lalu tiga kartu: **Owner**, **Staf Produksi/Gudang**, **Kasir**.
- **Yang terjadi:** peran disimpan di browser (localStorage). Kalau ini pertama kali, aplikasi juga membuat data contoh 16 minggu (tulisan "Menyiapkan data demo…" muncul sebentar).

### 3.1 Dashboard
**Gambar:** `02-owner-dashboard.png`, `09-produksi-dashboard.png`, `17-kasir-dashboard.png`, `22-m-dashboard.png`

- **Untuk apa:** satu layar ringkasan: stok, penjualan, peringatan, dan rekomendasi minggu ini. Isinya sama untuk semua peran (kasir tidak dapat link "Rincian" ke Rekomendasi).
- **Kartu atas (4):**
  - **Stok Green bean / Stok Roast bean / Stok Bubuk:** total kg (curah + kemasan dihitung ke kg). Baris kecil: "Curah X kg · kemasan Y kg". Contoh 1 Des: green 267,9 kg (curah 250,3 + kemasan 17,6).
  - **Penjualan minggu ini:** total Rp transaksi Senin s.d. hari ini, jumlah transaksi, dan total minggu lalu sebagai pembanding.
- **Rekomendasi sangrai minggu ini:** per jenis kopi, kg **Sangrai** dan kg **Beli green bean**. Badge "Perlu sangrai" kalau sangrai > 0, "Stok cukup" kalau 0. Angkanya sama persis dengan menu Rekomendasi. Contoh 1 Des: Arabika sangrai 20,1 kg, beli 0; Robusta 20,4 / 0; Liberika 0 / 0.
- **Grafik Stok per bentuk & jenis (kg):** batang per jenis, warna per bentuk (hijau = green, oranye = roast, cokelat = bubuk).
- **Di bawah reorder point (N):** SKU kemasan yang stok kg-nya di bawah ROP SKU itu. Format "stok / ROP X kg".
  - **Bingung umum:** "Kok banyak sekali yang merah?" ROP per SKU = rata-rata penjualan 8 minggu × 1 minggu + safety stock. Di data contoh, kemasan dibuat tiap **Senin** sekitar 1,2 × kebutuhan seminggu, lalu terjual sepanjang minggu, jadi mulai pertengahan minggu banyak SKU sudah di bawah ROP. Artinya: "minggu ini perlu kemas/sangrai lagi", bukan error.
- **Batch mendekati kedaluwarsa (N):** batch dengan sisa > 0 yang kedaluwarsanya ≤ 14 hari lagi (untuk green bean ≤ 30 hari). Badge merah kalau ≤ 7 hari, tulisan "Kedaluwarsa" kalau sudah lewat.
- **Penjualan mingguan (juta Rp):** 16 minggu terakhir + minggu ini. Batang bertumpuk: Kafe langganan (B2B) gelap, Konsumen akhir oranye.
- **Stok per SKU (pcs kemasan):** matriks jenis·bentuk × ukuran. **Angka merah = di bawah reorder point.**

### 3.2 Penjualan (Owner, Kasir)
**Gambar:** `18-kasir-penjualan-keranjang.png`, `19-kasir-penjualan-fifo.png`, `25-m-penjualan-fifo.png`

- **Untuk apa:** mencatat penjualan. Stok dipotong otomatis dari batch tertua.
- **Tab:** **Kasir (POS)** dan **Riwayat transaksi**.
- **Kasir (POS), kolom kiri:**
  - Tombol segmen **Konsumen akhir** / **Kafe langganan (B2B)**. Daftar pelanggan berubah sesuai segmen. Di B2B muncul tulisan "Harga B2B: diskon 5% untuk kemasan ≥ 500 g".
  - Dropdown **Pelanggan** (Konsumen umum (walk-in), Kafe Tegal Boto, Kedai Kahuripan, Rumah Seduh Sumbersari, Kopi Ruang Tengah, Warung Tiga Biji).
  - Filter bulat: bentuk (Semua / Green bean / Roast bean / Bubuk) dan jenis (Semua jenis / Arabika / Robusta / Liberika). Bawaan: Roast bean.
  - **Ubin produk (SKU):** bentuk, jenis + ukuran, harga, "Stok N pcs", dan "di keranjang N". Ketuk = tambah 1. Ubin abu-abu (tidak bisa diketuk) kalau stok habis atau semua sudah masuk keranjang.
- **Keranjang (kanan):** per baris ada nama, harga × jumlah, tombol − / kotak jumlah / + / hapus (tempat sampah). Jumlah **tidak bisa melebihi stok** (otomatis dipotong ke stok) dan pecahan dibulatkan ke bawah. **Total** di bawah.
- **Tombol "Simpan transaksi":**
  1. Pelanggan dan isi keranjang dicek. Stok semua item dicek dulu: kalau ada yang kurang, transaksi ditolak dan **tidak ada stok yang berubah**.
  2. Nomor invoice dibuat: `INV-yymmdd-urutan`, mis. `INV-261201-0902`.
  3. Untuk tiap item, batch kemasan diurutkan dari tanggal tertua lalu dipotong berurutan sampai jumlahnya terpenuhi (FIFO).
  4. Setiap potongan dicatat sebagai mutasi "Penjualan" di kartu stok batch itu.
  5. Muncul kartu **"Transaksi berhasil"**: no. invoice, waktu, pelanggan, per item ada **chip batch yang dipotong** (mis. `PR-ARA200-261123-131 −9`, `PR-ARA200-261130-139 −3`), dan link **"Lihat sisa batch di Stok & Batch →"**.
- **Harga:** harga/kg (Pengaturan) × berat kemasan, ditambah premi kemasan kecil (+10% untuk ≤ 200 g, +4% untuk ≤ 500 g), lalu dibulatkan ke Rp500. Kafe B2B dapat diskon 5% untuk ≥ 500 g. Contoh Roast Arabika 200 g: 260.000 × 0,2 × 1,1 = 57.200 → **Rp57.000**.
- **Riwayat transaksi:** 50 transaksi terakhir (pelanggan, waktu, no. invoice, total, badge B2B/Konsumen). Ketuk untuk melihat batch yang dipotong.
- **Bingung umum:** "Kenapa batch yang dipotong dua?" Karena batch tertua sisanya kurang, sisanya diambil dari batch berikutnya. Itulah FIFO.

### 3.3 Penerimaan (Owner, Produksi)
**Gambar:** `10-produksi-penerimaan.png`

- **Untuk apa:** mencatat green bean yang datang dari pemasok. Setiap kiriman jadi **satu batch baru** berstatus **belum disortasi**. (Penerimaan **kemasan/pouch tidak ada di layar**, lihat bagian 7.)
- **Field:**
  - **Pemasok:** memilih pemasok otomatis mengganti jenis kopi sesuai pemasok.
  - **Jenis kopi**.
  - **Berat (kg):** harus > 0.
  - **Harga/kg (Rp):** kalau dikosongkan, dipakai harga terakhir (hint "Terakhir RpX").
  - **Tanggal terima:** tidak boleh di masa depan.
  - **No. batch:** kosongkan untuk nomor otomatis `GB-<kode jenis>-yymmdd-urutan` (contoh nomor terlihat di placeholder). Nomor yang sudah pernah dipakai ditolak.
- **Kotak abu-abu (preview):** "Total RpX · setelah sortasi ±Y kg" (Y = berat × 0,96).
- **Simpan:** dibuat batch green bean (sisa = berat, kedaluwarsa = tanggal + 12 bulan) dan mutasi "Penerimaan".
- **Riwayat penerimaan (30 terakhir):** Tanggal, No. batch, Pemasok, Jenis, Kg, Harga/kg, Sortasi (badge "Sudah · cacat X kg" atau "Belum").

### 3.4 Produksi (Owner, Produksi)
**Gambar:** `11-produksi-sortasi.png`, `12-produksi-sangrai.png`, `13-produksi-giling.png`, `14-produksi-kemas.png`

Tab: **1. Sortasi → 2. Sangrai → 3. Giling → 4. Kemas → Riwayat.** Panel kanan menampilkan **Parameter konversi** (cacat 4%, yield 82%, susut giling 1%, "Ubah di menu Pengaturan"). Setelah menyimpan, panel ini berganti jadi **Hasil tercatat**: batch hasil, input, output, dan "Batch bahan yang dipotong (FIFO)".

**1. Sortasi**
- **Batch green bean (belum disortasi):** hanya batch yang belum disortasi. Kalau semua sudah, muncul "Semua batch green bean sudah disortasi. Catat penerimaan baru dulu."
- **Berat biji cacat (kg):** kalau dikosongkan, otomatis 4% dari sisa batch (dibulatkan 0,1 kg). Hint "Standar 4% = X kg".
- **Tanggal**.
- Preview "Green bean bersih: X kg (Y% cacat)".
- **Simpan:** sisa batch berkurang sebesar kg cacat, batch ditandai **sudah sortasi**, mutasi "Sortasi (cacat)", dan kg cacat dicatat di penerimaan (dipakai untuk % cacat pemasok).
- **Penting:** green bean yang **belum** disortasi tidak bisa disangrai atau dikemas.

**2. Sangrai**
- **Jenis kopi**, **Green bean disangrai (kg)** (hint "Tersedia (sudah sortasi): X kg · belum sortasi Y kg"), **Tanggal sangrai**.
- Link **"Isi dari rekomendasi: sangrai X kg roast bean = Y kg green bean bersih"**: mengisi kg green = kg sangrai rekomendasi ÷ 0,82 (dibulatkan ke atas 0,1).
- Preview "Hasil roast bean = X × 82% = Y kg" dan **Pratinjau pemotongan FIFO** (batch green mana dipotong berapa). Kalau stok tidak cukup: "Stok kurang X kg" dan penyimpanan ditolak.
- **Simpan:** batch green (yang sudah sortasi) dipotong FIFO (mutasi "Sangrai (pakai)"), lalu dibuat batch roast curah baru `RB-<kode>-yymmdd-urutan` seberat green × 0,82, kedaluwarsa + 8 minggu (mutasi "Sangrai (hasil)").

**3. Giling**
- **Jenis**, **Roast bean digiling (kg)** (hint stok roast curah), **Tanggal**.
- Preview "Hasil bubuk = X × (1 − 1%) = Y kg" + pratinjau FIFO.
- **Simpan:** roast curah dipotong FIFO, lalu dibuat batch bubuk curah `BK-<kode>-yymmdd-urutan` seberat roast × 0,99, kedaluwarsa + 4 minggu.

**4. Kemas**
- **Bentuk produk** (Green bean / Roast bean / Bubuk). Green dikemas langsung tanpa disangrai, tapi harus sudah disortasi.
- **Jenis**, **Kemasan** (200 g / 500 g / 1 kg), **Jumlah kemasan (pcs)** (bilangan bulat; hint stok curah), **Tanggal produksi**.
- Preview "Butuh X curah Y kg" (= pcs × gram ÷ 1000) + pratinjau FIFO.
- **Simpan:** curah dipotong FIFO, lalu dibuat batch kemasan dengan nomor `PG` (green) / `PR` (roast) / `PB` (bubuk) + kode jenis + ukuran (`200`, `500`, `1K`), mis. `PR-ARA200-261130-139`.
  - **Kedaluwarsa:** roast dan bubuk = tanggal **kemas** + 8 minggu / 4 minggu. Green = ikut kedaluwarsa batch green asalnya.
  - **Stok pouch kemasan tidak dikurangi** (tidak dilacak).

**Riwayat:** 60 produksi terakhir: Tanggal, Tahap (badge), Produk, Input (kg), Output (kg atau pcs; untuk sortasi ditambah "(cacat X kg)"), Batch hasil.

### 3.5 Stok & Batch (semua peran)
**Gambar:** `20-kasir-stok-batch.png`, `15-produksi-kartu-stok.png`, `16-produksi-stock-opname.png`, `26-m-stok-batch.png`

- **Untuk apa:** melihat stok per batch dengan urutan FIFO, riwayat mutasi, dan (selain kasir) melakukan stock opname.
- **Dropdown item:** dua grup. "SKU kemasan" (27 SKU, dengan stok pcs) dan "Curah (kg)" (9 item curah, dengan stok kg). Saat dibuka dari menu, halaman langsung menampilkan **item yang terakhir berubah** (mis. yang baru dijual). Dari link transaksi, item itu yang terbuka.

**Tab Batch FIFO**
- **Judul kartu:** "<item> — total X pcs/kg".
- Kotak centang **Tampilkan batch habis:** menampilkan batch yang sisanya 0 (tampil pudar).
- **Kolom:**
  - **FIFO:** "Keluar dulu" = batch yang akan dipotong berikutnya; "#2", "#3" = urutan antrean.
  - **No. batch:** untuk green curah ada badge "sortasi" / "belum sortasi".
  - **Tgl produksi/terima**.
  - **Awal:** jumlah saat batch dibuat.
  - **Terpakai:** total yang sudah keluar dari batch ini (jual + dipakai produksi + opname minus).
  - **Sisa:** stok batch sekarang.
  - **Mutasi terakhir:** jenis, jumlah, tanggal; badge "hari ini" kalau terjadi hari ini.
  - **Kedaluwarsa:** tanggal + badge sisa hari (kuning ≤ 14 hari, merah "lewat").
- **Baris berwarna krem/oranye muda** = batch ini dipotong (keluar) hari ini.
- **Ketuk baris:** muncul **Riwayat batch** ("masuk X · terpakai Y (terjual Z) · sisa W") dan daftar mutasi terbaru (maks. 30) dengan no. invoice untuk penjualan.
- **Di HP:** tabel lebar, **geser ke kanan** untuk melihat Terpakai dan Sisa.
- Kalau halaman ini terbuka di **tab lain di browser yang sama**, angkanya ikut berubah otomatis setelah kasir menjual (tanpa reload).

**Tab Kartu stok**
- Semua mutasi item itu, terbaru di atas (maks. 300 baris): Tanggal, Mutasi (+ catatan, mis. alasan opname), No. batch, Masuk, Keluar, **Saldo** berjalan.
- **Ekspor CSV**.

**Tab Stock opname** (Owner, Produksi)
- **Batch:** daftar batch aktif dengan "sisa sistem".
- **Jumlah fisik:** desimal untuk kg, bulat untuk pcs.
- **Alasan:** Kemasan rusak/bocor, Selisih hitung fisik, Sampel/tester, Hilang, Kedaluwarsa dibuang.
- **Catatan (opsional)**.
- Preview **Selisih** (fisik − sistem).
- **Simpan penyesuaian:** sisa batch diganti jadi angka fisik, mutasi "Stock opname" sebesar selisih (dengan alasan), dan baris baru di **Riwayat stock opname** (Tanggal, Batch, Sistem → Fisik, Alasan).

### 3.6 Peramalan (Owner)
**Gambar:** `03-owner-peramalan-sma4.png`, `04-owner-peramalan-pembanding.png`, `23-m-peramalan.png`

- **Untuk apa:** meramal penjualan minggu ini dengan **SMA-4** dan mengukur akurasinya. Ramalan inilah yang dipakai Rekomendasi.
- **Pilihan atas:**
  - **Ramal per:** SKU (satu produk kemasan) atau Bentuk (mis. semua Roast bean, bisa per jenis atau semua jenis).
  - **SKU** (bawaan: Roast bean Arabika 200 g, contoh Tabel 2 proposal).
  - **Periode data:** 8 / 12 / 16 minggu terakhir.
- **Tabel SMA-4 (kg):** kolom Minggu (dengan tanggal Senin), Aktual (kg), Ramalan SMA-4 (kg), Selisih absolut (kg), Error (%).
  - Baris "1-4" hanya berisi aktual (belum bisa diramal).
  - Baris terakhir "**N (minggu ini)**": aktual "?" karena minggu ini belum selesai, dan berisi ramalan.
  - Di bawah tabel: rumus F(t+1), contoh F(5), baris MAPE lengkap dengan angkanya, badge **Kategori Lewis**.
- **Kartu Hasil ramalan SMA-4:** Ramalan minggu ini (kg), MAPE (%), MAD (kg), badge Lewis, alasan memilih SMA-4.
- **Kotak lipat "Perbandingan akurasi (MAPE/MAD)"** ("pembanding saja, bukan metode utama"), tertutup secara bawaan. Kalau dibuka:
  - Penjelasan "Kenapa ada metode lain?".
  - Tiga kartu (SMA-4, WMA-4, SES), masing-masing dengan ramalan, MAD, MAPE, kategori. Badge **Dipakai** selalu di SMA-4. Badge **MAPE terkecil** ada di metode yang error-nya paling kecil (bisa SMA-4, bisa yang lain).
  - Slider **Alpha SES** (0,05–0,95). Menggeser slider **menyimpan α ke Pengaturan**.
  - Garis WMA-4 dan SES ikut muncul di grafik selama kotak terbuka.
- **Grafik Aktual vs ramalan:** M1…Mn + "M(n+1)*" = minggu ini.
- **Ekspor CSV**.
- **Bingung umum:**
  - "Kenapa minggu ini tidak dihitung?" Karena belum selesai. Ramalan dihitung dari minggu-minggu yang sudah lengkap (Senin–Minggu).
  - "Kalau WMA/SES MAPE-nya lebih kecil, kenapa tidak dipakai?" Lihat FAQ 8.1 no. 3.
  - Kalau aktual sebuah minggu = 0, Error (%) tertulis 0,00 padahal minggu itu **tidak ikut** dihitung MAPE. Biasanya ini tanda data contoh basi → Reset.

### 3.7 Rekomendasi (Owner; Produksi lihat saja)
**Gambar:** `05-owner-rekomendasi.png`, `24-m-rekomendasi.png`

- **Untuk apa:** menjawab dua pertanyaan minggu ini, per jenis kopi: **berapa kg roast bean disangrai** dan **berapa kg green bean dibeli**.
- **Tab jenis:** Arabika / Robusta / Liberika.
- **Dua kartu besar:**
  - **Sangrai minggu ini** (kg roast, plus "≈ X kg green bersih" = sangrai ÷ 0,82).
  - **Beli green bean** (merah kalau > 0 "stok green tidak cukup", hijau kalau 0 "stok green mencukupi").
- **Perhitungan langkah demi langkah (11 langkah).** Tiap langkah berisi judul, kalimat penjelasan, rumus, angka yang dimasukkan, hasil, dan tombol **"apa ini?"** (Apa ini / Rumus / Contoh). Urutan langkah: ramalan roast → ramalan bubuk setara roast → total kebutuhan D → safety stock → ROP → stok roast setara → **roast disangrai** → green mentah dibutuhkan → green untuk SKU green → stok green setara mentah → **green dibeli**. Perhitungan lengkapnya ada di bagian 5.3.
- **Kartu Parameter:**
  - **z (tingkat layanan)** dan **Lead time (minggu)** bisa diubah Owner. Perubahan langsung tersimpan ke Pengaturan dan semua angka ikut berubah.
  - Kotak info yield, sortasi, susut giling, σ, masing-masing dengan "apa ini?".
- **Status stok roast:** stok setara vs ROP. Badge "Di bawah ROP — jadwalkan sangrai" atau "Di atas ROP".
- **Semua jenis:** ringkasan sangrai/beli tiap jenis.
- **Bingung umum:**
  - "Beli 0 kg padahal sangrai 20 kg?" Artinya stok green bean di gudang masih cukup untuk sangrai itu.
  - "Kenapa pakai rata-rata 16 minggu untuk σ tapi 4 minggu untuk ramalan?" Ramalan SMA-4 sesuai proposal (4 minggu). σ butuh data lebih panjang supaya stabil.
  - Kalau mengosongkan kotak z, z tersimpan **0** dan safety stock jadi 0. Isi lagi 1,65.

### 3.8 Pemasok (Owner, Produksi)
**Gambar:** `06-owner-pemasok.png`

- **Untuk apa:** menilai pemasok secara sederhana.
- **Tiap kartu:** nama, badge (Green bean <jenis> / Kemasan), kota · telepon (disamarkan) · lead time (hari).
  - **Biji cacat:** total kg cacat ÷ total kg diterima (hanya penerimaan yang sudah disortasi).
  - **Tepat waktu:** % penerimaan yang tanggal terimanya ≤ tanggal dijanjikan.
  - **Tren harga:** % perubahan harga penerimaan terakhir dibanding yang pertama (merah kalau naik).
  - Grafik garis harga, jumlah penerimaan, total kg/pcs, total Rp.
- **Tambah pemasok** (hanya Owner): Nama, Jenis pasokan, Jenis kopi, Kota, Lead time (hari).
- **Catatan:** lead time pemasok **belum dipakai** di hitungan Rekomendasi (yang dipakai lead time global 1 minggu).

### 3.9 Laporan (Owner)
**Gambar:** `07-owner-laporan.png`

- **Tombol Cetak / Simpan PDF** (lewat dialog cetak browser).
- **1. Laporan stok:** ringkasan kg per bentuk, lalu per SKU: Stok (pcs), Stok (kg), ROP (kg), Status (Aman / Di bawah ROP). CSV-nya juga memuat rata-rata permintaan dan safety stock.
- **2. Laporan penjualan:** filter **Dari / Sampai** (bawaan 28 hari terakhir), jumlah transaksi, Rp B2B vs konsumen akhir, lalu per SKU: Qty, Kg, Pendapatan.
- **3. Laporan peramalan (SMA-4, 8 minggu):** per SKU: Ramalan (kg), MAPE SMA-4, Lewis, dan kolom **Terbaik** (metode dengan MAPE terkecil, sebagai info).
- **4. Laporan rekomendasi:** per jenis: Kebutuhan, SS, ROP, Stok, Sangrai, Beli green (semua kg).
- Tiap bagian punya tombol **CSV**.

### 3.10 Pengaturan (Owner)
**Gambar:** `08-owner-pengaturan.png`

- **Semua angka tersimpan saat kursor keluar dari kotak** (muncul toast "Pengaturan disimpan").
- **Parameter produksi:** Biji cacat sortasi (%), Rendemen sangrai (%), Susut giling (%), Peringatan kedaluwarsa (hari), Umur simpan green (bulan) / roast (minggu) / bubuk (minggu). Mengubah umur simpan hanya berlaku untuk batch **baru**.
- **Parameter peramalan & persediaan:** z, Lead time (minggu), Alpha SES.
- **Jenis kopi:** ubah nama/kode, hapus (hanya kalau belum punya batch), tambah jenis baru.
- **Bentuk produk & kemasan:** ubah label 3 bentuk, tambah/hapus ukuran kemasan (hapus hanya kalau belum dipakai).
- **Harga jual per kg (Rp)** per jenis × bentuk.
- **Pelanggan:** tambah (nama + segmen), hapus (tidak bisa untuk walk-in atau pelanggan yang sudah bertransaksi).
- **Reset data demo** (pojok kanan atas): menghapus semua data di browser ini dan membuat data contoh baru.
- **Hati-hati:** angka 100% untuk cacat atau susut giling belum ditolak dan bikin Rekomendasi kacau (NaN). Pakai angka wajar.

---

## 4. Satu cerita utuh dengan angka asli (data contoh 1 Des 2026)

Data contoh dibuat otomatis berdasarkan tanggal pertama kali dibuka. Angka di bawah persis dari data contoh yang dibuat **Selasa 1 Des 2026** (sudah dicocokkan dengan live). Di hari lain nomor batch dan tanggal bergeser {{cek}}, tapi alurnya sama.

**Langkah 1, Penerimaan.** 11 Nov 2026, KT Argopuro Arabika mengirim **150 kg** green bean Arabika @ Rp94.000/kg.
- Batch baru **`GB-ARA-261111-025`**: sisa 150 kg, belum sortasi, kedaluwarsa 11 Nov 2027.
- Total pembelian = 150 × 94.000 = **Rp14.100.000**.

**Langkah 2, Sortasi.** 12 Nov: biji cacat **6,1 kg** dibuang (standar 4% = 6,0 kg).
- Sisa = 150 − 6,1 = **143,9 kg** green bersih (cacat 4,07%). Batch jadi "sudah sortasi".
- Kartu stok: "Sortasi (cacat) −6,1".

**Langkah 3, Sangrai (FIFO antar batch green).**
- 16 Nov: disangrai 71 kg green. Batch tertua `GB-ARA-261028-022` masih sisa **68,8 kg** → habis dipakai, kurangnya **2,2 kg** diambil dari `GB-ARA-261111-025`. Hasil 71 × 0,82 = **58,22 kg** roast (`RB-ARA-261116-043`).
- 23 Nov: disangrai **75 kg** green, semuanya dari `GB-ARA-261111-025` (batch 022 sudah habis). Hasil 75 × 0,82 = **61,50 kg** roast → batch **`RB-ARA-261123-046`**, kedaluwarsa 18 Jan 2027.
- 30 Nov: 41 kg lagi dari batch 025. Selain itu, batch 025 juga dipakai untuk **mengemas green bean langsung** (SKU green) sebanyak 1 + 1 + 3 + 1 + 3 + 1 + 2 = 12 kg pada 16, 23, dan 30 Nov. Sisa batch sekarang = 143,9 − 2,2 − 75 − 41 − 12 = **13,7 kg** (cocok dengan tab Kartu stok item "Green bean Arabika (curah)").

**Langkah 4, Giling.** 23 Nov: 16 kg roast digiling.
- FIFO: **0,16 kg** dari sisa batch lama `RB-ARA-261116-043` + **15,84 kg** dari `RB-ARA-261123-046`.
- Hasil 16 × 0,99 = **15,84 kg** bubuk (`BK-ARA-261123-046`).

**Langkah 5, Kemas.** 23 Nov: **110 pcs** Roast bean Arabika 200 g.
- Butuh 110 × 200 g = **22 kg** roast curah, dipotong dari `RB-ARA-261123-046`.
- Batch kemasan baru **`PR-ARA200-261123-131`**: awal 110 pcs, kedaluwarsa 23 Nov + 8 minggu = **18 Jan 2027**.
- Senin 30 Nov dikemas lagi **60 pcs** dari roast `RB-ARA-261130-049` → batch **`PR-ARA200-261130-139`**.

**Langkah 6, Kasir menjual.** Sampai Senin 30 Nov, batch `…131` sudah terjual **101 pcs** (terakhir INV-261130-0900 sebanyak 3 pcs), sisa **9**. Batch `…139` masih utuh 60. Total stok SKU = **69 pcs**.
- Selasa 1 Des, kasir menjual **12 pcs** ke konsumen umum.
- FIFO: **9 pcs dari `PR-ARA200-261123-131`** (batch tertua, langsung habis) + **3 pcs dari `PR-ARA200-261130-139`**.
- Total 12 × Rp57.000 = **Rp684.000**. Kartu hasil menampilkan dua chip batch: `…131 −9` dan `…139 −3`.

**Langkah 7, Stok & Batch menampilkannya.** Buka Stok & Batch → Roast bean Arabika 200 g:
- Total jadi **57 pcs**.
- `…131` hilang dari daftar (sisa 0). Centang **Tampilkan batch habis** untuk melihatnya: Awal 110, Terpakai −110, Sisa 0, pudar.
- `…139` sekarang bertanda **Keluar dulu**: Awal 60, **Terpakai −3**, **Sisa 57**, Mutasi terakhir "Penjualan −3 · 1 Des 2026" + badge **hari ini**, baris berwarna.
- Ketuk baris → riwayat menunjukkan no. invoice penjualan tadi.
- Tab **Kartu stok** menampilkan dua baris "Penjualan" (−9 di batch 131, −3 di batch 139) dengan saldo turun 69 → 60 → 57.

**Langkah 8, Penjualan masuk ke peramalan.**
- Peramalan memakai **minggu yang sudah selesai**. Penjualan Selasa ini masuk ke "minggu ini" (mulai Senin 30 Nov), baru dipakai sebagai **aktual** mulai Senin 7 Des.
- 8 minggu terakhir SKU ini (Senin 5 Okt … 23 Nov), dalam kg: **20, 18, 21, 19, 22, 20, 19, 21**. Persis **Tabel 2 proposal**. Ramalan minggu ini = (22 + 20 + 19 + 21) / 4 = **20,50 kg** = 102,5 bungkus 200 g. Hitungan lengkap di bagian 5.1.
- Status SKU ini (Dashboard/Laporan): ROP SKU = rata-rata 8 minggu 20 kg × 1 + SS 2,16 = **22,16 kg**. Stok 69 pcs = 13,8 kg < 22,16 → **merah, di bawah ROP**. Setelah jual 12 pcs: 57 pcs = 11,4 kg.

**Langkah 9, Rekomendasi Arabika.** Rekomendasi menjumlahkan **semua** SKU roast Arabika (200 g + 500 g + 1 kg + curah) dan bubuk Arabika, dalam kg. Sebelum penjualan 12 pcs tadi: sangrai **20,06 kg**, beli green **0 kg** (detail di bagian 5.3). Penjualan 12 pcs × 0,2 kg = 2,4 kg menurunkan stok roast setara sebesar 2,4 kg, jadi rekomendasi sangrai naik jadi **22,46 kg**.

---

## 5. Rumus, dihitung sampai selesai

### 5.1 SMA-4 dengan Tabel 2 (Roast bean Arabika 200 g, kg)

Rumus: **F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4**. F = ramalan, D = penjualan aktual.

| Minggu | Aktual D | Ramalan F (SMA-4) | Selisih absolut \|D − F\| | Error % = selisih ÷ D × 100 |
|---|---|---|---|---|
| 1–4 | 20, 18, 21, 19 | – | – | – |
| 5 | 22 | (20 + 18 + 21 + 19)/4 = 78/4 = **19,50** | 2,50 | 2,5/22 = **11,36** |
| 6 | 20 | (18 + 21 + 19 + 22)/4 = 80/4 = **20,00** | 0,00 | **0,00** |
| 7 | 19 | (21 + 19 + 22 + 20)/4 = 82/4 = **20,50** | 1,50 | 1,5/19 = **7,89** |
| 8 | 21 | (19 + 22 + 20 + 19)/4 = 80/4 = **20,00** | 1,00 | 1/21 = **4,76** |
| 9 (minggu ini) | ? | (22 + 20 + 19 + 21)/4 = 82/4 = **20,50** | – | – |

- **MAPE** = (11,36 + 0,00 + 7,89 + 4,76) / 4 = 24,01 / 4 = **6,0025%**. Error tiap minggu dibulatkan 2 desimal dulu baru dirata-rata, sama seperti proposal.
- **MAD** = (2,5 + 0 + 1,5 + 1) / 4 = **1,25 kg**.
- **Kategori Lewis (1982):** 6,0025% < 10% → **Sangat akurat (highly accurate)**.
- **Pembanding (minggu 5–8 yang sama):**
  - **WMA-4** (bobot 1, 2, 3, 4 ÷ 10): F5 = (20·1 + 18·2 + 21·3 + 19·4)/10 = 19,5; F6 = 20,5; F7 = 20,5; F8 = 19,9; F9 = 20,3. Error 11,36; 2,50; 7,89; 5,24 → **MAPE 6,7475%**, MAD 1,40 kg.
  - **SES α = 0,3** (F1 = D1 = 20, lalu F(t+1) = 0,3·D(t) + 0,7·F(t)): F5 = 19,616; F6 = 20,331; F7 = 20,232; F8 = 19,862; F9 = 20,20. Error 10,84; 1,66; 6,48; 5,42 → **MAPE 6,10%**, MAD 1,27 kg.
  - Urutan: **SMA-4 6,00% < SES 6,10% < WMA-4 6,75%**. Untuk SKU ini SMA-4 sekaligus yang paling akurat.

### 5.2 Safety stock dan ROP, contoh PRD (Tabel 2 saja)

Data 8 minggu: 20, 18, 21, 19, 22, 20, 19, 21.
- Rata-rata d̄ = 160/8 = **20 kg**.
- Selisih dari rata-rata: 0, −2, 1, −1, 2, 0, −1, 1. Kuadrat: 0, 4, 1, 1, 4, 0, 1, 1 → jumlah 12.
- **σ** (sampel) = √(12 / (8 − 1)) = √1,714 = **1,309 kg**.
- **SS** = z × σ × √LT = 1,65 × 1,309 × √1 = **2,16 kg**.
- **ROP** = d̄ × LT + SS = 20 × 1 + 2,16 = **22,16 kg**. (Ini juga ROP SKU yang tampil di Dashboard dan Laporan.)
- Dengan stok contoh roast 5 kg dan green 10 kg (contoh di PRD):
  - Sangrai = 20,50 + 2,16 − 5 = **17,66 kg**
  - Green dibutuhkan = 17,66 ÷ 0,82 ÷ 0,96 = **22,43 kg**
  - Green dibeli = 22,43 − 10 = **12,43 kg**

### 5.3 Rekomendasi asli di aplikasi: Arabika, 1 Des 2026 (sebelum penjualan contoh)

Rekomendasi dihitung **per jenis kopi**, gabungan semua SKU + curah, dalam kg. Parameter: z 1,65, LT 1 minggu, yield 0,82, sortasi 0,04, susut giling 0,01.

| # | Langkah | Rumus | Angka | Hasil |
|---|---|---|---|---|
| 1 | Ramalan roast (SMA-4) | rata-rata 4 minggu roast Arabika (semua ukuran) | (45,5 + 41,0 + 42,0 + 44,5) / 4 | **43,25 kg** |
| 2 | Ramalan bubuk → setara roast | F_bubuk ÷ (1 − 0,01) | (17,8 + 17,5 + 16,6 + 16,9)/4 = 17,20 ÷ 0,99 | **17,37 kg** |
| 3 | Total kebutuhan D | 1 + 2 | 43,25 + 17,37 | **60,62 kg** |
| 4 | Safety stock | z × σ × √LT. σ dari 16 minggu permintaan setara roast | 1,65 × 2,52 × √1 | **4,16 kg** |
| 5 | ROP | d̄(16 minggu) × LT + SS | 58,44 × 1 + 4,16 | **62,60 kg** |
| 6 | Stok roast setara | roast (curah + kemasan) + bubuk ÷ 0,99 | 30,58 + 14,00 ÷ 0,99 | **44,72 kg** |
| 7 | **Roast disangrai** | max(0, D + SS − stok) | 60,62 + 4,16 − 44,72 | **20,06 kg** (kartu: 20,1) |
| 8 | Green mentah dibutuhkan | roast ÷ yield ÷ (1 − sortasi) | 20,06 ÷ 0,82 ÷ 0,96 | **25,49 kg** |
| 9 | Green untuk SKU green bean | F_green ÷ (1 − sortasi) | 4,40 ÷ 0,96 | **4,58 kg** |
| 10 | Stok green setara mentah | belum sortasi + sudah sortasi ÷ 0,96 | 0 + 159,00 ÷ 0,96 | **165,63 kg** |
| 11 | **Green dibeli** | max(0, 8 + 9 − 10) | 25,49 + 4,58 − 165,63 = negatif | **0 kg** |

Cara membaca:
- Stok roast setara (44,72) di bawah ROP (62,60) → badge "Di bawah ROP — jadwalkan sangrai".
- Gudang masih punya ±159 kg green bersih, jauh di atas kebutuhan ±30 kg → tidak perlu beli.
- Kartu besar "≈ X kg green bersih" = 20,06 ÷ 0,82 = 24,5 kg. Ini angka yang diisi tombol "Isi dari rekomendasi" di Produksi → Sangrai.
- Robusta di hari yang sama: sangrai 20,4 kg, beli 0. Liberika: stok setara 21,9 kg > kebutuhan 15,0 + SS 1,1 → sangrai 0.

---

## 6. Tur terpandu 10 menit

Mulai dari data bersih: login Owner → **Reset data demo** → OK. Angka di bawah dari data 1 Des {{cek}}.

**Owner (±4 menit)**
1. Login → ketuk **Owner**. *Perhatikan:* menu lengkap 10 item di kiri.
2. **Dashboard.**
   - *Perhatikan* 3 kartu stok (green ±268 kg) dan kartu Rekomendasi: Arabika "Perlu sangrai 20,1 kg".
   - *Perhatikan* daftar "Di bawah reorder point" dan matriks SKU yang angkanya merah (lihat 3.1 kenapa banyak).
3. **Peramalan.**
   - *Perhatikan* tabel = Tabel 2 proposal: 20, 18, 21, 19 | 22 → 19,50 | 20 → 20,00 | 19 → 20,50 | 21 → 20,00 | minggu ini **20,50**.
   - *Perhatikan* MAPE **6,0025%**, MAD 1,25 kg, badge **Sangat akurat**.
4. Klik **Perbandingan akurasi**. *Perhatikan:* SMA-4 bertanda **Dipakai** + **MAPE terkecil**; WMA-4 6,75%, SES 6,10%. Geser **Alpha SES** → MAPE SES berubah. Kembalikan ke 0,30.
5. **Rekomendasi** → Arabika.
   - *Perhatikan* 2 kartu (sangrai 20,1 kg / beli 0,0 kg), lalu ikuti 11 langkah dari atas ke bawah. Buka **apa ini?** di langkah 4 (safety stock).
   - Ubah **z** dari 1,65 ke **2,33**: safety stock naik (4,16 → ±5,9 kg) dan sangrai ikut naik. Kembalikan ke 1,65.
6. **Pemasok:** % cacat, % tepat waktu, tren harga tiap pemasok.
7. **Laporan:** klik **CSV** di "1. Laporan stok", lalu **Cetak / Simpan PDF** (batalkan saja).

**Staf Produksi/Gudang (±3,5 menit)**

8. Sidebar → **Ganti peran** → **Staf Produksi/Gudang**. *Perhatikan:* Peramalan, Laporan, Pengaturan, dan Penjualan hilang.
9. **Penerimaan:** pemasok KT Argopuro Arabika, **30** kg, harga 95000, no. batch `UJI-001` → **Simpan penerimaan**. *Perhatikan:* baris baru di riwayat, badge **Belum** (sortasi).
10. **Produksi → 1. Sortasi:** pilih `UJI-001`, kosongkan berat cacat → Simpan. *Perhatikan:* cacat otomatis 1,2 kg, sisa **28,80 kg**.
11. **2. Sangrai:** Arabika, **20** kg. *Perhatikan:* preview hasil **16,40 kg**, dan Pratinjau FIFO memotong batch green **tertua** dulu (bukan `UJI-001`, karena itu yang paling baru). Simpan, lalu catat nomor `RB-ARA-…`.
12. **4. Kemas:** Roast bean, Arabika, 200 g, **50** pcs → Simpan. *Perhatikan:* batch baru `PR-ARA200-…` dan potongan dari roast curah.
13. **Stok & Batch** → item "Roast bean Arabika (curah)". *Perhatikan:* batch `RB-…` baru, kolom Terpakai, baris berwarna karena dipotong hari ini.

**Kasir (±2,5 menit)**

14. **Ganti peran** → **Kasir**. *Perhatikan:* cuma Dashboard, Penjualan, Stok & Batch.
15. **Penjualan:** Konsumen akhir, filter Roast bean, ketuk **Arabika 200 g**. Ubah jumlah jadi lebih besar dari sisa batch lama (lihat "Stok N pcs"; batch baru dari langkah 12 = 50 pcs, jadi isi N − 50 + 5) → **Simpan transaksi**. *Perhatikan:* chip batch: batch lama habis duluan, baru batch `PR-ARA200-…` dari langkah 12 dipotong 5.
16. Klik **Lihat sisa batch di Stok & Batch →**. *Perhatikan:* batch baru jadi **Keluar dulu**, Terpakai −5, badge **hari ini**. Ketuk baris → riwayat dengan no. INV.
17. Coba buka `/pengaturan` di address bar → otomatis kembali ke Dashboard (kasir tidak punya akses).

---

## 7. Penyimpanan data, batasan, dan di luar lingkup

### 7.1 Di mana data disimpan
- Semua data disimpan di **IndexedDB browser masing-masing**. Tidak ada server atau database online.
- Artinya:
  - HP kasir dan laptop owner **punya data sendiri-sendiri**, tidak saling sinkron.
  - Penguji A dan penguji B tidak saling melihat transaksi.
  - **scm.tiyoouw.app dan dopy-scm.vercel.app juga datanya terpisah** (beda alamat = beda penyimpanan).
  - Beberapa **tab di browser yang sama** saling sinkron otomatis.
  - Menghapus data situs/riwayat browser = data hilang. Mode samaran bisa memakai penyimpanan sementara.
- **Data contoh** dibuat saat pertama dibuka: 16 minggu ke belakang dari hari itu, ±900 transaksi, 543 batch, 3 pemasok green + 1 pemasok kemasan, 5 kafe + walk-in. Penjualan Roast Arabika 200 g di 8 minggu terakhir sengaja dibuat = Tabel 2.
- **Reset data demo** (sidebar / Menu HP / Pengaturan): konfirmasi → semua data di browser itu dihapus dan data contoh dibuat ulang **berdasarkan tanggal hari ini**.
- **Data contoh bisa basi:** data contoh tidak diperbarui otomatis. Kalau dibuka lagi minggu-minggu kemudian, minggu terakhir jadi 0 kg, Tabel 2 bergeser, MAPE bisa ratusan persen, dan rekomendasi turun. **Solusi: Reset data demo** sebelum demo.

### 7.2 Batasan perhitungan (jujur)
- **Lead time** satu angka global (1 minggu) untuk sangrai dan beli. Lead time per pemasok (3/5/7 hari) hanya ditampilkan di Pemasok. Safety stock hanya ditambahkan ke kg sangrai, green bean tidak punya safety stock sendiri.
- **Minggu berjalan:** ramalan dihitung untuk satu minggu penuh, sementara stok sudah berkurang oleh penjualan sejak Senin. Makin akhir minggu, rekomendasi sangrai cenderung **lebih besar** dari seharusnya {{cek}} (keterbatasan rumus saat ini).
- **Kedaluwarsa kemasan roast/bubuk** dihitung dari tanggal **kemas**, bukan dari batch bahan. Batch yang sudah kedaluwarsa **tidak otomatis dilewati** FIFO. Peringatannya hanya muncul di Dashboard dan badge.
- **Rekomendasi per jenis kopi** (kg), tidak dipecah jadi rencana kemas per SKU (pcs).
- Input belum dijaga ketat: z kosong tersimpan 0; cacat/susut 100% bikin NaN; opname boleh melebihi jumlah awal batch.

### 7.3 Di luar lingkup (sesuai PRD/proposal)
- Stok bahan kemasan (pouch) per pcs. Penerimaan kemasan hanya ada di data contoh (untuk menilai pemasok kemasan), tidak ada form-nya.
- Login dengan kata sandi, multi-pengguna real-time, dan sinkron cloud (roadmap: database cloud lewat `DataRepository`).
- Akuntansi lengkap, hutang-piutang, pembayaran digital, dan pengantaran.
- Budidaya, fermentasi pemasok, pemasaran digital, dan kelayakan investasi alat (batasan proposal §2.4).
- Portal self-order B2B (roadmap proposal §6.3).

---

## 8. FAQ

### 8.1 Tiga pertanyaan Dewi (23 Nov), sudah diperbaiki

**1. "Kasir jual, kok di Stok & Batch tidak kelihatan berkurang?"**
Sekarang langsung kelihatan:
- Halaman Stok & Batch membuka item yang terakhir dijual.
- Batch tertua dipotong; kolom **Terpakai** dan **Sisa** berubah; baris berwarna dan ada badge **hari ini**.
- Ketuk baris untuk riwayat dengan no. invoice. Tab lain di browser yang sama ikut update tanpa reload.
- Syaratnya: **browser/perangkat yang sama** (data per perangkat). Di HP, geser tabel ke kanan untuk melihat Terpakai/Sisa.

**2. "Parameter di Rekomendasi itu apa saja?"**
Ke-11 langkah dan 6 parameter (z, lead time, yield, sortasi, susut giling, σ) punya tombol **apa ini?** berisi arti, rumus, dan contoh angka. Ringkasnya:
- **z** = seberapa yakin tidak kehabisan (1,65 ≈ 95%).
- **σ** = seberapa naik-turun penjualan.
- **Lead time** = waktu tunggu sampai barang siap.
- **Yield** = roast per kg green (82%).
- **Sortasi** = cacat yang dibuang (4%).
- **Susut giling** = berat hilang saat digiling (1%).

**3. "Kenapa ada tiga metode peramalan? Yang dipakai yang mana?"**
- Yang dipakai **SMA-4**, sesuai proposal §5.1. WMA-4 dan SES hanya **pembanding** (dilipat, label "pembanding saja") untuk membuktikan SMA-4 sudah tepat. Di Tabel 2: SMA-4 6,00% < SES 6,10% < WMA-4 6,75%.
- Di beberapa SKU lain, WMA/SES bisa sedikit lebih kecil, atau MAPE SMA-4 sedikit di atas 10%. Proposal §6.3 menyebut peramalan adaptif (WMA/SES) sebagai **pengembangan berikutnya** bila MAPE bulanan > 10%. Jadi itu kandidat pengembangan, bukan kesalahan.

### 8.2 Pertanyaan dosen yang mungkin muncul

- **Kenapa SMA-4?** Sesuai proposal: sederhana, bisa dihitung pemilik tanpa software, permintaan kopi relatif stabil. MAPE contoh 6% = sangat akurat (Lewis 1982).
- **Kenapa MAPE, bukan error biasa?** MAPE dalam persen, jadi bisa dibandingkan antar-produk yang volumenya beda. MAD (kg) ditampilkan juga supaya mudah dibayangkan.
- **Bagaimana FIFO dijamin?** Setiap pemakaian (jual, sangrai, giling, kemas) memanggil satu fungsi alokasi yang mengurutkan batch berdasarkan tanggal (lalu urutan dibuat) dan memotong dari yang tertua. Buktinya: chip batch di struk dan kartu stok. Unit test memeriksa urutan ini.
- **Dari mana safety stock dan ROP?** SS = z·σ·√LT, ROP = d̄·LT + SS (bagian 5.2). Proposal §6.3 menyebutnya sebagai pengembangan; aplikasi sudah menyediakannya.
- **Kenapa green bean yang dibeli 0?** Karena stok green setara mentah (±166 kg) masih jauh di atas kebutuhan minggu ini (±30 kg). Lihat 5.3.
- **Satuannya kg atau pcs?** Peramalan, SS, ROP, dan rekomendasi dalam **kg produk jadi**. Penjualan dan stok kemasan dalam **pcs**, dikonversi ke kg dengan berat kemasan (pcs × gram ÷ 1000).
- **Bubuk kok dihitung ke roast?** Karena bubuk dibuat dari roast. Yang disangrai roast, jadi kebutuhan bubuk diubah ke kg roast (÷ 0,99).
- **Datanya asli?** Tidak. Data contoh rekaan yang konsisten: semua stok berasal dari penerimaan → produksi → penjualan lewat fungsi yang sama dengan UI, jadi sisa tiap batch = jumlah mutasinya (diuji otomatis).
- **Proposal bilang "cloud-based", kok datanya di browser?** Versi demo sengaja tanpa server. Lapisan penyimpanan (`DataRepository`) sudah dipisah supaya bisa diganti database cloud tanpa mengubah halaman (roadmap PRD §12).
- **Kemasan dari pemasok kemasan dicatat?** Penerimaannya hanya untuk menilai pemasok kemasan (tepat waktu, harga). Stok pouch per pcs di luar lingkup demo.
- **Apa yang terjadi kalau stok tidak cukup?** Transaksi atau produksi ditolak seluruhnya dengan pesan "Stok tidak cukup…", dan tidak ada data yang berubah.
- **Bagaimana menilai pemasok?** % biji cacat (dari sortasi), % tepat waktu (tanggal terima ≤ janji), dan tren harga.
- **Kenapa banyak SKU di bawah ROP?** Lihat 3.1: data contoh mengemas tiap Senin secukupnya untuk seminggu, jadi di tengah minggu wajar di bawah ROP. Ini sinyal untuk kemas/sangrai lagi.

---

## 9. Peta kode (untuk pembaca teknis)

| Bagian | File |
|---|---|
| Titik masuk, init data, PWA | `src/main.tsx`, `vite.config.ts` |
| Rute dan guard peran | `src/App.tsx` (Guard), `src/ui/Layout.tsx` (`NAV`, `canAccess`, sidebar, nav bawah, Reset, Ganti peran) |
| Penyimpanan (IndexedDB / memori) | `src/data/repository.ts` (`DataRepository`, `IndexedDbRepository`, `MemoryRepository`) |
| State, sinkron antar-tab, reset, peran | `src/data/store.ts` (`initStore`, `mutate`, `resetDemo`, BroadcastChannel, `setRole`) |
| Tipe data | `src/domain/types.ts` (Settings, Lot, Receipt, Production, Sale, Movement, Adjustment, DB) |
| FIFO, konversi rendemen, kunci SKU, harga, umur simpan | `src/domain/inventory.ts` (`allocateFifo`, `fifoOrder`, `skuPrice`, `shelfDays`) |
| Operasi: terima, sortasi, sangrai, giling, kemas, jual, opname | `src/domain/ops.ts` |
| SMA, WMA, SES, MAPE, MAD, Lewis, σ | `src/domain/forecast.ts` |
| Rumus rekomendasi, SS, ROP | `src/domain/recommend.ts` |
| Data mingguan, stok per bentuk, status SKU, kedaluwarsa | `src/domain/analytics.ts` |
| Tanggal (minggu Senin, format Indonesia) | `src/domain/dates.ts` |
| Data contoh 16 minggu (Tabel 2 di 8 minggu terakhir) | `src/domain/seed.ts` |
| Halaman | `src/pages/` (Login, Dashboard, Penjualan, Penerimaan, Produksi, Stok, Peramalan, Rekomendasi, Pemasok, Laporan, Pengaturan) |
| Komponen UI, format angka/Rp, toast, CSV | `src/ui/kit.tsx`, label: `src/ui/names.ts` |
| Unit test (17) | `src/domain/domain.test.ts` (`npm test`) |
| E2E Playwright (4 skenario × 1440/390) | `e2e/flow.spec.ts` (`npm run e2e`) |
| Header noindex, rewrite SPA | `vercel.json`, `public/robots.txt`, `index.html` |
| Dokumen | `docs/PRD.md`, `docs/RINGKASAN-DEMO.md`, `docs/tugas-akhir/` (referensi + screenshot), dokumen ini |

---

## 10. Perubahan setelah perbaikan audit 1 Des {{direncanakan}}

> **Status: DIRENCANAKAN, belum live.** Bagian 1–9 di atas = perilaku aplikasi **saat ini**. Perbaikan di bawah sedang dikerjakan di branch `fix/audit-1des`. Setelah perbaikannya live, bagian 3–8 yang terkait perlu diperbarui dan tanda {{direncanakan}} dihapus. Detail akhir (nama tombol, angka) bisa berbeda dari rencana {{cek}}.

| # | Perilaku saat ini | Rencana perubahan | Bagian yang perlu diperbarui |
|---|---|---|---|
| 1 | **Data contoh basi:** dibuat sekali, tidak diperbarui. Minggu-minggu kemudian minggu terakhir 0 kg, Tabel 2 bergeser, MAPE bisa ratusan persen. | Data contoh otomatis diperbarui/digeser ke minggu berjalan (atau muncul pemberitahuan), jadi Tabel 2 selalu tampil. | 0, 7.1, 8 |
| 2 | **Minggu berjalan terhitung dua kali:** ramalan seminggu penuh dikurangi stok yang sudah turun karena penjualan sejak Senin. | Kebutuhan dikurangi penjualan minggu ini yang sudah terjadi (kebutuhan sisa minggu), dan tampil sebagai langkah tersendiri di Rekomendasi. | 3.7, 4 (langkah 9), 5.3, 7.2 |
| 3 | **Kedaluwarsa kemasan** roast/bubuk = tanggal kemas + umur simpan. | Mengikuti batch bahan: tidak boleh lebih lama dari kedaluwarsa bahan asalnya (juga untuk giling). | 3.4, 4 (langkah 5), 7.2 |
| 4 | **FIFO tidak melewati batch kedaluwarsa**, dan stoknya masih dihitung. | Batch kedaluwarsa dilewati saat jual/produksi, ditandai "perlu dibuang", dan tidak dihitung di stok jual/rekomendasi. | 1.2 (FIFO), 3.2, 3.5, 7.2 |
| 5 | **Perbandingan metode di Peramalan:** kotak lipat "Perbandingan akurasi" berisi WMA-4 dan SES (plus slider Alpha SES dan garisnya di grafik). Badge "MAPE terkecil" bisa ada di WMA/SES sementara SMA-4 "Dipakai". | **Perbandingan WMA-4/SES dihapus. Peramalan hanya SMA-4.** Alpha SES dan kolom "Terbaik" di Laporan ikut hilang {{cek}}. | 1.2 (WMA, SES, α), 3.6, 3.9, 3.10, 5.1 (bagian pembanding), 6 (langkah 4), 8.1 no. 3, 9 |
| 6 | **Satu lead time global** (1 minggu) untuk sangrai dan beli. Green bean tidak punya safety stock/ROP. Lead time pemasok hanya ditampilkan. | Lead time sangrai dan lead time pemasok dipisah. Green bean dapat safety stock + ROP sendiri dari lead time pemasok. | 1.2 (lead time), 3.7, 3.8, 5.3, 7.2, 8.2 |
| 7 | **Stok pouch kemasan** tidak dilacak, tidak ada form terima kemasan. | Stok kemasan (pcs) dilacak dan dipotong saat Kemas, dengan form penerimaan kemasan. | 3.3, 3.4, 7.3, 8.2 |
| 8 | Lain-lain: error% untuk aktual 0 tertulis 0,00; input cacat/susut 100% → NaN; z kosong → 0; opname tanpa batas; tabel Stok sempit di HP; dan sejenisnya. | Validasi input dan perbaikan tampilan sesuai daftar audit ("Audit SCM Dopy — 1 Des"). | 3.5, 3.6, 3.7, 3.10, 7.2 |
| 9 | **MAD** (rata-rata meleset dalam kg) tampil di samping MAPE. | **MAD dihapus, akurasi hanya pakai MAPE.** | 1.2 (MAD), 3.6, 5.1, 6 (langkah 3), 8.2 |
| 10 | Rekomendasi punya tombol **(i) "apa ini?"** di tiap langkah dan parameter. | **Popover "apa ini?" dihapus.** Penjelasan singkat per langkah (hint) {{cek}} apakah tetap ada. | 3.7, 6 (langkah 5), 8.1 no. 2 |

**Cara memperbarui dokumen ini setelah perbaikan live:** untuk tiap baris, cek layar live, ubah bagian yang disebut di kolom kanan, hitung ulang contoh angka di bagian 4–5 (terutama Rekomendasi 5.3, karena rumusnya berubah), lalu pindahkan baris itu ke catatan "sudah live".
