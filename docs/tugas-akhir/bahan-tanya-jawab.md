# Bahan Tanya-Jawab Presentasi — Dopy SCM

Kemungkinan pertanyaan dosen, masing-masing dengan jawaban singkat dalam bahasa sehari-hari. Nomor slide merujuk ke `ppt-draft.pptx` versi perbaikan 7 Des 2026 (17 slide, isinya sama dengan artikel "Jurnal SCM Dopy — versi perbaikan (6 Des)" / `jurnal-perbaikan.md`). Nomor rujukan [n] sama dengan Daftar Rujukan artikel.

## Yang masih harus dicek kelompok ({{cek}})

1. Afiliasi di jurnal dan slide 1 (prodi, fakultas, universitas).
2. E-mail penulis korespondensi dan siapa yang diberi tanda * (sementara penulis pertama).
3. Deret Tabel 2: data asli catatan pemilik atau ilustrasi (slide 13, lihat no. 28).

Versi aplikasi: https://scm.tiyoouw.app (master 5bab23a, 4 Des 2026).

Pegangan utama: **metode yang dipakai sistem adalah SMA-4, dan akurasinya diukur dengan MAPE (kriteria Lewis [26])**. WMA dan exponential smoothing bukan bagian dari sistem. Keduanya hanya muncul sebagai saran pengembangan (slide 16).

Pegangan kedua: **prototipe belum diujicobakan bersama pemilik.** Jangan bilang sudah ada sesi uji coba atau masukan dari pemilik. Itu keterbatasan dan tahap lanjutan (slide 6, 15, 16).

---

## A. Konsep dasar SCM

**1. Apa itu supply chain management?** *(Slide 4)*
Mengatur seluruh rantai, dari pemasok sampai pelanggan, supaya barang, uang, dan informasi mengalir lancar dan kinerjanya bagus untuk jangka panjang. Definisi yang kami pakai dari Mentzer dkk. [1]: koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok.

**2. Rantai pasok Dopy dari hulu ke hilir seperti apa?** *(Slide 4)*
- Hulu: pemasok green bean (arabika, robusta, liberika) dan pemasok kemasan.
- Tengah: Dopy sendiri (gudang & sortasi → sangrai → giling → kemas).
- Hilir: kafe langganan (B2B) dan konsumen akhir yang datang ke toko.

**3. Apa saja tiga arus dalam rantai pasok?** *(Slide 4)*
- Arus produk: dari pemasok ke pelanggan.
- Arus keuangan: arahnya kebalikan, dari pembayaran pelanggan ke kas lalu ke pemasok.
- Arus informasi: pesanan dan data stok.

Di Dopy, arus informasi inilah yang putus: data penjualan tidak sampai ke keputusan pembelian. Pembagian tiga arus ini dari Noviana dkk. [12].

**4. Apa itu persediaan dan kenapa penting?** *(Slide 5)*
Persediaan adalah barang yang disimpan untuk dipakai atau dijual: green bean sebagai bahan baku, roast bean dan bubuk sebagai barang jadi. Kalau terlalu banyak, modal tertahan dan kopinya menua. Kalau terlalu sedikit, pesanan tidak terpenuhi.

**5. Apa itu SKU? Kenapa Dopy punya 27?** *(Slide 2, 5)*
SKU (stock keeping unit) adalah satu jenis barang yang dihitung terpisah. Jumlahnya 3 jenis kopi × 3 bentuk (green, roast, bubuk) × 3 kemasan (200 g, 500 g, 1 kg) = 27.

**6. Apa itu FIFO?** *(Slide 5)*
First in, first out: barang yang masuk atau dibuat lebih dulu dipakai atau dijual lebih dulu [20], [21]. Untuk kopi ini penting karena kesegaran roast bean cepat turun.

**7. Apa bedanya FIFO dengan FEFO?** *(Slide 5)*
FEFO (first expired, first out) mengeluarkan barang yang paling dekat kedaluwarsa [22]. Di Dopy, umur simpan dihitung dari tanggal produksi, jadi batch tertua otomatis juga yang paling dekat kedaluwarsa. Hasil FIFO dan FEFO di sini sama.

**8. Apa itu peramalan permintaan?** *(Slide 5, 6)*
Memperkirakan berapa yang akan laku minggu depan berdasarkan data penjualan minggu-minggu sebelumnya. Hasilnya jadi dasar keputusan berapa yang perlu disangrai dan dibeli.

