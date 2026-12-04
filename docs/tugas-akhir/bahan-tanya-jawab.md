# Bahan Tanya-Jawab Presentasi — Dopy SCM

Kemungkinan pertanyaan dosen, masing-masing dengan jawaban singkat dalam bahasa sehari-hari. Nomor slide merujuk ke `ppt-draft.pptx`.

## Yang masih harus dicek kelompok ({{cek}})

1. Afiliasi di jurnal (prodi, fakultas, universitas).
2. E-mail penulis korespondensi dan siapa yang diberi tanda *.
3. Deret Tabel 2: data asli catatan pemilik atau ilustrasi (lihat no. 28).

Versi aplikasi: https://scm.tiyoouw.app (master 5bab23a, 4 Des 2026).

Pegangan utama: **metode yang dipakai sistem adalah SMA-4, dan akurasinya diukur dengan MAPE (Lewis, 1982)**. WMA dan exponential smoothing bukan bagian dari sistem. Keduanya hanya muncul sebagai rencana pengembangan (proposal §6.3).

---

## A. Konsep dasar SCM

**1. Apa itu supply chain management?** *(Slide 4)*
Mengatur seluruh rantai, dari pemasok sampai pelanggan, supaya barang, uang, dan informasi mengalir lancar dan kinerjanya bagus untuk jangka panjang. Definisi yang kami pakai dari Mentzer et al. (2001): koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok.

**2. Rantai pasok Dopy dari hulu ke hilir seperti apa?** *(Slide 4)*
- Hulu: pemasok green bean (arabika, robusta, liberika) dan pemasok kemasan.
- Tengah: Dopy sendiri (gudang & sortasi → sangrai → giling → kemas).
- Hilir: kafe langganan (B2B) dan konsumen akhir yang datang ke toko.

**3. Apa saja tiga arus dalam rantai pasok?** *(Slide 4)*
- Arus produk: dari pemasok ke pelanggan.
- Arus keuangan: arahnya kebalikan, dari pembayaran pelanggan ke kas lalu ke pemasok.
- Arus informasi: pesanan dan data stok.

Di Dopy, arus informasi inilah yang putus: data penjualan tidak sampai ke keputusan pembelian.

**4. Apa itu persediaan dan kenapa penting?** *(Slide 5)*
Persediaan adalah barang yang disimpan untuk dipakai atau dijual: green bean sebagai bahan baku, roast bean dan bubuk sebagai barang jadi. Kalau terlalu banyak, modal tertahan dan kopinya menua. Kalau terlalu sedikit, pesanan tidak terpenuhi.

**5. Apa itu SKU? Kenapa Dopy punya 27?** *(Slide 2, 5)*
SKU (stock keeping unit) adalah satu jenis barang yang dihitung terpisah. Jumlahnya 3 jenis kopi × 3 bentuk (green, roast, bubuk) × 3 kemasan (200 g, 500 g, 1 kg) = 27.

**6. Apa itu FIFO?** *(Slide 5)*
First in, first out: barang yang masuk atau dibuat lebih dulu dipakai atau dijual lebih dulu. Untuk kopi ini penting karena kesegaran roast bean cepat turun.

**7. Apa bedanya FIFO dengan FEFO?** *(Slide 5)*
FEFO (first expired, first out) mengeluarkan barang yang paling dekat kedaluwarsa. Di Dopy, umur simpan dihitung dari tanggal produksi, jadi batch tertua otomatis juga yang paling dekat kedaluwarsa. Hasil FIFO dan FEFO di sini sama.

**8. Apa itu peramalan permintaan?** *(Slide 5, 6)*
Memperkirakan berapa yang akan laku minggu depan berdasarkan data penjualan minggu-minggu sebelumnya. Hasilnya jadi dasar keputusan berapa yang perlu disangrai dan dibeli.

**9. Apa itu safety stock?** *(Slide 5, 13)*
Stok cadangan untuk berjaga-jaga kalau penjualan lebih ramai dari ramalan. Rumusnya SS = z × σ × √LT. Sistem menghitungnya dua kali: untuk roast bean pakai lead time sangrai, untuk green bean pakai lead time pemasok.
- z = 1,65, artinya target 95% aman dari kehabisan.
- σ = seberapa naik-turun penjualan mingguan.
- LT = lead time, yaitu waktu tunggu sampai barang siap jual.

**10. Apa itu reorder point (ROP)?** *(Slide 5, 13)*
Titik pesan ulang: kalau stok turun sampai angka ini, saatnya sangrai atau beli lagi. Rumusnya ROP = rata-rata permintaan mingguan × lead time + safety stock. Untuk green bean, sistem juga menghitung tanggal beli paling lambat, yaitu kapan stok green diperkirakan turun ke ROP.

