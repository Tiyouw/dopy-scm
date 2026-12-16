# Isi per slide: sumber.pptx (PPT-SCM.pptx dari Drive, diunduh 16 Des 2026)

Inventaris lengkap supaya redesign tidak menghilangkan materi. ⟨…pt B⟩ = ukuran font di sumber (B = bold). Gambar diekstrak ke `sumber-media/`. 17 slide, 16:9.

## Slide 1
- TUGAS AKHIR SUPPLY CHAIN MANAGEMENT · KELOMPOK 3   ⟨11.25pt B⟩
- Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average untuk Usaha Penyangraian Kopi Skala Mikro   ⟨27.0pt B⟩
- Studi kasus: Dopy Coffee Roastery, Kabupaten Jember   ⟨14.25pt⟩
- Kata kunci: sistem informasi persediaan; FIFO; simple moving average; MAPE; rantai pasok kopi   ⟨11.25pt⟩
- Rhenata Evrilia Putri · Dewi Andini Putri · Nathania Eka Yanuamalia · Ahimsa Jenar Bramsaifstyo Kusuma   ⟨13.5pt B⟩
- Demo: https://scm.tiyoouw.app   ⟨10.5pt⟩

## Slide 2
- LATAR BELAKANG   ⟨9.75pt B⟩
- Pencatatan manual membuat stok dan keputusan sangrai tidak terukur   ⟨24.0pt B⟩
- 2   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro di Kabupaten Jember. Produknya green bean, roast bean, dan kopi bubuk untuk kafe langganan dan konsumen akhir.   ⟨12.75pt⟩
- 3 jenis kopi × 3 bentuk × 3 kemasan = 27 SKU.   ⟨12.75pt⟩
- Nilai tambah terbesar rantai pasok kopi ada di pengolahan: 54,40% pada kopi arabika di Jember [7], jadi penyangraian paling menuntut ketelitian.   ⟨12.75pt⟩
- Akurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia [8].   ⟨12.75pt⟩
- 1. Kelebihan stok green bean   ⟨13.5pt B⟩
- dibeli borongan tanpa hitungan permintaan   ⟨11.25pt⟩
- 2. Kekurangan stok saat ramai   ⟨13.5pt B⟩
- kapasitas sangrai terbatas   ⟨11.25pt⟩
- 3. Selisih stok & FIFO tidak konsisten   ⟨13.5pt B⟩
- pencatatan manual tanpa prosedur baku   ⟨11.25pt⟩
- 4. Informasi tersebar   ⟨13.5pt B⟩
- WhatsApp, buku, spreadsheet: tidak ada angka berapa kg disangrai/dibeli   ⟨11.25pt⟩

## Slide 3
- TUJUAN   ⟨9.75pt B⟩
- Merancang dan membangun sistem informasi persediaan berbasis web   ⟨24.0pt B⟩
- 3   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- 1   ⟨30.0pt B⟩
- Pencatatan per batch   ⟨16.5pt B⟩
- penerimaan, sortasi, sangrai, giling, kemas, dan jual tercatat per batch dengan FIFO otomatis   ⟨12.75pt⟩
- 2   ⟨30.0pt B⟩
- Peramalan SMA-4   ⟨16.5pt B⟩
- meramalkan permintaan mingguan dengan simple moving average 4 minggu, akurasinya diukur dengan MAPE   ⟨12.75pt⟩
- 3   ⟨30.0pt B⟩
- Rekomendasi   ⟨16.5pt B⟩
- mengubah ramalan menjadi kg roast yang disangrai dan kg green bean yang dibeli (safety stock & ROP)   ⟨12.75pt⟩
- 4   ⟨30.0pt B⟩
- Skala usaha mikro   ⟨16.5pt B⟩
- sederhana, bisa dibuka dari ponsel, dan hitungannya bisa diperiksa ulang pemilik   ⟨12.75pt⟩

## Slide 4
- KONSEP DASAR SCM (1)   ⟨9.75pt B⟩
- Rantai pasok dan tiga arusnya   ⟨24.0pt B⟩
- 4   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- Supply chain management: koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai [1].   ⟨12.0pt⟩
- Tiga arus [12]:   ⟨12.0pt⟩
- • Produk: pemasok → roastery → pelanggan   ⟨12.0pt⟩
- • Keuangan: arah sebaliknya (pelanggan → kas → pemasok)   ⟨12.0pt⟩
- • Informasi: pesanan & stok. Inilah yang putus di Dopy.   ⟨12.0pt⟩
[GAMBAR] sumber-media/s04-1.png (8.1x3.8 in, px (2046, 955))
- Hulu: pemasok green bean & kemasan · Tengah: sortasi–sangrai–giling–kemas · Hilir: kafe & konsumen   ⟨9.75pt⟩

