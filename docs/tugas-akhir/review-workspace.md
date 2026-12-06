# Review Tab WORKSPACE — Jurnal SCM Dopy

- **Dokumen:** "Jurnal SCM Dopy-Workspace", tab **WORKSPACE** (`t.cwieuuiwc7h4`)
  https://docs.google.com/document/d/1WcZ92sKaekQQQH9zFrfdyFoDmkg-CTn45UVYrs5E5iU/edit?tab=t.cwieuuiwc7h4
- **Dibaca:** 6 Des 2026, versi terakhir diubah 6 Des 2026 15:56 UTC. Dibaca lewat Docs API (`includeTabsContent`), hanya baca. **Google Doc tidak diubah sama sekali.**
- **Dibandingkan dengan:**
  - tab DRAFT AI (`t.0`);
  - `jurnal-draft.md`, `docs/PRD.md` v1.1 dan `docs/SISTEM-LENGKAP.md`;
  - kode sistem live (`src/domain/forecast.ts`, `recommend.ts`, `domain.test.ts`);
  - `referensi.md` (30 sumber terverifikasi);
  - aturan template JIIP (dibaca read-only dari Doc template di Drive).
- **Aturan rujukan dari template JIIP:**
  - Pakai "aturan Harvard-Anglia": sitasi (nama, tahun), daftar pustaka **alfabetis tanpa nomor**.
  - Setiap entri wajib pernah diacu di naskah.
  - Penulis sama diurutkan menurut tahun (2011a, 2011b).
  - Teks template minta nama penulis di daftar pustaka ditulis **huruf besar semua**, tapi contoh di bawahnya justru gaya APA biasa: `Itryah, I., & Anggraini, B. F. (2022). Judul. JIIP..., 5(10), 3918-3962. https://doi.org/...`.

## Status setelah keputusan owner (7 Des 2026)

**Hasil:**
- **Doc versi perbaikan:** "Jurnal SCM Dopy — versi perbaikan (6 Des)", di folder Jurnal (Drive "SCM Dopy - Tugas Akhir Kelompok 3"):
  https://docs.google.com/document/d/1eUHhcZJj2BM95MNJgNXdtiS7YsmA1drEOWEbcFk4DJk/edit
  - Sumbernya `jurnal-perbaikan.md`, dibangun dengan `python build_jurnal.py TEMPLATE.docx --shots --src jurnal-perbaikan.md --out jurnal-perbaikan.docx`.
  - TEMPLATE = template JIIP asli, yaitu revisi 1 Doc template, diekspor read-only.
  - Hasilnya 10 halaman: 9 gambar, 3 tabel, 9 persamaan, sitasi [1]–[31] urut kemunculan, 31 entri daftar rujukan bernomor (semuanya disitasi), dan {{cek}} di-highlight kuning.
  - **Tidak di-share oleh AI**, tapi Doc ini mewarisi setelan folder induk yang sudah di-set owner menjadi "siapa saja yang punya link: editor". Pewarisan itu tidak bisa diputus lewat API (403), dan setelan folder tidak diubah.
- **Tab WORKSPACE, kepala naskah:** diisi langsung (judul, 4 penulis dari sampul proposal, afiliasi dan e-mail sebagai {{cek}} kuning, abstrak EN 228 kata dan ID 219 kata, 5 kata kunci EN/ID). Badan naskah tidak diubah; sudah diverifikasi dengan diff sebelum dan sesudah.
- **Tab WORKSPACE, komentar:** 51 komentar total: 1 pengantar, 1 kepala naskah (C1–C7), dan 49 untuk temuan lain (A1 dan A3 masing-masing di dua lokasi; C8 tidak dikomentari karena diisi redaksi). Drive API tidak bisa meng-anchor komentar ke teks di tab tertentu, jadi tiap komentar memuat kutipan teks yang dimaksud (`quotedFileContent`) dan kode temuannya.
- **`referensi.md`:** 4 sumber baru (Stiawan, Taufiq, Andani, Humanika) dicatat di bagian H beserta status verifikasinya.
- **Catatan untuk owner:** template JIIP aslinya memakai Harvard (nama, tahun; alfabetis tanpa nomor). Owner memilih gaya **angka**, jadi versi perbaikan memakai [n] sesuai urutan kemunculan pertama.

**Keputusan per temuan:**

| Temuan | Keputusan owner | Status di versi perbaikan |
|---|---|---|
| A1 | perbaiki | ✔ Gambar 1–9 urut; Gambar 9 Menu Rekomendasi disisipkan |
| A2 | terapkan | ✔ Pers. (5)–(9) sesuai `recommend.ts` (D, SSg, ROPg, Gs) + keterangan |
| A3 | **jangan** tambah subbab PWA/unit test/e2e | ✔ Kalimat "Unit test …" diganti rujukan ke Menu Peramalan (Gambar 8); kalimat PWA diganti "berbasis web dan dapat dibuka dari ponsel"; keterbatasan tidak lagi menyebut penyimpanan peramban/IndexedDB |
| A4 | belum diputuskan | ⚠ Kalimat asal data Tabel 2 di-highlight `{{cek: Tabel 2 data asli pemilik atau ilustrasi}}`; kata "data contoh" untuk Tabel 2 dihapus dari keterbatasan |
| A5 | sebut "Dopy Coffee Roastery" | ✔ Konsisten di abstrak, Pendahuluan, Metode, Pembahasan, Simpulan; judul tetap tanpa nama (aturan template) |
| A6 | terapkan | ✔ |
| A7 | **tidak ada** uji coba dengan pemilik | ✔ Prototype dirumuskan tanpa klaim umpan balik; ditambahkan ke keterbatasan dan saran. Stiawan [19] tetap dipakai karena abstraknya terverifikasi memakai prototyping |
| A8–A11 | boleh | ✔ Kalimat disesuaikan abstrak. Tambahan: klaim "ramalan Andani tidak dikonversi menjadi kebutuhan bahan baku" dibuang karena abstrak Andani justru menyebut tujuan itu |
| A12–A20 | terapkan | ✔ (A13: subjudul tanpa nomor; A17: nomor persamaan rata kanan; A20: catatan pembulatan ditambahkan) |
| B1 | **angka** | ✔ [1]–[31] urut kemunculan; UML hanya merujuk Taufiq [15] (Stiawan tidak menyebut UML) |
| B2 | perbaiki | ✔ 31 disitasi = 31 di daftar. Biørn-Hansen, Muawwal, dan Nugraha keluar (tidak disitasi lagi) |
| B3 | — | ✔ Sudah beres di daftar kelompok (7 Des) |
| B4, B5 | angka | ✔ Bernomor, isi entri gaya contoh template |
| B6–B8 | — | ✔ Entri Andani, Humanika, dan Stiawan diperbaiki |
| B9 | — | ✔ Dicatat di `referensi.md` bagian H |
| B10, B11 | — | ✔ Tidak perlu perubahan |
| C1–C7 | isi di WORKSPACE | ✔ Diisi; afiliasi dan e-mail masih {{cek}} |
| C8 | — | Dibiarkan kosong (diisi redaksi) |
| C9 | — | ✔ Header JIIP ada di versi perbaikan |
| C10 | belum diputuskan | ⚠ Lihat A4 |
| C11 | perbaiki | ✔ |
| C12 | tidak ada uji coba | ✔ Lihat A7 |
| C13 | sebut nama | ✔ |
| D1–D11 | terapkan sesuai usulan, kecuali D2 dan D8 (keputusan A3) | ✔ D4–D7 dan D9 dikembalikan; D2 dan D8 tidak dikembalikan |