**9. Apa itu safety stock?** *(Slide 5, 8, 14)*
Stok cadangan untuk berjaga-jaga kalau penjualan lebih ramai dari ramalan. Rumusnya Persamaan (3): SS = Z × σ × √LT. Sistem menghitungnya dua kali: untuk roast bean pakai lead time sangrai, untuk green bean pakai lead time pemasok, yaitu Persamaan (7): SSg = Z × σg × √(LTp ÷ 7).
- Z = 1,65, artinya target 95% aman dari kehabisan.
- σ = seberapa naik-turun penjualan mingguan (simpangan baku).
- LT = lead time, yaitu waktu tunggu sampai barang siap jual.

**10. Apa itu reorder point (ROP)?** *(Slide 5, 8, 14)*
Titik pesan ulang: kalau stok turun sampai angka ini, saatnya sangrai atau beli lagi. Rumusnya Persamaan (4): ROP = d̄ × LT + SS, dengan d̄ rata-rata permintaan mingguan. Untuk green bean, Persamaan (8): ROPg = ḡ × LTp ÷ 7 + SSg. Sistem juga menghitung tanggal beli paling lambat, yaitu kapan stok green diperkirakan turun ke ROPg.

**11. Apa itu lead time?** *(Slide 8, 14)*
Waktu tunggu dari saat memutuskan sampai barang siap. Ada dua di sistem:
- Lead time sangrai: bawaan 1 minggu, bisa diubah Owner.
- Lead time pemasok (LTp, dalam hari): diambil dari menu Pemasok (arabika 5, robusta 3, liberika 7 hari) dan dipakai untuk safety stock serta ROP green bean. Dibagi 7 supaya jadi minggu.

## B. Masalah dan tujuan

**12. Apa masalah utama Dopy?** *(Slide 2)*
1. Green bean berlebih karena dibeli borongan tanpa hitungan.
2. Stok kurang saat ramai karena kapasitas sangrai terbatas.
3. Pencatatan manual sehingga stok selisih dan FIFO tidak konsisten.
4. Informasi tersebar di WhatsApp, buku, dan spreadsheet.

Akar masalahnya ada di pencatatan, jadi perbaikan dimulai dari situ.

**13. Apa tujuan proyek ini?** *(Slide 3)*
Merancang dan membangun sistem informasi persediaan berbasis web untuk Dopy Coffee Roastery yang:
- mencatat persediaan per batch dengan FIFO otomatis;
- meramalkan permintaan mingguan dengan SMA-4 dan mengukur akurasinya dengan MAPE;
- mengubah ramalan menjadi rekomendasi kg sangrai dan kg pembelian green bean (safety stock & ROP);
- skalanya cocok untuk usaha mikro: sederhana, bisa dibuka dari ponsel, hitungannya bisa dicek ulang pemilik.

## C. Metode dan sistem

**Tambahan: metode penelitiannya apa?** *(Slide 6)*
Studi kasus dengan pendekatan rancang bangun sistem. Datanya:
- Data primer dari wawancara dengan pemilik: jenis kopi, bentuk produk, kemasan, segmen pelanggan.
- Data sekunder dari studi kepustakaan.

Sistem dirancang dengan UML (use case dan activity diagram) dan dikembangkan dengan model Prototype.

**Tambahan: kenapa model Prototype? Sudah diuji ke pemilik?** *(Slide 6)*
Prototype artinya versi awal dibangun cepat, lalu diperbaiki bertahap [19]. Model ini dipilih karena kebutuhan usaha mikro belum terdokumentasi tertulis. Prototipe kami disusun dari kebutuhan hasil wawancara dan diperbaiki oleh tim sampai kriteria yang dirumuskan terpenuhi. **Uji coba bersama pemilik belum dilakukan**: itu keterbatasan dan masuk saran pengembangan.

**Tambahan: apa isi use case dan activity diagram?** *(Slide 7)*
- Use case diagram: tiga aktor (Owner, Staf Produksi/Gudang, Kasir) dan fungsi yang boleh dipakai masing-masing.
- Activity diagram: alur dari penerimaan green bean, produksi, penjualan dengan potong FIFO, sampai peramalan dan rekomendasi.

**14. Kenapa memilih SMA-4, bukan metode lain?** *(Slide 6)*
- Permintaan kopi Dopy relatif stabil, dan moving average cocok untuk pola stasioner [24], [25].
- Rumusnya sederhana (rata-rata 4 minggu terakhir), jadi pemilik bisa menghitung ulang sendiri tanpa keahlian statistik.
- Hasilnya sudah sangat akurat: MAPE 6%.
- Penelitian di Jember juga mendapati SMA lebih akurat daripada regresi linier untuk penjualan kopi [17].

**15. Bagaimana cara menghitung SMA-4?** *(Slide 6, 13)*
Persamaan (1): F(t+1) = (D(t) + D(t−1) + D(t−2) + D(t−3)) / 4. Contohnya F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg.