## Slide 5
- KONSEP DASAR SCM (2)   ⟨9.75pt B⟩
- Persediaan, FIFO, peramalan, safety stock & ROP   ⟨24.0pt B⟩
- 5   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- Persediaan (inventory)   ⟨15.0pt B⟩
- Barang yang disimpan untuk dipakai/dijual: green bean (bahan baku), roast bean & bubuk (barang jadi).   ⟨12.75pt⟩
- Terlalu banyak = modal tertahan & kopi menua.   ⟨12.75pt⟩
- Terlalu sedikit = pesanan tidak terpenuhi.   ⟨12.75pt⟩
- Di sistem: stok per batch untuk 27 SKU.   ⟨12.75pt⟩
- FIFO (first in, first out)   ⟨15.0pt B⟩
- Batch yang masuk/dibuat lebih dulu dipakai/dijual lebih dulu [20], [21].   ⟨12.75pt⟩
- Penting karena kopi sangrai cepat turun kesegarannya.   ⟨12.75pt⟩
- Contoh: jual 4 bungkus → batch tertua habis dulu, sisanya dari batch berikutnya.   ⟨12.75pt⟩
- Peramalan (forecasting)   ⟨15.0pt B⟩
- Memperkirakan permintaan minggu depan dari data penjualan sebelumnya.   ⟨12.75pt⟩
- SMA-4: F(t+1) = rata-rata 4 minggu terakhir.   ⟨12.75pt⟩
- Akurasi diukur dengan MAPE (< 10% = sangat akurat [26]).   ⟨12.75pt⟩
- Safety stock & ROP   ⟨15.0pt B⟩
- Safety stock = stok cadangan bila penjualan lebih ramai dari ramalan [28]: SS = Z × σ × √LT.   ⟨12.75pt⟩
- Reorder point = titik pesan ulang: ROP = d̄ × LT + SS.   ⟨12.75pt⟩
- Roast pakai lead time sangrai, green bean pakai lead time pemasok.   ⟨12.75pt⟩

## Slide 6
- METODE   ⟨9.75pt B⟩
- Tahapan penelitian dan metode perhitungan   ⟨24.0pt B⟩
- 6   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- Pengumpulan data   ⟨11.25pt B⟩
- wawancara pemilik +   ⟨11.25pt B⟩
- studi kepustakaan   ⟨11.25pt B⟩
- Perancangan   ⟨11.25pt B⟩
- UML: use case &   ⟨11.25pt B⟩
- activity diagram   ⟨11.25pt B⟩
- Pengembangan   ⟨11.25pt B⟩
- model Prototype   ⟨11.25pt B⟩
- Metode analisis   ⟨11.25pt B⟩
- FIFO · SMA-4 · MAPE   ⟨11.25pt B⟩
- safety stock & ROP   ⟨11.25pt B⟩
- Studi kasus rancang bangun pada Dopy Coffee Roastery. Prototype [19]: versi awal dibangun cepat dari hasil wawancara, lalu diperbaiki bertahap oleh tim pengembang sampai kebutuhan terpenuhi. Uji coba prototipe bersama pemilik belum dilakukan (tahap lanjutan).   ⟨11.25pt⟩
- Peramalan SMA-4 (mingguan)   ⟨15.0pt B⟩
- (1)  F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4   ⟨12.75pt⟩
- Ramalan minggu depan = rata-rata permintaan 4 minggu terakhir [23].   ⟨12.0pt⟩
- Dipilih karena permintaan relatif stabil [24], [25] dan bisa dihitung ulang pemilik tanpa keahlian statistik.   ⟨12.0pt⟩
- Evaluasi akurasi: MAPE   ⟨15.0pt B⟩
- (2)  MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100%   ⟨12.0pt⟩
- Rata-rata meleset dalam persen. Kriteria Lewis [26]:   ⟨12.0pt⟩
- < 10% sangat akurat · 10–20% baik   ⟨12.0pt⟩
- 20–50% cukup · > 50% tidak akurat   ⟨12.0pt⟩
- Minggu dengan aktual nol tidak dihitung [27].   ⟨12.0pt⟩