**{{cek}} yang tersisa:**
1. Afiliasi (program studi, fakultas, universitas).
2. E-mail penulis korespondensi, dan siapa yang diberi tanda * (sementara penulis pertama).
3. Data Tabel 2: data asli pemilik atau ilustrasi.

---

Cara pakai:
- Kolom **Usulan** berisi teks pengganti yang siap ditempel.
- `{{cek}}` = harus diputuskan atau diisi kelompok.
- `{{Unverified}}` = belum bisa kucek dari sumber.
- **[KELOMPOK]** = hanya kelompok yang bisa mengisi.

## Ringkasan

| Kategori | Jumlah |
|---|---|
| A. Salah / tidak sesuai / janggal (fakta, logika, bahasa, konsistensi) | 20 |
| B. Rujukan | 11 |
| C. Belum terisi | 13 (6 di antaranya [KELOMPOK]) |
| D. Hilang atau berubah dibanding DRAFT AI | 11 |
| **Total** | **55** |

### Prioritas (kerjakan dulu)

1. **B1.** Gaya sitasi campur. Metode memakai nomor IEEE [8]–[27], bagian lain (nama, tahun). Template minta (nama, tahun) dan daftar alfabetis tanpa nomor.
2. **B2.** 19 sumber yang disitasi di teks tidak ada di Daftar Rujukan.
3. **A1.** Nomor gambar kacau. "Gambar 3" dipakai dua kali, dan Gambar 8 dirujuk padahal gambarnya tidak ada.
4. **A2.** Rumus rekomendasi (5)–(7) tidak sama dengan sistem. Tabel 3 dan contoh live memakai SSg dan tanggal beli yang rumusnya tidak ada di Metode.
5. **A3/A4.** Metode tidak lagi menjelaskan implementasi, pengujian, dan data. Akibatnya Hasil ("Unit test memastikan …") dan Pembahasan ("PWA", "data contoh") merujuk ke hal yang tidak pernah dijelaskan. Subbab 2.1 malah mengesankan Tabel 2 berasal dari pemilik.
6. **A8–A11.** Empat klaim tentang sumber lebih kuat dari isi abstraknya (Taufiq, Azis, Andani, Humanika).
7. **C1–C7.** Judul, penulis, afiliasi, e-mail, abstrak, dan kata kunci masih teks template.

---

## A. Salah, tidak sesuai, atau janggal