**16. Apa itu MAPE dan bagaimana membacanya?** *(Slide 6, 13)*
MAPE (Persamaan 2) adalah rata-rata selisih ramalan terhadap penjualan aktual, dalam persen. Kriteria Lewis [26]:

| MAPE | Kategori |
|---|---|
| < 10% | sangat akurat |
| 10–20% | baik |
| 20–50% | cukup |
| > 50% | tidak akurat |

**17. Bagaimana MAPE 6,0025% didapat?** *(Slide 13)*
Error minggu 5–8 adalah 11,36%; 0,00%; 7,89%; dan 4,76%. Rata-ratanya (11,36 + 0 + 7,89 + 4,76) / 4 = 6,0025%. Artinya ramalan rata-rata meleset sekitar 6% dari penjualan aktual, dan itu masuk kategori sangat akurat.

**18. Kenapa minggu 1–4 tidak punya ramalan?** *(Slide 13)*
SMA-4 butuh data 4 minggu ke belakang. Ramalan pertama baru bisa dibuat untuk minggu ke-5.

**19. Ramalan minggu ke-9 dipakai untuk apa?** *(Slide 13, 14)*
F(9) = 20,50 kg menjadi dasar rekomendasi berapa kg roast bean yang perlu disangrai minggu itu.

**20. Kalau nanti ramalannya tidak akurat lagi bagaimana?** *(Slide 16)*
Sesuai saran di artikel: kalau MAPE bulanan di atas 10%, kami pertimbangkan metode adaptif seperti weighted moving average atau exponential smoothing [31]. Itu rencana pengembangan, bukan fitur sistem sekarang. Saat ini aplikasi hanya menampilkan catatan kalau MAPE ≥ 10%.

**21. Bagaimana sistem menghitung rekomendasi sangrai dan pembelian?** *(Slide 8, 14)*
Langkah-langkahnya, sesuai Persamaan (3)–(9):
1. D = sisa kebutuhan roast minggu ini: ramalan roast + ramalan bubuk yang disetarakan ke roast (susut giling 1%), dikurangi yang sudah terjual.
2. Safety stock roast (3) dan ROP roast (4), pakai lead time sangrai.
3. Roast yang disangrai (5): R = maks(0, D + SS − S). S = stok roast setara, hanya batch yang belum kedaluwarsa.
4. Ubah ke green mentah (6): G = R ÷ 0,82 ÷ (1 − 0,04).
5. Safety stock green (7) dan ROP green (8), pakai lead time pemasok.
6. Green yang dibeli (9): B = maks(0, G + Gs + SSg − Sg). Gs = kebutuhan green untuk SKU green bean yang dijual mentah, Sg = stok green. Ditambah tanggal beli paling lambat.

Contoh Tabel 3 di slide 14 memakai deret Tabel 2 saja, jadi Gs = 0:
- σ = 1,309 kg, SS = 2,16 kg, ROP = 22,16 kg.
- Roast disangrai 20,50 + 2,16 − 5 = 17,66 kg.
- Green untuk sangrai 22,43 kg, σ green 1,663 kg, safety stock green 2,74 kg.
- Green dibeli 22,43 + 2,74 − 10 = 15,18 kg.

Di aplikasi ada 14 langkah, ditutup bagian "Penjelasan istilah". Pada data contoh 4 Des 2026, arabika perlu disangrai 12,55 kg, beli 0 kg, dan pesan berikutnya paling lambat 11 Des 2026.

**22. Kenapa dibagi 0,82 dan 0,96?** *(Slide 8, 14)*
- 0,82: saat disangrai, 1 kg green menyusut jadi 0,82 kg roast karena airnya menguap (rendemen 82%).
- 0,96: sebelum disangrai, sekitar 4% biji cacat dibuang saat sortasi.

Jadi untuk mendapat roast sekian kg, green mentah yang dibutuhkan harus lebih banyak.

**23. Bagaimana FIFO dijamin di sistem?** *(Slide 7, 10–12)*
Setiap kali stok dipakai (sangrai, giling, kemas, jual), sistem mengurutkan batch dari tanggal tertua dan memotong batch tertua yang belum kedaluwarsa lebih dulu. Batch yang sudah kedaluwarsa dilewati dan ditandai "perlu dibuang". Struk penjualan menampilkan batch yang dipotong, dan menu Stok & Batch menampilkan kolom Terpakai, Sisa, serta riwayat tiap batch, jadi bisa dibuktikan langsung saat demo.

**24. Kalau stok fisik beda dengan catatan sistem?** *(Slide 11)*
Pakai stock opname per batch: masukkan jumlah fisik dan alasan, yang wajib diisi (misalnya kemasan rusak). Selisihnya tercatat di kartu stok, jadi bisa ditelusuri.