## Slide 7
- PERANCANGAN SISTEM (UML)   ⟨9.75pt B⟩
- Use case diagram dan activity diagram   ⟨24.0pt B⟩
- 7   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[GAMBAR] sumber-media/s07-2.png (5.3x4.0 in, px (709, 539))
- Use case diagram   ⟨12.75pt B⟩
- Tiga aktor dengan hak akses berbeda: Owner, Staf Produksi/Gudang, dan Kasir.   ⟨11.25pt⟩
[GAMBAR] sumber-media/s07-3.png (4.1x4.0 in, px (738, 714))
- Activity diagram   ⟨12.75pt B⟩
- Alur dari penerimaan green bean sampai peramalan dan rekomendasi dari penjualan mingguan.   ⟨11.25pt⟩

## Slide 8
- METODE PERHITUNGAN   ⟨9.75pt B⟩
- Safety stock, ROP, dan rekomendasi: Persamaan (3)–(9)   ⟨24.0pt B⟩
- 8   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- Roast bean (lead time sangrai 1 minggu)   ⟨12.75pt B⟩
- (3)  SS = Z × σ × √LT   ⟨14.25pt⟩
- (4)  ROP = d̄ × LT + SS   ⟨14.25pt⟩
- (5)  R = maks(0, D + SS − S)   ⟨14.25pt⟩
- Green bean (lead time pemasok, hari)   ⟨12.75pt B⟩
- (6)  G = R ÷ y ÷ (1 − s)   ⟨14.25pt⟩
- (7)  SSg = Z × σg × √(LTp ÷ 7)   ⟨14.25pt⟩
- (8)  ROPg = ḡ × LTp ÷ 7 + SSg   ⟨14.25pt⟩
- (9)  B = maks(0, G + Gs + SSg − Sg)   ⟨14.25pt⟩
- Tanggal beli paling lambat: saat sisa green bean setelah dipakai diperkirakan turun ke ROPg. Hasil ramalan diteruskan jadi keputusan, serupa [30].   ⟨11.25pt⟩
- Keterangan   ⟨12.75pt B⟩
- Z = 1,65 (tingkat layanan 95%)   ⟨12.0pt⟩
- σ, d̄ = simpangan baku & rata-rata permintaan mingguan   ⟨12.0pt⟩
- LT = lead time sangrai (minggu)   ⟨12.0pt⟩
- D = sisa kebutuhan roast minggu berjalan: ramalan roast + bubuk setara roast (susut giling 1%) − yang sudah terjual   ⟨12.0pt⟩
- S = stok roast setara yang belum kedaluwarsa   ⟨12.0pt⟩
- R = roast yang perlu disangrai   ⟨12.0pt⟩
- y = rendemen sangrai 82% · s = cacat sortasi 4%   ⟨12.0pt⟩
- G = green mentah untuk sangrai   ⟨12.0pt⟩
- σg, ḡ = simpangan baku & rata-rata kebutuhan green mentah mingguan   ⟨12.0pt⟩
- LTp = lead time pemasok (hari): arabika 5, robusta 3, liberika 7   ⟨12.0pt⟩
- Gs = green untuk SKU green bean yang dijual mentah   ⟨12.0pt⟩
- Sg = stok green setara mentah   ⟨12.0pt⟩
- B = green bean yang dibeli   ⟨12.0pt⟩

## Slide 9
- SISTEM   ⟨9.75pt B⟩
- Tiga peran, menu sesuai tugas   ⟨24.0pt B⟩
- 9   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[TABEL]
  | Peran | Menu | Yang dikerjakan |
  | Owner | Semua menu | Dashboard, peramalan, rekomendasi, pemasok, laporan, pengaturan |
  | Staf Produksi/Gudang | Penerimaan · Produksi · Stok & Batch · Rekomendasi · Pemasok | Terima green bean & kemasan, sortasi, sangrai, giling, kemas, stock opname |
  | Kasir | Penjualan · Stok & Batch | POS dengan potong stok FIFO otomatis, cek stok |
- Laporan: 3 laporan (stok, penjualan, rekomendasi), ekspor CSV atau cetak PDF. Sistem berbasis web dan bisa dibuka dari ponsel: scm.tiyoouw.app. Versi demo belum memakai basis data bersama antarpengguna.   ⟨12.0pt⟩