| No | Lokasi | Kutipan | Masalah | Usulan (siap tempel) |
|---|---|---|---|---|
| A1 | Metode 2.3 dan seluruh Hasil | "Gambar 3 Activity Diagram …" lalu "Dashboard (Gambar 3)"; "… Penjelasan istilah (Gambar 8)" | **"Gambar 3" dipakai dua kali.** Semua gambar di Hasil jadi salah nomor satu angka. Gambar 8 (Menu Rekomendasi) disebut di teks tapi gambarnya sudah tidak ada. | Ganti nomornya: Gambar 2 Use Case, 3 Activity, **4** Dashboard, **5** Tahap Sangrai, **6** Penjualan, **7** Stok & Batch, **8** Peramalan, **9** Rekomendasi. Teks di Hasil ikut diganti: "Dashboard (Gambar 4)", "Pada contoh Gambar 5", "Pada menu Penjualan (Gambar 6)", "Menu Stok & Batch (Gambar 7)", "ditunjukkan pada Tabel 2 dan Gambar 8", "ditutup bagian Penjelasan istilah (Gambar 9)". Sisipkan lagi screenshot `04-owner-rekomendasi.png` (folder Screenshot di Drive) dengan caption: **"Gambar 9. Menu Rekomendasi: Empat Belas Langkah Perhitungan sampai Kilogram Sangrai, Kilogram Pembelian, dan Tanggal Beli Paling Lambat"** |
| A2 | Metode 2.5, Rekomendasi, Pers. (5)–(7) | "R = maks(0, F + SS − S) … B = maks(0, G + SSg − Sg)"; "F: Ramalan permintaan minggu berjalan" | **Tidak sama dengan sistem** (`recommend.ts`) dan dengan contoh live di Hasil:<br>• Sistem memakai **D** = sisa kebutuhan minggu ini (ramalan dikurangi yang sudah terjual, bubuk disetarakan ke roast dengan susut giling 1%), bukan F. Teks Hasil sendiri menyebut "sisa kebutuhan arabika minggu itu 25,43 kg".<br>• Rumus B tidak memuat kebutuhan green bean yang dijual mentah (Gs).<br>• **SSg dan ROPg tidak punya rumus**, padahal Tabel 3 menghitung "1,65 × 1,663 × √(7 ÷ 7)" dan Hasil menyebut "tanggal beli paling lambat".<br>• LT di Pers. (3) satuannya minggu, sedangkan lead time pemasok satuannya hari. Konversi ÷7 tidak dijelaskan. | Ganti blok Pers. (5)–(7) dan keterangannya dengan:<br>`R = maks(0, D + SS − S)  (5)`<br>`G = R ÷ y ÷ (1 − s)  (6)`<br>`SSg = Z × σg × √(LTp ÷ 7)  (7)`<br>`ROPg = ḡ × LTp ÷ 7 + SSg  (8)`<br>`B = maks(0, G + Gs + SSg − Sg)  (9)`<br>Keterangan: D: sisa kebutuhan roast bean minggu berjalan, yaitu ramalan roast ditambah ramalan bubuk yang disetarakan ke roast (susut giling 1%), dikurangi yang sudah terjual (kg); S: stok roast bean setara yang belum kedaluwarsa (kg); R: roast bean yang perlu disangrai (kg); y: rendemen sangrai (82%); s: bagian cacat sortasi (4%); G: green bean mentah untuk sangrai (kg); σg: simpangan baku kebutuhan green bean mentah mingguan (kg); LTp: lead time pemasok dalam hari (menu Pemasok: arabika 5, robusta 3, liberika 7 hari); ḡ: rata-rata kebutuhan green bean mentah mingguan (kg); Gs: kebutuhan green bean untuk SKU green bean yang dijual mentah (kg); Sg: stok green bean setara mentah (kg); B: green bean yang perlu dibeli (kg). Safety stock dan reorder point dihitung terpisah untuk roast bean (lead time sangrai 1 minggu) dan green bean (lead time pemasok). Sistem juga menghitung tanggal beli paling lambat, yaitu saat sisa green bean setelah dipakai diperkirakan turun ke ROPg. |
| A3 | Metode (tidak ada) ↔ Hasil dan Pembahasan | Hasil: "Unit test memastikan sistem menghasilkan F5–F9 …"; Pembahasan: "Penerapan berbasis PWA tanpa server fisik …" | **Logika loncat.** Metode tidak lagi menjelaskan implementasi (PWA, IndexedDB), pengujian (43 unit test, 17 skenario e2e), dan penerapan, tapi Hasil dan Pembahasan memakainya. Angka-angkanya sesuai sistem live (43 unit test Vitest, 17 skenario Playwright × 2 lebar layar = 34 tes). | Tambah subbab **"2.6 Implementasi dan Pengujian"**: "Sistem diimplementasikan sebagai aplikasi web satu halaman dengan React, TypeScript, Vite, dan Tailwind CSS, yang dapat dipasang sebagai progressive web app (PWA). PWA dipilih karena dapat dipasang di ponsel tanpa toko aplikasi dan tetap terbuka saat luring (Biørn-Hansen et al., 2017; Muawwal, 2024), dan arsitektur luring-dulu terbukti menjaga pencatatan transaksi pada koneksi yang tidak stabil (Nugraha et al., 2026). Data versi demo disimpan di IndexedDB peramban melalui lapisan penyimpanan terpisah agar dapat diganti dengan basis data awan. Pengujian dilakukan dengan 43 unit test (Vitest) untuk SMA-4 dan MAPE, FIFO dan kedaluwarsa, konversi rendemen, rekomendasi, dan validasi, serta 17 skenario end-to-end (Playwright) yang masing-masing dijalankan pada lebar layar 1440 px dan 390 px (34 tes), otomatis melalui GitHub Actions. Sistem diterapkan di layanan hosting statis dengan alamat https://scm.tiyoouw.app." (Kalau paragraf ini dipakai, tambahkan entri Biørn-Hansen et al. (2017) ke daftar; lihat B2.) |
| A4 | Metode 2.1 ↔ Hasil (Tabel 2) ↔ Pembahasan | 2.1: "Untuk memperoleh data yang relevan dengan kondisi nyata … wawancara dengan pemilik"; Pembahasan: "evaluasi akurasi yang masih memakai data contoh" | **Saling bertentangan.** 2.1 membuat pembaca mengira Tabel 2 berasal dari pemilik, padahal Pembahasan menyebutnya data contoh. Asal "SKU acuan" juga tidak pernah dijelaskan. Di sistem live, data adalah seed 16 minggu untuk 27 SKU. | Tambah di akhir 2.1: "Data yang digunakan untuk pengujian sistem adalah data contoh penjualan mingguan selama 16 minggu untuk 27 SKU; delapan minggu terakhir SKU acuan (roast bean arabika kemasan 200 g) disamakan dengan contoh perhitungan pada kajian awal {{cek: deret Tabel 2 berasal dari catatan pemilik atau ilustrasi}}." **[KELOMPOK]** |
| A5 | Pendahuluan ¶3 ↔ Metode (4×) | Pendahuluan: "sebuah usaha penyangraian kopi skala mikro di Kabupaten Jember"; Metode: "pada Dopy Coffee Roastery" | **Tidak konsisten.** Pendahuluan menyamarkan nama usaha, Metode menyebutnya terang-terangan. (Template hanya melarang nama lokasi di **judul**.) | Pilih salah satu dan pakai di seluruh naskah. Kalau disamarkan, ganti "Dopy Coffee Roastery" di Metode menjadi "objek kajian". Kalau disebut, ganti di Pendahuluan: "Objek kajian adalah Dopy Coffee Roastery, usaha penyangraian kopi skala mikro di Kabupaten Jember yang …". {{cek: izin pemilik untuk menyebut nama}} **[KELOMPOK]** |
| A6 | Metode 2.5, FIFO | "Batch yang telah melewati tanggal kedaluwarsa dilewati, sejalan dengan prinsip FEFO [20]." | **Konsepnya keliru.** FEFO artinya mengeluarkan batch yang paling dekat kedaluwarsa, bukan melewati batch yang sudah kedaluwarsa. | "Batch yang sudah lewat kedaluwarsa dilewati, tidak dihitung sebagai stok, dan ditandai perlu dibuang. Pendekatan FEFO yang mengeluarkan batch paling dekat kedaluwarsa (Samsul et al., 2023) setara dengan FIFO pada produk yang umur simpannya dihitung dari tanggal produksi." |
| A7 | Metode 2.4 | "model Prototype … memperbaikinya secara berulang berdasarkan umpan balik … [8]" | Hasil tidak memuat bukti iterasi atau umpan balik dari pengguna. Belum terverifikasi juga apakah Stiawan & Rahmanto (2025) memang membahas model Prototype {{Unverified}}. | Kalau benar ada sesi uji coba dengan pemilik, tambahkan satu kalimat di Hasil, misalnya: "Versi awal didemonstrasikan kepada pemilik pada {{cek: tanggal}}, dan masukannya ({{cek: contoh}}) diterapkan pada versi berikutnya." **[KELOMPOK]** Kalau tidak ada, ganti 2.4 dengan tahapan DRAFT AI (analisis kebutuhan → perancangan → implementasi → pengujian → penerapan). Hapus [8] sebagai sumber definisi Prototype, kecuali sudah dicek di teks lengkapnya. |
| A8 | Pendahuluan ¶5 | "Taufiq et al. (2025) mengasumsikan pemakaian rata-rata tetap tanpa peramalan dan belum mengatur FIFO per batch" | **Lebih kuat dari isi abstraknya.** Abstrak Taufiq menyebut safety stock, ROP, notifikasi stok minimum, dan pelacakan kedaluwarsa. Soal "pemakaian rata-rata tetap" dan "FIFO per batch" tidak disebut sama sekali {{Unverified}}. | Kalau belum dicek di teks lengkapnya: "Taufiq et al. (2025) menerapkan safety stock dan reorder point serta pelacakan kedaluwarsa, tetapi tidak memuat peramalan permintaan, sedangkan ramalan pada Andani et al. (2022) tidak dikonversi menjadi kebutuhan bahan baku, safety stock, atau titik pemesanan ulang." |
| A9 | Pendahuluan ¶2 | "umumnya masih manual atau terpisah antarunit, sehingga data bersifat jeda waktu (pseudo-time) … kesalahan keputusan pengadaan serta penumpukan persediaan (Azis & Irjayanti, 2024)" | **Lebih kuat dari isi abstraknya.** Abstrak Azis & Irjayanti hanya menyebut kurangnya data real-time, serta visibilitas dan akurasi informasi. "Pseudo-time", "kesalahan pengadaan", dan "penumpukan persediaan" tidak ada di abstrak {{Unverified}}. | Kalau belum dicek di teks lengkapnya: "Persoalan tersebut bertemu dengan keterbatasan pencatatan usaha mikro, padahal kurangnya data real-time membuat akurasi dan visibilitas informasi menjadi penentu kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024)." |
| A10 | Pendahuluan ¶5 | "Andani et al. (2022) mendapati SMA lebih akurat … pada penjualan kopi sangrai di Jember (MAPE 21,04% berbanding 36,99%)" | Angka MAPE dan lokasi Jember sudah benar (abstrak: 21,037% dan 36,989%). Tapi objek studinya "produk kopi" di PT Rifki Kopi Sejahtera; kata "kopi sangrai" tidak ada di abstrak. | "… pada penjualan produk kopi sebuah industri kopi di Jember (MAPE 21,04% berbanding 36,99%) …" |
| A11 | Pendahuluan ¶1 | "… sehingga konsistensi stok dan mutu sulit dijaga (Humanika et al., 2024)" | Abstrak Humanika hanya menyebut pengiriman lambat, biaya logistik tinggi, dan pasokan yang tidak cocok dengan permintaan. Bagian "konsistensi stok dan mutu" adalah tafsiran kita sendiri. | "Roastery spesialti di Yogyakarta pun menghadapi waktu pengiriman yang lambat, biaya logistik yang tinggi, serta ketidakcocokan antara pasokan dan permintaan (Humanika et al., 2024)." |
| A12 | Metode, paragraf pembuka | "Tahapan penelitian ini menggambarkan proses sistematis … menggunakan dua jenis sumber data" | **Logika loncat.** Paragrafnya mengumumkan "tahapan" tapi langsung berpindah ke sumber data. Tahapannya sendiri tidak pernah disebut. | "Penelitian ini merupakan studi kasus dengan pendekatan rancang bangun sistem, melalui tahapan pengumpulan data, perancangan sistem, pengembangan sistem dengan model Prototype, dan analisis sistem, seperti diuraikan pada subbab berikut. Data penelitian terdiri atas data primer dan data sekunder." |
| A13 | Seluruh naskah, penomoran subbab | "2.1 Sumber Data Primer … 2.5 Metode Analisis Sistem" | Hanya Metode yang bernomor. Pendahuluan dan Hasil tidak bernomor, dan judul seperti "Use Case Diagram" atau "First in First Out (FIFO)" tidak punya gaya subjudul yang sama. | Pilih satu gaya. Sarannya ikut DRAFT AI dan template (subjudul tanpa nomor): hapus "2.1"–"2.5" dan jadikan semua subjudul bergaya Heading 2. |
| A14 | Metode 2.5 | "Peramalan Simpel Moving Average" | Istilah campur dan tidak baku. | "Peramalan *Simple Moving Average*" (istilah asing dimiringkan, sesuai template) |
| A15 | Caption Gambar 2 dan 3 | "Gambar 2 Use Case Diagram sistem informasi persediaan Dopy Coffee Roastery" | Tanpa titik setelah nomor dan tidak title case, beda dengan caption lain ("Gambar 1. …"). | "Gambar 2. Use Case Diagram Sistem Informasi Persediaan" · "Gambar 3. Activity Diagram Alur Persediaan, Penjualan, dan Rekomendasi" |
| A16 | Metode 2.3, Use Case | "Sistem memiliki tiga aktor dengan hak akses berbeda. [gambar]" | Aktornya tidak disebut namanya, dan gambar menempel di paragraf yang sama. | "Sistem memiliki tiga aktor dengan hak akses berbeda, yaitu Owner, Staf Produksi/Gudang, dan Kasir (Gambar 2)." Lalu taruh gambarnya di paragraf sendiri, rata tengah. |
| A17 | Persamaan (1)–(7) | "F(t+1) = … ⏎ (1)"; baris MAPE diawali tab | Template: nomor persamaan rata kanan di **baris yang sama**, ditulis dengan equation editor. Di WORKSPACE nomornya turun ke baris sendiri. | Tulis rumus dan nomornya dalam satu baris dengan tab rata kanan, misalnya `F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4 ⇥ (1)`, dan hapus tab di awal baris MAPE. |
| A18 | Hasil, ¶ awal | "tiga peran yang masuk dengan satu ketukan" | Bahasa lisan. | "Sistem dipakai oleh tiga peran yang dipilih pada halaman masuk, dengan menu yang dibatasi sesuai tugas seperti pada Tabel 1." |
| A19 | Metode 2.5, ROP | "Reorder point … [9]" | Hanya mendefinisikan d̄. LT dan SS memang sudah dijelaskan di Pers. (3), tapi tidak dirujuk. | Tambahkan di keterangan: "LT dan SS seperti pada Persamaan (3)." |
| A20 | Hasil, setelah Tabel 2 | "MAPE = (1/4) × (11,36 + 0,00 + 7,89 + 4,76) = 6,0025%" | Bukan salah. Sistem juga menghitung MAPE dari persentase yang sudah dibulatkan 2 desimal (`forecast.ts`). Tapi kalau dihitung tanpa pembulatan hasilnya 6,005%, jadi bisa ditanya dosen. | Opsional, tambahkan: "(rata-rata galat persentase yang dibulatkan dua desimal, sama dengan perhitungan sistem)." |