**25. Siapa saja pengguna sistem?** *(Slide 9)*
- Owner: semua menu.
- Staf produksi/gudang: penerimaan, produksi, stok, opname.
- Kasir: penjualan dan cek stok.

Menu dibatasi sesuai tugas masing-masing.

**26. Dibangun pakai apa dan disimpan di mana datanya?** *(Slide 9; detail teknis tidak ada di slide/artikel)*
- Aplikasinya web (React + TypeScript), bisa dibuka dari browser laptop atau HP: scm.tiyoouw.app.
- Versi demo menyimpan data di peramban masing-masing, jadi tiap orang yang mencoba punya data sendiri. Belum ada basis data bersama antarpengguna; ini disebut sebagai keterbatasan (slide 15).
- Basis data awan dengan login masuk saran pengembangan (slide 16).

**27. Kenapa berbasis web, bukan aplikasi Android?** *(Slide 3, 9)*
Cukup dibuka dari browser di HP atau laptop tanpa pasang dari toko aplikasi, satu kode untuk semua perangkat, dan biayanya murah untuk usaha mikro.

**28. Datanya dari mana? Data asli?** *(Slide 13)*
Parameter sistem (jenis kopi, bentuk, kemasan, segmen pelanggan) dari wawancara dengan pemilik. Demo memakai data contoh 16 minggu; delapan minggu terakhir Roast Arabika 200 g disamakan dengan Tabel 2. {{cek: pastikan jawaban kelompok, apakah Tabel 2 berasal dari catatan pemilik atau ilustrasi}} Uji pada data operasional nyata termasuk saran pengembangan.

**29. Bagaimana sistem diuji?** *(Slide 13, 14, 15)*
- Hasil sistem dicocokkan dengan hitungan manual. Menu Peramalan menampilkan F5–F9 dan MAPE 6,0025%, sama dengan Tabel 2. Rumus rekomendasi juga dicek dengan contoh Tabel 3.
- FIFO bisa dibuktikan saat demo lewat struk dan riwayat batch.
- Uji coba prototipe bersama pemilik dan uji pada data operasional nyata **belum dilakukan**. Itu keterbatasan yang kami sebut terus terang, dan masuk saran.

## D. Dampak dan pengembangan

**30. Apa dampaknya bagi usaha?** *(Slide 15)*
Dampak nyata belum diukur karena prototipe belum diujicobakan bersama pemilik. Yang sudah ada dan bisa ditunjukkan:
- Satu sumber data stok per batch yang terpotong otomatis, sehingga arus informasi penjualan sampai ke keputusan pengadaan.
- FIFO konsisten, jadi risiko kopi menua di gudang bisa ditekan.
- Keputusan sangrai dan beli punya dasar hitungan: kg sangrai, kg beli, dan tanggal beli paling lambat.

**Bonus: apa rencana pengembangan berikutnya?** *(Slide 16)*
1. Notifikasi ke ponsel pemilik saat stok melewati safety stock dan ROP (sekarang sudah tampil di dashboard).
2. Peramalan adaptif (WMA atau exponential smoothing) bila MAPE bulanan > 10%.
3. Portal pemesanan mandiri untuk kafe langganan (cek stok, pre-order).
4. Evaluasi kinerja pemasok: biji cacat, harga, ketepatan waktu.
5. Basis data awan dengan login, uji coba prototipe bersama pemilik, dan uji akurasi pada data operasional nyata.

**Tambahan: kenapa di menu Peramalan hanya ada MAPE?** *(Slide 6, 13)*
Akurasi diukur dengan MAPE dan kriteria Lewis [26]. Minggu dengan penjualan 0 kg ditandai dan tidak ikut dihitung, karena MAPE tidak bisa dihitung kalau aktualnya nol [27]. Kalau MAPE ≥ 10%, aplikasi menampilkan catatan untuk mempertimbangkan metode adaptif.

**Tambahan: apa isi menu Laporan?** *(Slide 9)*
Tiga laporan: stok, penjualan (dengan filter periode), dan rekomendasi. Masing-masing bisa diekspor CSV atau dicetak/simpan PDF. Akurasi ramalan cukup dilihat di menu Peramalan.

**Tambahan: apakah stok kemasan juga dicatat?** *(Slide 9)*
Ya. Pouch kosong dicatat per ukuran: bertambah saat penerimaan kemasan dan berkurang satu per bungkus saat Kemas. Kalau pouch habis, proses kemas ditolak.

**Tambahan: kenapa rujukannya pakai nomor [1], [2], bukan nama-tahun?** *(Slide 17)*
Template JIIP aslinya memakai gaya nama-tahun (Harvard), tetapi kelompok memilih sitasi bernomor sesuai urutan kemunculan. Nomor di slide sama dengan Daftar Rujukan artikel [1]–[31].