## Slide 10
- DEMO (1)   ⟨9.75pt B⟩
- Dashboard dan penjualan FIFO   ⟨24.0pt B⟩
- 10   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[GAMBAR] sumber-media/s10-4.png (5.7x3.6 in, px (1440, 900))
- Dashboard Owner   ⟨12.75pt B⟩
- Stok per bentuk, rekomendasi per jenis, SKU di bawah ROP, batch mendekati kedaluwarsa, penjualan mingguan.   ⟨11.25pt⟩
[GAMBAR] sumber-media/s10-5.png (5.7x3.6 in, px (1440, 900))
- Penjualan (POS kasir)   ⟨12.75pt B⟩
- Jual 4 bungkus Bubuk Liberika 200 g: −1 dari batch tertua, −3 dari batch berikutnya (FIFO).   ⟨11.25pt⟩

## Slide 11
- DEMO (2)   ⟨9.75pt B⟩
- Produksi dan stok per batch   ⟨24.0pt B⟩
- 11   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[GAMBAR] sumber-media/s11-6.png (5.7x3.6 in, px (1440, 900))
- Produksi: Sangrai   ⟨12.75pt B⟩
- 20 kg green bean → 16,40 kg roast (rendemen 82%); green dipotong dari batch tertua, hasilnya batch roast baru.   ⟨11.25pt⟩
[GAMBAR] sumber-media/s11-7.png (5.7x3.6 in, px (1440, 900))
- Stok & Batch   ⟨12.75pt B⟩
- Kolom awal, terpakai, sisa, kedaluwarsa, dan riwayat mutasi per batch. Batch kedaluwarsa dilewati FIFO.   ⟨11.25pt⟩

## Slide 12
- DEMO (3)   ⟨9.75pt B⟩
- Peramalan dan rekomendasi   ⟨24.0pt B⟩
- 12   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[GAMBAR] sumber-media/s12-8.png (5.7x3.6 in, px (1440, 900))
- Peramalan SMA-4   ⟨12.75pt B⟩
- Ramalan F5–F9 sesuai Tabel 2, MAPE 6,0025% (sangat akurat), grafik aktual vs ramalan.   ⟨11.25pt⟩
[GAMBAR] sumber-media/s12-9.png (5.7x3.6 in, px (1440, 900))
- Rekomendasi sangrai & beli   ⟨12.75pt B⟩
- 14 langkah: SS/ROP roast dan green bean terpisah, tanggal beli paling lambat, bagian Penjelasan istilah.   ⟨11.25pt⟩

## Slide 13
- HASIL PERAMALAN   ⟨9.75pt B⟩
- Tabel 2: SMA-4 pada roast bean arabika kemasan 200 g (kg)   ⟨24.0pt B⟩
- 13   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[TABEL]
  | Minggu | Aktual | Ramalan SMA-4 | Selisih | Error (%) |
  | 1–4 | 20; 18; 21; 19 | – | – | – |
  | 5 | 22 | 19,50 | 2,50 | 11,36 |
  | 6 | 20 | 20,00 | 0,00 | 0,00 |
  | 7 | 19 | 20,50 | 1,50 | 7,89 |
  | 8 | 21 | 20,00 | 1,00 | 4,76 |
  | 9 | ? | 20,50 | – | – |
- MAPE   ⟨11.25pt B⟩
- 6,0025%   ⟨37.5pt B⟩
- Sangat akurat (< 10%, kriteria Lewis [26])   ⟨12.0pt⟩
- F(5) = (20+18+21+19)/4 = 19,50   ⟨12.0pt⟩
- F(9) = (22+20+19+21)/4 = 20,50   ⟨12.0pt⟩
- MAPE = (11,36+0+7,89+4,76)/4   ⟨12.0pt⟩
- = 6,0025%   ⟨12.0pt⟩
- Ramalan minggu ke-9 (20,50 kg) menjadi dasar rekomendasi sangrai. Menu Peramalan menampilkan F5–F9 dan MAPE yang sama dengan hitungan manual.   ⟨11.25pt⟩

## Slide 14
- HASIL REKOMENDASI   ⟨9.75pt B⟩
- Tabel 3: dari ramalan ke kg sangrai dan kg green bean   ⟨24.0pt B⟩
- 14   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
[TABEL]
  | Langkah | Perhitungan | Hasil |
  | Ramalan minggu ke-9 | F(9) | 20,50 kg |
  | Simpangan baku 8 minggu | σ(20, 18, 21, 19, 22, 20, 19, 21) | 1,309 kg |
  | Safety stock (3) | 1,65 × 1,309 × √1 | 2,16 kg |
  | Reorder point (4) | 20,00 × 1 + 2,16 | 22,16 kg |
  | Roast disangrai (5) | 20,50 + 2,16 − 5 | 17,66 kg |
  | Green untuk sangrai (6) | 17,66 ÷ 0,82 ÷ 0,96 | 22,43 kg |
  | Simpangan baku green | 1,309 ÷ 0,82 ÷ 0,96 | 1,663 kg |
  | Safety stock green (7) | 1,65 × 1,663 × √(7 ÷ 7) | 2,74 kg |
  | Green dibeli (9) | 22,43 + 2,74 − 10 | 15,18 kg |