## B. Rujukan

| No | Lokasi | Kutipan | Masalah | Usulan (siap tempel) |
|---|---|---|---|---|
| B1 | Metode 2.3–2.5 | "[9], [8]", "[18], [19]", "[20]", "[21]", "[22], [23]", "[24]", "[25], [26]", "[9]", "[27]" | **Dua gaya sitasi campur.** Metode memakai IEEE bernomor, bagian lain (nama, tahun). Template minta (nama, tahun) dan daftar alfabetis tanpa nomor. Lewis malah muncul dua kali dengan dua gaya: [24] dan "Lewis (1982)". | Ganti tiap nomor:<br>• [8] → (Stiawan & Rahmanto, 2025)<br>• [9] → (Taufiq et al., 2025)<br>• [18] → (Fernandes & Arifin, 2020)<br>• [19] → (Susilawati & Farlina, 2021)<br>• [20] → (Samsul et al., 2023)<br>• [21] → (Muttaqin et al., 2022)<br>• [22] → (Anshori & Widyaningrum, 2022)<br>• [23] → (Marlina & Amri, 2024)<br>• [24] → Lewis (1982)<br>• [25] → (Brahmantyo et al., 2023)<br>• [26] → (Afrizal et al., 2025)<br>• [27] → (Suhendra et al., 2021)<br>Contoh: "… perancangan sistem persediaan sebelumnya (Stiawan & Rahmanto, 2025; Taufiq et al., 2025)"; "… FIFO berbasis web pada penelitian sebelumnya (Fernandes & Arifin, 2020; Susilawati & Farlina, 2021)"; "… sistem peramalan permintaan (Muttaqin et al., 2022) dan sesuai untuk permintaan yang polanya stasioner (Anshori & Widyaningrum, 2022; Marlina & Amri, 2024)"; "Interpretasi MAPE mengikuti kriteria Lewis (1982): …"; "… keterlambatan pasokan (Afrizal et al., 2025; Brahmantyo et al., 2023)"; "… selama lead time (Taufiq et al., 2025)"; "… persediaan suku cadang (Suhendra et al., 2021)". |
| B2 | Daftar Rujukan | (tidak ada) | **19 sumber disitasi tapi tidak ada di daftar:** Mentzer 2001, Baihaqi 2022, Bashiri 2021, Kurniawan 2023, Septarianes 2020, Wibowo & Palupi 2022, Azis & Irjayanti 2024, Tseng 2025, Ning & Yao 2023, Fauzi & Sheng 2022, Noviana 2022, Agil & Triase 2023, Aprila 2024, Djawa & Palandeng 2024, Wati 2024, Hyndman & Koehler 2006, Gardner 2006, Muawwal 2024, Nugraha 2026. Biørn-Hansen 2017 ditambahkan **hanya kalau** paragraf PWA (A3) dipakai. | Salin entrinya dari Daftar Rujukan tab DRAFT AI. Ke-19 entri itu sama persis dengan `referensi.md`, sudah terverifikasi DOI-nya, dan sudah dalam gaya contoh template. Gabungkan dengan entri yang sudah ada, lalu urutkan alfabetis tanpa nomor. Daftar final yang lengkap ada di bagian **Daftar Rujukan siap tempel** di bawah. |
| B3 | Daftar Rujukan | "[9] M. B. Taufiq …" dan "[30] Taufiq, M. B. …" | **Taufiq tercatat dua kali** dengan dua format. | Simpan satu saja, pakai format di daftar siap tempel. |
| B4 | Daftar Rujukan | "[8] … [9] … [18] … [27] … [30]" | Nomor loncat ([1]–[7] dan [10]–[17] tidak ada), dan urutannya tidak ikut urutan kemunculan di teks ([9] disitasi sebelum [8]). | Hapus semua nomor; template minta alfabetis tanpa nomor. |
| B5 | Daftar Rujukan, format | entri [8]–[27] gaya IEEE ("F. Stiawan and Y. Rahmanto, "…," vol. 14, no. 6, pp. …"), entri [28]–[30] gaya APA | Format entri campur. | Pakai gaya contoh template (APA): `Nama, I., & Nama, I. (Tahun). Judul. Jurnal, Vol(No), hlm. https://doi.org/...`. {{cek}} Teks template juga minta nama penulis **huruf besar semua** (mis. "AFRIZAL, N."), tapi contohnya tidak. Ikuti contoh template, kecuali dosen minta huruf besar. **[KELOMPOK]** |
| B6 | Daftar Rujukan [28] Andani | "Andani, I. S. D., Oktavianto, H., & Warisaji (2022) … 4(2). https://doi.org/10.32528/jasie.v4i2.13481" | Nomor halaman hilang (70–77). Penulis ketiga tanpa inisial (Taufiq Timur Warisaji). **DOI-nya tidak resolve** di doi.org (404 pada 6 Des 2026), padahal tercantum di halaman jurnal. | `Andani, I. S. D., Oktavianto, H., & Warisaji, T. T. (2022). Perbandingan peramalan jumlah penjualan produk kopi menggunakan metode regresi linear dan single moving average. Jurnal Aplikasi Sistem Informasi dan Elektronika (JASIE), 4(2), 70–77. https://jurnal.unmuhjember.ac.id/index.php/JASIE/article/view/13481` |
| B7 | Daftar Rujukan [29] Humanika | "… Agrimansion: Agribusiness Management & Extension, 25(3), 758–768. https://doi.org/10.29303/agrimansion.v25i3.1762" | **DOI-nya tidak resolve** di doi.org (404 pada 6 Des 2026). Nama jurnal di metadata situsnya "Jurnal Agrimansion". | `Humanika, E., Laily, D. W., & Irianto, H. (2024). Analisis rantai pasok biji kopi menggunakan pendekatan model Supply Chain Operation Reference (SCOR) di The Creator Coffee Roasters. Jurnal Agrimansion, 25(3), 758–768. https://agrimansion.unram.ac.id/index.php/Agri/article/view/1762` |
| B8 | Daftar Rujukan [8] Stiawan | "… [Online]. Available: https://sistemasi…/5461" | Belum memakai DOI. Artikelnya punya DOI `10.32520/stmsi.v14i6.5461` (resolve). Judul di metadata situs berbahasa Inggris; judul Indonesia di WORKSPACE belum kucek di PDF {{Unverified}}. | `Stiawan, F., & Rahmanto, Y. (2025). Perancangan sistem informasi persediaan barang real-time berbasis web: Solusi efisiensi operasional di PT. Visual Media Creative. Sistemasi: Jurnal Sistem Informasi, 14(6), 2630–2643. https://doi.org/10.32520/stmsi.v14i6.5461` (judulnya disamakan dengan judul di PDF) |
| B9 | 4 sumber baru | Stiawan & Rahmanto 2025, Taufiq et al. 2025, Andani et al. 2022, Humanika et al. 2024 | **Belum ada di `referensi.md`.** Sudah kucek 6 Des 2026: keempatnya benar-benar terbit (metadata di situs jurnal dan Crossref cocok: penulis, tahun, volume, nomor, halaman). Isinya baru dicek dari abstrak (lihat A8, A10, A11). Taufiq dan Stiawan ada di Sistemasi, yang menurut halamannya SINTA 3. | Boleh dipakai, dengan catatan klaim di A8–A11 disesuaikan. Kalau kelompok setuju, kutambahkan keempatnya ke `referensi.md`. |
| B10 | Daftar Rujukan, Muttaqin [21] dan Brahmantyo [25] | — | Format masih IEEE (masuk B5). Isinya sudah sesuai `referensi.md`. | Pakai versi di daftar siap tempel. |
| B11 | Daftar Rujukan, aturan template | — | Template: pustaka "sedapat mungkin" terbitan 5 tahun terakhir, dan buku teks ≤20%. Ada 4 sumber klasik (Lewis 1982, Mentzer 2001, Hyndman & Koehler 2006, Gardner 2006), dan Lewis satu-satunya buku (±3%). Masih aman. | Tidak perlu diubah. Kalau dosen menanyakan, alasannya: keempatnya sumber acuan dasar (definisi SCM, kriteria MAPE). |