**11. Apa itu lead time?** *(Slide 13)*
Waktu tunggu dari saat memutuskan sampai barang siap. Ada dua di sistem:
- Lead time sangrai: bawaan 1 minggu, bisa diubah Owner.
- Lead time pemasok: diambil dari menu Pemasok (Arabika 5, Robusta 3, Liberika 7 hari) dan dipakai untuk safety stock serta ROP green bean.

## B. Masalah dan tujuan

**12. Apa masalah utama Dopy?** *(Slide 2)*
1. Green bean berlebih karena dibeli borongan tanpa hitungan.
2. Stok kurang saat ramai.
3. Pencatatan manual sehingga stok selisih dan FIFO tidak konsisten.
4. Informasi tersebar di WhatsApp, buku, dan spreadsheet.

Akar masalahnya ada di pencatatan, jadi perbaikan dimulai dari situ.

**13. Apa tujuan proyek ini?** *(Slide 3)*
- Memetakan tiga arus rantai pasok.
- Menemukan akar masalah.
- Membangun sistem persediaan dan peramalan yang sesuai skala usaha mikro.
- Menilai dampaknya pada efisiensi, biaya, dan kepuasan pelanggan.

## C. Metode dan sistem

**14. Kenapa memilih SMA-4, bukan metode lain?** *(Slide 6)*
- Permintaan kopi Dopy relatif stabil.
- Rumusnya sederhana (rata-rata 4 minggu terakhir), jadi pemilik bisa menghitung ulang sendiri tanpa software khusus.
- Hasilnya sudah sangat akurat: MAPE 6%.

**15. Bagaimana cara menghitung SMA-4?** *(Slide 6, 12)*
F(t+1) = (D(t) + D(t−1) + D(t−2) + D(t−3)) / 4. Contohnya F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg.

**16. Apa itu MAPE dan bagaimana membacanya?** *(Slide 6, 12)*
MAPE adalah rata-rata selisih ramalan terhadap penjualan aktual, dalam persen. Kriteria Lewis (1982):

| MAPE | Kategori |
|---|---|
| < 10% | sangat akurat |
| 10–20% | baik |
| 20–50% | cukup |
| > 50% | tidak akurat |

**17. Bagaimana MAPE 6,0025% didapat?** *(Slide 12)*
Error minggu 5–8 adalah 11,36%; 0,00%; 7,89%; dan 4,76%. Rata-ratanya (11,36 + 0 + 7,89 + 4,76) / 4 = 6,0025%. Artinya ramalan rata-rata meleset sekitar 6% dari penjualan aktual, dan itu masuk kategori sangat akurat.

**18. Kenapa minggu 1–4 tidak punya ramalan?** *(Slide 12)*
SMA-4 butuh data 4 minggu ke belakang. Ramalan pertama baru bisa dibuat untuk minggu ke-5.

**19. Ramalan minggu ke-9 dipakai untuk apa?** *(Slide 12, 13)*
F(9) = 20,50 kg menjadi dasar rekomendasi berapa kg roast bean yang perlu disangrai minggu itu.

**20. Kalau nanti ramalannya tidak akurat lagi bagaimana?** *(Slide 15)*
Sesuai proposal §6.3: kalau MAPE bulanan di atas 10%, kami pertimbangkan metode adaptif seperti weighted moving average atau exponential smoothing. Itu rencana pengembangan, bukan fitur sistem sekarang.

**21. Bagaimana sistem menghitung rekomendasi sangrai dan pembelian?** *(Slide 13)*
Langkah-langkahnya:
1. Ambil ramalan, lalu kurangi penjualan yang sudah terjadi minggu ini.
2. Hitung safety stock roast (lead time sangrai).
3. Roast yang disangrai = sisa kebutuhan + safety stock − stok roast (hanya batch yang belum kedaluwarsa).
4. Ubah ke green mentah: roast ÷ yield 0,82 ÷ (1 − sortasi 0,04).
5. Hitung safety stock green (lead time pemasok).
6. Green yang dibeli = kebutuhan green + safety stock green − stok green, plus tanggal beli paling lambat.

Contoh dari Tabel 2: roast 17,66 kg → green untuk sangrai 22,43 kg; safety stock green 2,74 kg; dibeli 22,43 + 2,74 − 10 = 15,18 kg. Di aplikasi ada 14 langkah, ditutup bagian "Penjelasan istilah".

**22. Kenapa dibagi 0,82 dan 0,96?** *(Slide 13)*
- 0,82: saat disangrai, 1 kg green menyusut jadi 0,82 kg roast karena airnya menguap (yield 82%).
- 0,96: sebelum disangrai, sekitar 4% biji cacat dibuang saat sortasi.

Jadi untuk mendapat roast sekian kg, green mentah yang dibutuhkan harus lebih banyak.