- Asumsi contoh   ⟨14.25pt B⟩
- Hanya deret Tabel 2   ⟨12.0pt⟩
- Awal minggu (belum ada penjualan)   ⟨12.0pt⟩
- Z = 1,65 (layanan 95%)   ⟨12.0pt⟩
- d̄ = 20,00 kg (rata-rata 8 minggu)   ⟨12.0pt⟩
- Lead time sangrai = 1 minggu   ⟨12.0pt⟩
- Lead time pemasok = 7 hari   ⟨12.0pt⟩
- Rendemen 82%, sortasi 4%   ⟨12.0pt⟩
- Stok contoh: roast 5 kg, green 10 kg   ⟨12.0pt⟩
- Di aplikasi (data contoh, 4 Des 2026): sisa kebutuhan arabika 25,43 kg, perlu disangrai 12,55 kg (setara 15,94 kg green mentah); stok green 165,63 kg masih cukup, jadi beli 0 kg dan pesan berikutnya paling lambat 11 Des 2026.   ⟨11.25pt⟩

## Slide 15
- KESIMPULAN   ⟨9.75pt B⟩
- Satu tempat untuk stok, FIFO, ramalan, dan keputusan   ⟨24.0pt B⟩
- 15   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- ✓   ⟨21.0pt B⟩
- Stok tercatat per batch dan dipotong otomatis saat transaksi: satu sumber data, arus informasi dari penjualan (hilir) ke pengadaan (hulu) tersambung.   ⟨13.5pt⟩
- ✓   ⟨21.0pt B⟩
- FIFO otomatis di setiap tahap (sangrai, giling, kemas, jual), batch kedaluwarsa dilewati, dan batch yang dipotong tampil di struk & riwayat batch.   ⟨13.5pt⟩
- ✓   ⟨21.0pt B⟩
- SMA-4 pada SKU acuan: ramalan minggu berikutnya 20,50 kg, MAPE 6,0025% → sangat akurat menurut kriteria Lewis [26].   ⟨13.5pt⟩
- ✓   ⟨21.0pt B⟩
- Ramalan langsung jadi keputusan: kg roast yang disangrai, kg green bean yang dibeli, dan tanggal beli paling lambat.   ⟨13.5pt⟩
- Keterbatasan: versi demo belum memakai basis data bersama antarpengguna, prototipe belum diujicobakan bersama pemilik, dan evaluasi akurasi baru empat minggu pada satu SKU acuan.   ⟨12.0pt⟩

## Slide 16
- SARAN   ⟨9.75pt B⟩
- Pengembangan berikutnya   ⟨24.0pt B⟩
- 16   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- 01   ⟨19.5pt B⟩
- Notifikasi ponsel   ⟨14.25pt B⟩
- Peringatan ke ponsel pemilik saat stok melewati safety stock & ROP, melengkapi dashboard   ⟨11.25pt⟩
- 02   ⟨19.5pt B⟩
- Peramalan adaptif   ⟨14.25pt B⟩
- Weighted moving average atau exponential smoothing [31] bila MAPE bulanan > 10%   ⟨11.25pt⟩
- 03   ⟨19.5pt B⟩
- Portal kafe   ⟨14.25pt B⟩
- Kafe langganan cek stok dan pre-order sendiri   ⟨11.25pt⟩
- 04   ⟨19.5pt B⟩
- Kinerja pemasok   ⟨14.25pt B⟩
- Catat biji cacat, harga, dan ketepatan waktu kirim   ⟨11.25pt⟩
- 05   ⟨19.5pt B⟩
- Cloud & uji coba   ⟨14.25pt B⟩
- Basis data awan + login, uji coba prototipe bersama pemilik, uji akurasi pada data operasional nyata   ⟨11.25pt⟩