## C. Belum terisi

| No | Lokasi | Isi sekarang | Usulan isi | Siapa |
|---|---|---|---|---|
| C1 | Judul | Teks petunjuk template | "Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average untuk Usaha Penyangraian Kopi Skala Mikro" (dari DRAFT AI; tanpa nama lokasi, sesuai aturan template) | kelompok setujui |
| C2 | Penulis | "Penulis Satu*1, Penulis Satu*1, …" | "Rhenata Evrilia Putri*1, Dewi Andini Putri1, Nathania Eka Yanuamalia1, Ahimsa Jenar Bramsaifstyo Kusuma1" (dari DRAFT AI). Urutan dan tanda * {{cek}} | **[KELOMPOK]** |
| C3 | Afiliasi | "1Afiliasi Penulis Satu …" | "1Program Studi {{cek}}, Fakultas {{cek}}, Universitas Jember {{cek}}" | **[KELOMPOK]** |
| C4 | E-mail | teks petunjuk template | e-mail penulis korespondensi (yang bertanda *) | **[KELOMPOK]** |
| C5 | Abstract (EN) | teks petunjuk template | Salin dari tab DRAFT AI (230 kata, dalam batas template 150–250). | kelompok setujui |
| C6 | Abstrak (ID) | teks petunjuk template | Salin dari tab DRAFT AI (220 kata). | kelompok setujui |
| C7 | Keywords dan Kata kunci | teks petunjuk template | EN: "inventory information system; FIFO; simple moving average; MAPE; coffee supply chain". ID: "sistem informasi persediaan; FIFO; simple moving average; MAPE; rantai pasok kopi" (5 kata kunci, sesuai template) | kelompok setujui |
| C8 | Article History / Sejarah Artikel | kosong | Biarkan kosong, diisi redaksi jurnal. | redaksi |
| C9 | Header halaman | (tidak ada header di tab WORKSPACE) | "JIIP (Jurnal Ilmiah Ilmu Pendidikan) (eISSN: 2614-8854) / Volume X, Nomor X, XXX, XXX (XXX-XXX)" seperti template; volume dan nomor diisi redaksi. | kelompok (format) |
| C10 | Tabel 2, asal data | tidak dijelaskan | Kalimat di A4 dengan {{cek}}: data asli catatan pemilik atau ilustrasi. | **[KELOMPOK]** |
| C11 | Gambar Rekomendasi | dirujuk "(Gambar 8)", gambarnya tidak ada | Sisipkan `04-owner-rekomendasi.png` (folder Screenshot di Drive) dengan caption di A1. Opsional: `23-m-rekomendasi.png` sebagai tampilan ponsel. | kelompok |
| C12 | Bukti iterasi Prototype | tidak ada | Lihat A7: tanggal demo ke pemilik dan contoh masukan, atau ganti ke tahapan DRAFT AI. | **[KELOMPOK]** |
| C13 | Nama usaha disebut atau disamarkan | tidak konsisten | Lihat A5. Perlu izin pemilik usaha. | **[KELOMPOK]** |