**23. Bagaimana FIFO dijamin di sistem?** *(Slide 7, 9–11)*
Setiap kali stok dipakai (sangrai, giling, kemas, jual), sistem mengurutkan batch dari tanggal tertua dan memotong batch tertua yang belum kedaluwarsa dulu. Batch yang sudah kedaluwarsa dilewati dan ditandai "perlu dibuang". Struk penjualan menampilkan batch yang dipotong. Menu Stok & Batch menampilkan kolom Terpakai, Sisa, dan riwayat tiap batch. Semua ini juga diuji dengan unit test dan e2e test.

**24. Kalau stok fisik beda dengan catatan sistem?** *(Slide 10)*
Pakai stock opname per batch: masukkan jumlah fisik dan alasan, yang wajib diisi (misalnya kemasan rusak). Selisihnya tercatat di kartu stok, jadi bisa ditelusuri.

**25. Siapa saja pengguna sistem?** *(Slide 8)*
- Owner: semua menu.
- Staf produksi/gudang: penerimaan, produksi, stok, opname.
- Kasir: penjualan dan cek stok.

Menu dibatasi sesuai tugas masing-masing.

**26. Dibangun pakai apa dan disimpan di mana datanya?** *(Slide 8)*
- Teknologinya React + TypeScript + Vite + Tailwind, berupa PWA yang bisa dipasang di HP, dan di-deploy di Vercel.
- Versi demo menyimpan data di peramban masing-masing (IndexedDB), jadi tiap orang yang mencoba punya data sendiri.
- Lapisan penyimpanannya sudah dipisah supaya nanti bisa diganti database awan.

**27. Kenapa berbasis web/PWA, bukan aplikasi Android?** *(Slide 8)*
PWA bisa dibuka dari browser dan dipasang di HP tanpa toko aplikasi, tetap terbuka saat offline, dan cukup satu kode untuk laptop dan HP. Biayanya juga murah karena tidak perlu server fisik.

**28. Datanya dari mana? Data asli?** *(Slide 12)*
Demo memakai data contoh 16 minggu. Delapan minggu terakhir Roast Arabika 200 g disamakan dengan Tabel 2 di proposal. {{cek: pastikan jawaban kelompok, apakah Tabel 2 berasal dari catatan pemilik atau ilustrasi}} Uji pada data operasional nyata termasuk pengembangan berikutnya.

**29. Bagaimana sistem diuji?** *(Slide 6)*
- 43 unit test (Vitest), termasuk memastikan Tabel 2 menghasilkan F5–F9 dan MAPE 6,0025% persis, FIFO yang melewati batch kedaluwarsa, dan rumus rekomendasi.
- 34 tes e2e (Playwright): 17 skenario, masing-masing di layar laptop (1440 px) dan HP (390 px).
- Semua jalan otomatis di GitHub Actions setiap ada perubahan.

## D. Dampak dan pengembangan

**30. Apa dampaknya bagi usaha?** *(Slide 14)*
- Efisiensi: stok terpotong otomatis dan jadwal sangrai mengikuti ramalan.
- Biaya: pembelian sesuai kebutuhan sehingga modal tidak tertahan, dan FIFO mengurangi kopi yang menua.
- Pelanggan: kopi lebih segar dan risiko kehabisan stok berkurang.

**Bonus: apa rencana pengembangan berikutnya?** *(Slide 15)*
1. Notifikasi ROP dan kedaluwarsa ke HP pemilik (sekarang sudah tampil di dashboard).
2. Peramalan adaptif bila MAPE > 10%.
3. Portal pre-order untuk kafe B2B.
4. Evaluasi kinerja pemasok.
5. Database awan dengan login sungguhan.

**Tambahan: kenapa di menu Peramalan hanya ada MAPE?** *(Slide 6, 12)*
Sesuai proposal, akurasi diukur dengan MAPE dan kriteria Lewis (1982). Minggu dengan penjualan 0 kg ditandai dan tidak ikut dihitung, karena MAPE tidak bisa dihitung kalau aktualnya nol. Kalau MAPE ≥ 10%, aplikasi menampilkan catatan untuk mempertimbangkan metode adaptif (proposal §6.3).

**Tambahan: apa isi menu Laporan?** *(Slide 8)*
Tiga laporan: stok, penjualan (dengan filter periode), dan rekomendasi. Masing-masing bisa diekspor CSV atau dicetak/simpan PDF. Akurasi ramalan cukup dilihat di menu Peramalan.

**Tambahan: apakah stok kemasan juga dicatat?** *(Slide 8)*
Ya. Pouch kosong dicatat per ukuran: bertambah saat penerimaan kemasan dan berkurang satu per bungkus saat Kemas. Kalau pouch habis, proses kemas ditolak.