## Slide 17
- DAFTAR RUJUKAN   ⟨9.75pt B⟩
- Rujukan [1]–[31], nomor sama dengan artikel   ⟨24.0pt B⟩
- 17   ⟨9.0pt⟩
- Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery   ⟨8.25pt⟩
- [1] Mentzer, J. T., et al. (2001). Journal of Business Logistics, 22(2), 1–25.   ⟨11.25pt⟩
- [2] Baihaqi, A., et al. (2022). Coffee Science, 16, 1–9.   ⟨11.25pt⟩
- [3] Bashiri, M., et al. (2021). Sustainability, 13(2), 589.   ⟨11.25pt⟩
- [4] Kurniawan, D., et al. (2023). J. Penelitian Pertanian Terapan, 23(3), 455–467.   ⟨11.25pt⟩
- [5] Septarianes, S., et al. (2020). J. Teknologi Industri Pertanian, 30(2), 207–220.   ⟨11.25pt⟩
- [6] Humanika, E., et al. (2024). Jurnal Agrimansion, 25(3), 758–768.   ⟨11.25pt⟩
- [7] Wibowo, Y., & Palupi, C. B. (2022). Jurnal Agroteknologi, 16(1), 37–48.   ⟨11.25pt⟩
- [8] Azis, A. M., & Irjayanti, M. (2024). Cogent Business & Management, 11(1), 2380811.   ⟨11.25pt⟩
- [9] Tseng, M.-L., et al. (2025). Int. J. Logistics Research & Applications, 28(2), 210–240.   ⟨11.25pt⟩
- [10] Ning, L., & Yao, D. (2023). Sustainability, 15(13), 10107.   ⟨11.25pt⟩
- [11] Fauzi, A. A., & Sheng, M. L. (2022). J. Small Business Management, 60(6), 1288–1313.   ⟨11.25pt⟩
- [12] Noviana, A. S., et al. (2022). Mimbar Agribisnis, 8(2), 1014–1025.   ⟨11.25pt⟩
- [13] Agil, M., & Triase, T. (2023). JTSI, 6(3), 431–442.   ⟨11.25pt⟩
- [14] Aprila, M., et al. (2024). GreenTech, 1(1), 116–131.   ⟨11.25pt⟩
- [15] Taufiq, M. B., et al. (2025). Sistemasi, 14(6), 2724–2737.   ⟨11.25pt⟩
- [16] Djawa, R. F., & Palandeng, I. D. (2024). Jurnal EMBA, 12(1), 672–685.   ⟨11.25pt⟩
- [17] Andani, I. S. D., et al. (2022). JASIE, 4(2), 70–77.   ⟨11.25pt⟩
- [18] Wati, F. R., et al. (2024). JATI, 7(5), 3053–3058.   ⟨11.25pt⟩
- [19] Stiawan, F., & Rahmanto, Y. (2025). Sistemasi, 14(6), 2630–2643.   ⟨11.25pt⟩
- [20] Fernandes, A. L., & Arifin, N. Y. (2020). JR: J. Responsive Teknik Informatika, 4(2), 1–11.   ⟨11.25pt⟩
- [21] Susilawati, D., & Farlina, Y. (2021). JUSTIKA, 1(2), 39–44.   ⟨11.25pt⟩
- [22] Samsul, S. W., et al. (2023). Indonesian J. of Data and Science, 4(2), 113–123.   ⟨11.25pt⟩
- [23] Muttaqin, W. M. I., et al. (2022). Edumatic, 6(2), 242–251.   ⟨11.25pt⟩
- [24] Anshori, M., & Widyaningrum, D. (2022). Jurnal Serambi Engineering, 7(4).   ⟨11.25pt⟩
- [25] Marlina, W. A., & Amri, A. O. (2024). Jurnal Riset Teknik Industri, 4(2), 115–128.   ⟨11.25pt⟩
- [26] Lewis, C. D. (1982). Industrial and Business Forecasting Methods. Butterworth Scientific.   ⟨11.25pt⟩
- [27] Hyndman, R. J., & Koehler, A. B. (2006). Int. J. of Forecasting, 22(4), 679–688.   ⟨11.25pt⟩
- [28] Brahmantyo, R. A., et al. (2023). Jurnal Sains dan Informatika, 9(1), 89–99.   ⟨11.25pt⟩
- [29] Afrizal, N., et al. (2025). Scientific Journal of Informatics, 12(2), 339–348.   ⟨11.25pt⟩
- [30] Suhendra, C. A., et al. (2021). MATRIK, 20(2), 343–354.   ⟨11.25pt⟩
- [31] Gardner, E. S., Jr. (2006). Int. J. of Forecasting, 22(4), 637–666.   ⟨11.25pt⟩