## D. Hilang atau berubah dibanding DRAFT AI

Yang **ditambah** WORKSPACE dan bagus, tetap dipakai:
- sumber data primer dan sekunder;
- Use Case dan Activity Diagram;
- penjelasan model Prototype;
- keterangan simbol di bawah tiap rumus;
- gap penelitian yang lebih tajam (Andani, Taufiq);
- konteks roastery Yogyakarta (Humanika).

Yang hilang atau berubah:

| No | Lokasi | Di DRAFT AI | Di WORKSPACE | Usulan |
|---|---|---|---|---|
| D1 | Judul, penulis, afiliasi, abstrak, kata kunci | Terisi | Kembali ke teks petunjuk template | Kemungkinan tidak sengaja karena WORKSPACE dimulai dari template kosong. Salin dari DRAFT AI (C1–C7). |
| D2 | Metode, implementasi dan pengujian | React/TypeScript/Vite/Tailwind, PWA, IndexedDB, 43 unit test, 17 e2e × 2 = 34 tes, GitHub Actions, URL live | Tidak ada | Pulihkan sebagai subbab 2.6 (teks di A3). |
| D3 | Metode, data penelitian | 16 minggu, 27 SKU, {{cek}} asal Tabel 2 | Tidak ada | Pulihkan (teks di A4). |
| D4 | Metode, FIFO | Umur simpan (green bean 12 bulan, roast 8 minggu, bubuk 4 minggu), batch turunan tidak boleh melewati kedaluwarsa bahan asal, stok kemasan per ukuran, kartu stok, stock opname dengan alasan wajib | Hanya potong batch tertua dan lewati yang kedaluwarsa | Tambahkan setelah kalimat pertama FIFO: "Tanggal kedaluwarsa ditetapkan 12 bulan untuk green bean, 8 minggu untuk roast bean, dan 4 minggu untuk bubuk; batch hasil giling atau kemas tidak boleh melewati kedaluwarsa bahan asalnya. Stok kemasan (pouch) juga dilacak per ukuran: bertambah saat penerimaan kemasan dan berkurang satu per bungkus saat pengemasan. Setiap potongan tercatat di kartu stok, dan selisih fisik dicatat melalui stock opname per batch dengan alasan wajib." |
| D5 | Metode, SMA | "penjualan yang sudah terjadi pada minggu berjalan dikurangkan dari ramalan agar tidak dihitung dua kali" | Hilang | Tambahkan setelah keterangan Pers. (1): "Hasil ramalan menjadi masukan langsung bagi perhitungan rekomendasi; penjualan yang sudah terjadi pada minggu berjalan dikurangkan dari ramalan agar tidak dihitung dua kali." |
| D6 | Metode, MAPE | Aktual nol tidak diikutkan (Hyndman & Koehler, 2006); muncul catatan kalau MAPE ≥10% | Hilang (Hyndman masih disitasi di Pembahasan) | Tambahkan setelah kriteria Lewis: "MAPE tidak terdefinisi bila nilai aktual nol (Hyndman & Koehler, 2006), sehingga minggu dengan permintaan aktual nol ditandai dan tidak diikutkan dalam perhitungan MAPE. Bila MAPE mencapai 10% atau lebih, sistem menampilkan catatan bahwa akurasi kurang dan metode adaptif perlu dipertimbangkan." |
| D7 | Metode, rumus rekomendasi | 9 persamaan termasuk SSg, ROPg, B dengan Gs, LTp per jenis kopi, tanggal beli paling lambat | 7 persamaan, versi sederhana | Lihat A2. |
| D8 | Metode, alasan PWA | Biørn-Hansen et al., 2017; Muawwal, 2024; Nugraha et al., 2026 | Hilang dari Metode, tapi Muawwal dan Nugraha masih disitasi di Pembahasan | Lihat A3. |
| D9 | Hasil, Gambar 8 dan 9 | Gambar 8 (Rekomendasi) dan Gambar 9 (ponsel 390 px) beserta kalimat "Tampilan sistem pada ponsel ditunjukkan pada Gambar 9." | Kedua gambar hilang, tapi rujukan "(Gambar 8)" tertinggal | Lihat A1 dan C11. |
| D10 | Header jurnal | Header JIIP eISSN | Tidak ada | Lihat C9. |
| D11 | Daftar Rujukan | 30 entri APA alfabetis | 13 entri (12 IEEE bernomor + 3 APA, 1 dobel) | Lihat B1–B8 dan daftar siap tempel di bawah. |

---

## Daftar Rujukan siap tempel

Isinya: semua sumber yang disitasi di WORKSPACE, urut alfabetis tanpa nomor, dengan gaya contoh template.
- **Sumber:** 27 entri dari `referensi.md`, ditambah 4 sumber baru yang sudah kucek keberadaannya (B6–B9).
- **Kalau paragraf PWA (A3) dipakai:** tambahkan entri Biørn-Hansen.
- **Kalau Gardner atau Hyndman dihapus dari teks:** hapus juga entrinya.

Afrizal, N., Minardi, J., & Mahendra, D. (2025). Safety stock and reorder point system for RF Media stock optimization. Scientific Journal of Informatics, 12(2), 339–348. https://doi.org/10.15294/sji.v12i2.22232

Agil, M., & Triase, T. (2023). Sistem informasi persediaan bahan baku pada Barbekoe Coffee menggunakan metode buffer stock dan FEFO. Jurnal Teknologi Sistem Informasi dan Aplikasi, 6(3), 431–442. https://doi.org/10.32493/jtsi.v6i3.31506

Andani, I. S. D., Oktavianto, H., & Warisaji, T. T. (2022). Perbandingan peramalan jumlah penjualan produk kopi menggunakan metode regresi linear dan single moving average. Jurnal Aplikasi Sistem Informasi dan Elektronika (JASIE), 4(2), 70–77. https://jurnal.unmuhjember.ac.id/index.php/JASIE/article/view/13481

Anshori, M., & Widyaningrum, D. (2022). Peramalan permintaan produk cepat rusak dengan metode moving average dan single exponential smoothing. Jurnal Serambi Engineering, 7(4). https://doi.org/10.32672/jse.v7i4.4701

Aprila, M., Santosa, S., & Asben, A. (2024). Rancang bangun sistem informasi persediaan bahan baku, pascapanen kopi arabika (Coffea arabica) dan manajemen gudang pada UMKM Solok Radjo berbasis website. GreenTech, 1(1), 116–131. https://doi.org/10.25077/greentech.v1i1.11

Azis, A. M., & Irjayanti, M. (2024). Strengthening the accuracy and visibility of supply chain management data in the coffee industry. Cogent Business & Management, 11(1), 2380811. https://doi.org/10.1080/23311975.2024.2380811

Baihaqi, A., Sofiana, U., Usman, M., & Bagio, B. (2022). Risk analysis of arabica coffee supply chain in Aceh Tengah regency, Aceh Province, Indonesia. Coffee Science, 16, 1–9. https://doi.org/10.25186/.v16i.1984

Bashiri, M., Tjahjono, B., Lazell, J., Ferreira, J., & Perdana, T. (2021). The dynamics of sustainability risks in the global coffee supply chain: A case of Indonesia–UK. Sustainability, 13(2), 589. https://doi.org/10.3390/su13020589

Brahmantyo, R. A., Wibowo, J., & Nurcahyawati, V. (2023). Manajemen persediaan menggunakan metode safety stock dan reorder point. Jurnal Sains dan Informatika, 9(1), 89–99. https://doi.org/10.34128/jsi.v9i1.431

Djawa, R. F., & Palandeng, I. D. (2024). Pengendalian persediaan bahan baku biji kopi dengan metode EOQ pada Rumah Kopi Kiram Coffee di Jailolo Halmahera Barat. Jurnal EMBA: Jurnal Riset Ekonomi, Manajemen, Bisnis dan Akuntansi, 12(1), 672–685. https://doi.org/10.35794/emba.v12i01.53755

Fauzi, A. A., & Sheng, M. L. (2022). The digitalization of micro, small, and medium-sized enterprises (MSMEs): An institutional theory perspective. Journal of Small Business Management, 60(6), 1288–1313. https://doi.org/10.1080/00472778.2020.1745536

Fernandes, A. L., & Arifin, N. Y. (2020). Perancangan sistem informasi pengendalian persediaan barang menggunakan metode first in first out (FIFO) pada CV. Anugerah Sukses Sejahtera berbasis web. JR: Jurnal Responsive Teknik Informatika, 4(2), 1–11. https://doi.org/10.36352/jr.v4i02.180

Gardner, E. S., Jr. (2006). Exponential smoothing: The state of the art—Part II. International Journal of Forecasting, 22(4), 637–666. https://doi.org/10.1016/j.ijforecast.2006.03.005

Humanika, E., Laily, D. W., & Irianto, H. (2024). Analisis rantai pasok biji kopi menggunakan pendekatan model Supply Chain Operation Reference (SCOR) di The Creator Coffee Roasters. Jurnal Agrimansion, 25(3), 758–768. https://agrimansion.unram.ac.id/index.php/Agri/article/view/1762

Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. International Journal of Forecasting, 22(4), 679–688. https://doi.org/10.1016/j.ijforecast.2006.03.001

Kurniawan, D., Suharno, S., & Rachmina, D. (2023). Gayo Aceh coffee supply chain risk dynamics modeling. Jurnal Penelitian Pertanian Terapan, 23(3), 455–467. https://doi.org/10.25181/jppt.v23i3.2559

Lewis, C. D. (1982). Industrial and business forecasting methods: A practical guide to exponential smoothing and curve fitting. Butterworth Scientific.

Marlina, W. A., & Amri, A. O. (2024). Forecasting moving average dan exponential smoothing di Usaha Erina, Payakumbuh. Jurnal Riset Teknik Industri, 4(2), 115–128. https://doi.org/10.29313/jrti.v4i2.4752

Mentzer, J. T., DeWitt, W., Keebler, J. S., Min, S., Nix, N. W., Smith, C. D., & Zacharia, Z. G. (2001). Defining supply chain management. Journal of Business Logistics, 22(2), 1–25. https://doi.org/10.1002/j.2158-1592.2001.tb00001.x

Muawwal, A. (2024). The implementation of PWA (progressive web app) technology in enhancing website performance & mobile accessibility. Buletin Pos dan Telekomunikasi, 22(1). https://doi.org/10.17933/bpostel.v22i1.395

Muttaqin, W. M. I., Ramdhan, W., & Kifti, W. M. (2022). Sistem peramalan permintaan darah dengan metode simple moving average. Edumatic: Jurnal Pendidikan Informatika, 6(2), 242–251. https://doi.org/10.29408/edumatic.v6i2.6326

Ning, L., & Yao, D. (2023). The impact of digital transformation on supply chain capabilities and supply chain competitive performance. Sustainability, 15(13), 10107. https://doi.org/10.3390/su151310107

Noviana, A. S., Setiadi, A., & Budiraharjo, K. (2022). Analisis kinerja rantai pasok (supply chain) kopi robusta di Kecamatan Ulubelu, Kabupaten Tanggamus. Mimbar Agribisnis: Jurnal Pemikiran Masyarakat Ilmiah Berwawasan Agribisnis, 8(2), 1014–1025. https://doi.org/10.25157/ma.v8i2.7579

Nugraha, N., Somantri, S., & Rofiqi, A. (2026). Implementation of an offline-first progressive web app architecture for transactional system resilience. bit-Tech, 9(1), 1059–1070. https://doi.org/10.32877/bt.v9i1.4044

Samsul, S. W., L, H., & Sugiarti. (2023). Design and implementation of health supplies inventory monitoring system using first expired first out method. Indonesian Journal of Data and Science, 4(2), 113–123. https://doi.org/10.56705/ijodas.v4i2.72

Septarianes, S., Marimin, & Raharja, S. (2020). Strategi peningkatan kinerja dan keberlanjutan rantai pasok agroindustri kopi robusta di Kabupaten Tanggamus. Jurnal Teknologi Industri Pertanian, 30(2), 207–220. https://doi.org/10.24961/j.tek.ind.pert.2020.30.2.207

Stiawan, F., & Rahmanto, Y. (2025). Perancangan sistem informasi persediaan barang real-time berbasis web: Solusi efisiensi operasional di PT. Visual Media Creative. Sistemasi: Jurnal Sistem Informasi, 14(6), 2630–2643. https://doi.org/10.32520/stmsi.v14i6.5461

Suhendra, C. A., Asfi, M., Lestari, W. J., & Syafrinal, I. (2021). Sistem peramalan persediaan sparepart menggunakan metode weight moving average dan reorder point. MATRIK: Jurnal Manajemen, Teknik Informatika dan Rekayasa Komputer, 20(2), 343–354. https://doi.org/10.30812/matrik.v20i2.1052

Susilawati, D., & Farlina, Y. (2021). Sistem informasi akuntansi persediaan barang dagang dengan metode FIFO berbasis web. JUSTIKA: Jurnal Sistem Informasi Akuntansi, 1(2), 39–44. https://doi.org/10.31294/justika.v1i2.870

Taufiq, M. B., Setiawan, R. R., & Irawan, Y. (2025). Penerapan metode safety stock dan ROP pada sistem informasi inventory Coffee Shop Kava Kudus. Sistemasi: Jurnal Sistem Informasi, 14(6), 2724–2737. https://doi.org/10.32520/stmsi.v14i6.5541

Tseng, M.-L., Bui, T.-D., Lewi, S., Rizaldy, H., Lim, M. K., & Wu, K.-J. (2025). Causality sustainable supply chain management practices in the Indonesian coffee industry using qualitative information: Digitalization integration leads performance improvement. International Journal of Logistics Research and Applications, 28(2), 210–240. https://doi.org/10.1080/13675567.2022.2155936

Wati, F. R., Achmadi, S., & Sasmito, A. P. (2024). Penerapan metode single exponential smoothing dalam peramalan penjualan kopi berbasis website. JATI (Jurnal Mahasiswa Teknik Informatika), 7(5), 3053–3058. https://doi.org/10.36040/jati.v7i5.7595

Wibowo, Y., & Palupi, C. B. (2022). Analisis nilai tambah pengolahan biji kopi arabika (studi kasus: Rumah Kopi Banjarsengon, Jember). Jurnal Agroteknologi, 16(1), 37–48. https://doi.org/10.19184/j-agt.v16i01.28209

Jika paragraf PWA (A3) dipakai, tambahkan:

Biørn-Hansen, A., Majchrzak, T. A., & Grønli, T.-M. (2017). Progressive web apps: The possible web-native unifier for mobile development. In Proceedings of the 13th International Conference on Web Information Systems and Technologies (WEBIST 2017) (pp. 344–351). SCITEPRESS. https://doi.org/10.5220/0006353703440351

## Cara pemeriksaan

- **Isi WORKSPACE** diambil lewat Docs API `documents.get?includeTabsContent=true`. Yang dibaca: teks per paragraf, tabel per sel, gambar inline (9 buah: logo + 8 gambar), dan header/footer.
- **Fakta sistem** dicocokkan dengan `src/domain/forecast.ts`, `recommend.ts`, `domain.test.ts` (43 unit test), PRD v1.1, dan screenshot 4 Des 2026.
- **Angka Tabel 2 dan Tabel 3** dihitung ulang dan semuanya cocok:
  - F5–F9 = 19,50 / 20,00 / 20,50 / 20,00 / 20,50;
  - MAPE 6,0025%;
  - σ = 1,309; SS = 2,16; R = 17,66; G = 22,43; σg = 1,663; SSg = 2,74; B = 15,18.
- **Empat sumber baru** dicek di metadata halaman jurnal (`citation_*`), Crossref, dan resolver doi.org pada 6 Des 2026.
- **Klaim isi sumber** dicek terhadap abstrak resminya. Teks lengkap tidak dibaca, karena itu ada tanda {{Unverified}} di A7–A9.
