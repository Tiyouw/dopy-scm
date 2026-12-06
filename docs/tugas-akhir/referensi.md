# Daftar Referensi Terverifikasi — Tugas Akhir SCM (Dopy SCM)

Diperiksa tanggal **1 Desember 2026**. Semua 30 sumber dicek online:

- **DOI**: dicek lewat metadata Crossref (`api.crossref.org/works/<DOI>`) dan resolver `https://doi.org/<DOI>`. Ke-29 DOI semuanya resolve (HTTP 302) ke halaman artikel di penerbitnya.
- **Buku Lewis (1982)** tidak punya DOI. Datanya dicek di Open Library (work OL2290695W, ISBN 0-408-00559-9).
- **Peringkat SINTA** diambil dari pencarian jurnal di `sinta.kemdiktisaintek.go.id` pada tanggal yang sama. Itu peringkat **jurnalnya saat ini**, jadi bisa beda dengan peringkat waktu artikel terbit. "Tidak ditemukan" artinya jurnalnya tidak muncul di pencarian SINTA. Untuk jurnal luar negeri, kolom ini diisi indeksnya (Scopus/WoS/DOAJ, berdasarkan reputasi jurnal yang umum diketahui). Indeks luar negeri tidak dicek satu per satu, jadi tandai {{Unverified}} kalau mau dicantumkan di artikel.
- Ringkasan diambil dari abstrak resmi (Crossref, OpenAlex, atau halaman jurnal).

**Ringkasan kuota:** 30 sumber, 7 di antaranya dari proposal/PRD (semua dipertahankan dan terverifikasi). Ada 19 artikel jurnal Indonesia, 18 di antaranya di jurnal yang terakreditasi SINTA (S2: 5, S3: 5, S4: 5, S5: 2, S6: 1). 25 sumber terbit 2019–2026. Lima sisanya sumber klasik atau fondasi: Lewis 1982, Mentzer 2001, Hyndman & Koehler 2006, Gardner 2006, dan Biørn-Hansen 2017.

### Catatan koreksi dari proposal/PRD

1. **Wibowo & Palupi (2022)**: di judul resminya tertulis **"Rumah Kopi Banjarsengon"**, bukan "Banjarsengen" seperti di PRD dan proposal.
2. **Tseng et al.**: terbit online 9 Des 2022, masuk terbitan cetak **2025, 28(2), 210–240**. Untuk APA 7 dipakai tahun terbitan cetak (2025), sama dengan proposal.
3. **Baihaqi et al. (2022)**: DOI-nya memang `10.25186/.v16i.1984` (ada titik setelah garis miring), dan valid.
4. **Lewis (1982)**: subjudul lengkapnya *A practical guide to exponential smoothing and curve fitting*.

---

## A. Sumber dari proposal & PRD (dipertahankan)

### [1] Azis & Irjayanti (2024)
Azis, A. M., & Irjayanti, M. (2024). Strengthening the accuracy and visibility of supply chain management data in the coffee industry. *Cogent Business & Management, 11*(1), Article 2380811. https://doi.org/10.1080/23311975.2024.2380811
- **Indeks:** Scopus, DOAJ (open access)
- **Ringkasan:** Artikel kualitatif (FGD) tentang kurangnya data real-time di rantai pasok kopi Indonesia. Hasilnya model pengembangan untuk meningkatkan visibilitas dan akurasi informasi demi kinerja rantai pasok.
- **Mendukung:** Pendahuluan (masalah pencatatan dan visibilitas data), justifikasi dashboard stok real-time.

### [2] Baihaqi et al. (2022)
Baihaqi, A., Sofiana, U., Usman, M., & Bagio, B. (2022). Risk analysis of arabica coffee supply chain in Aceh Tengah regency, Aceh Province, Indonesia. *Coffee Science, 16*, 1–9. https://doi.org/10.25186/.v16i.1984
- **Indeks:** jurnal Brasil (UFLA), DOAJ/Scopus {{Unverified}}
- **Ringkasan:** Mengidentifikasi penyebab, akibat, dan tingkat risiko (produksi, kualitas, harga, SDM) di tiap pelaku rantai pasok kopi arabika Aceh Tengah.
- **Mendukung:** Pendahuluan dan tinjauan pustaka (risiko rantai pasok kopi).

### [3] Bashiri et al. (2021)
Bashiri, M., Tjahjono, B., Lazell, J., Ferreira, J., & Perdana, T. (2021). The dynamics of sustainability risks in the global coffee supply chain: A case of Indonesia–UK. *Sustainability, 13*(2), Article 589. https://doi.org/10.3390/su13020589
- **Indeks:** Scopus, WoS (SCIE/SSCI), DOAJ
- **Ringkasan:** Memetakan risiko keberlanjutan rantai pasok kopi Indonesia–Inggris dan menunjukkan risiko itu saling terkait dari hulu ke hilir.
- **Mendukung:** Pendahuluan, tinjauan pustaka (konteks rantai pasok kopi).

### [4] Lewis (1982)
Lewis, C. D. (1982). *Industrial and business forecasting methods: A practical guide to exponential smoothing and curve fitting*. Butterworth Scientific.
- **Verifikasi:** Open Library https://openlibrary.org/works/OL2290695W (ISBN 0-408-00559-9)
- **Ringkasan:** Buku acuan metode peramalan bisnis. Di sinilah kriteria interpretasi MAPE berasal: < 10% sangat akurat, 10–20% baik, 20–50% cukup, > 50% tidak akurat.
- **Mendukung:** Metode (evaluasi MAPE), Hasil (MAPE Tabel 2 = 6,0025% → sangat akurat).

### [5] Noviana et al. (2022)
Noviana, A. S., Setiadi, A., & Budiraharjo, K. (2022). Analisis kinerja rantai pasok (supply chain) kopi robusta di Kecamatan Ulubelu, Kabupaten Tanggamus. *Mimbar Agribisnis: Jurnal Pemikiran Masyarakat Ilmiah Berwawasan Agribisnis, 8*(2), 1014–1025. https://doi.org/10.25157/ma.v8i2.7579
- **SINTA:** S3
- **Ringkasan:** Menganalisis arus produk, arus informasi, arus keuangan, dan kinerja rantai pasok kopi robusta di Ulubelu.
- **Mendukung:** Pemetaan alur SCM (tiga arus: produk, informasi, keuangan).

### [6] Tseng et al. (2025)
Tseng, M.-L., Bui, T.-D., Lewi, S., Rizaldy, H., Lim, M. K., & Wu, K.-J. (2025). Causality sustainable supply chain management practices in the Indonesian coffee industry using qualitative information: Digitalization integration leads performance improvement. *International Journal of Logistics Research and Applications, 28*(2), 210–240. https://doi.org/10.1080/13675567.2022.2155936
- **Indeks:** Scopus, WoS
- **Ringkasan:** Memvalidasi atribut praktik SCM berkelanjutan di industri kopi Indonesia. Integrasi digitalisasi (Industri 4.0) jadi pendorong utama peningkatan kinerja.
- **Mendukung:** Pendahuluan, justifikasi digitalisasi rantai pasok.

### [7] Wibowo & Palupi (2022)
Wibowo, Y., & Palupi, C. B. (2022). Analisis nilai tambah pengolahan biji kopi arabika (studi kasus: Rumah Kopi Banjarsengon, Jember). *Jurnal Agroteknologi, 16*(1), 37–48. https://doi.org/10.19184/j-agt.v16i01.28209
- **SINTA:** S2
- **Ringkasan:** Menghitung nilai tambah (metode Hayami) pengolahan kopi arabika full wash, honey, dan natural di Jember, lalu menyusun rekomendasi peningkatannya (ISM–Pugh).
- **Mendukung:** Pendahuluan (nilai tambah terbesar di pengolahan; konteks lokal Jember).

## B. Konsep SCM & rantai pasok kopi / UMKM kopi

### [8] Mentzer et al. (2001)
Mentzer, J. T., DeWitt, W., Keebler, J. S., Min, S., Nix, N. W., Smith, C. D., & Zacharia, Z. G. (2001). Defining supply chain management. *Journal of Business Logistics, 22*(2), 1–25. https://doi.org/10.1002/j.2158-1592.2001.tb00001.x
- **Indeks:** Scopus, WoS
- **Ringkasan:** Artikel klasik yang menyatukan banyak definisi SCM menjadi satu definisi dan kerangka konseptual: koordinasi sistemik dan strategis fungsi bisnis lintas perusahaan dalam rantai pasok.
- **Mendukung:** Tinjauan pustaka (definisi SCM).

### [9] Septarianes et al. (2020)
Septarianes, S., Marimin, & Raharja, S. (2020). Strategi peningkatan kinerja dan keberlanjutan rantai pasok agroindustri kopi robusta di Kabupaten Tanggamus. *Jurnal Teknologi Industri Pertanian, 30*(2), 207–220. https://doi.org/10.24961/j.tek.ind.pert.2020.30.2.207
- **SINTA:** S2
- **Ringkasan:** Menganalisis mekanisme, nilai tambah, dan indeks kinerja keberlanjutan rantai pasok agroindustri kopi robusta (petani–pengepul–KUB), lalu merumuskan strategi peningkatannya.
- **Mendukung:** Tinjauan pustaka (kinerja rantai pasok agroindustri kopi).

### [10] Kurniawan et al. (2023)
Kurniawan, D., Suharno, S., & Rachmina, D. (2023). Gayo Aceh coffee supply chain risk dynamics modeling. *Jurnal Penelitian Pertanian Terapan, 23*(3), 455–467. https://doi.org/10.25181/jppt.v23i3.2559
- **SINTA:** S3
- **Ringkasan:** Model sistem dinamis risiko rantai pasok kopi Gayo saat pandemi, diukur dari tingkat persediaan dan keuntungan pelaku.
- **Mendukung:** Tinjauan pustaka (persediaan sebagai titik risiko rantai pasok kopi).

### [11] Djawa & Palandeng (2024)
Djawa, R. F., & Palandeng, I. D. (2024). Pengendalian persediaan bahan baku biji kopi dengan metode EOQ pada Rumah Kopi Kiram Coffee di Jailolo Halmahera Barat. *Jurnal EMBA: Jurnal Riset Ekonomi, Manajemen, Bisnis dan Akuntansi, 12*(1), 672–685. https://doi.org/10.35794/emba.v12i01.53755
- **SINTA:** S6
- **Ringkasan:** Studi kasus usaha kopi kecil yang masih mengendalikan persediaan biji kopi secara intuitif. Dibandingkan dengan perhitungan EOQ, safety stock, dan ROP.
- **Mendukung:** Tinjauan pustaka / penelitian terdahulu (persediaan biji kopi di UMKM).

### [12] Agil & Triase (2023)
Agil, M., & Triase, T. (2023). Sistem informasi persediaan bahan baku pada Barbekoe Coffee menggunakan metode buffer stock dan FEFO. *Jurnal Teknologi Sistem Informasi dan Aplikasi, 6*(3), 431–442. https://doi.org/10.32493/jtsi.v6i3.31506
- **SINTA:** S3
- **Ringkasan:** Membangun sistem informasi persediaan untuk UMKM coffee shop di Medan dengan buffer stock (stok pengaman) dan FEFO untuk bahan yang punya kedaluwarsa.
- **Mendukung:** Penelitian terdahulu (SI persediaan UMKM kopi, stok pengaman, rotasi batch).

### [13] Aprila et al. (2024)
Aprila, M., Santosa, S., & Asben, A. (2024). Rancang bangun sistem informasi persediaan bahan baku, pascapanen kopi arabika (*Coffea arabica*) dan manajemen gudang pada UMKM Solok Radjo berbasis website. *GreenTech, 1*(1), 116–131. https://doi.org/10.25077/greentech.v1i1.11
- **SINTA:** tidak ditemukan (jurnal baru, Universitas Andalas)
- **Ringkasan:** UMKM kopi arabika yang mengelola bahan baku dan gudang secara manual dibuatkan sistem informasi berbasis web untuk mengatasi data yang tidak akurat.
- **Mendukung:** Penelitian terdahulu (SI persediaan berbasis web untuk UMKM kopi).

## C. Manajemen persediaan, FIFO / FEFO, batch

### [14] Susilawati & Farlina (2021)
Susilawati, D., & Farlina, Y. (2021). Sistem informasi akuntansi persediaan barang dagang dengan metode FIFO berbasis web. *JUSTIKA: Jurnal Sistem Informasi Akuntansi, 1*(2), 39–44. https://doi.org/10.31294/justika.v1i2.870
- **SINTA:** S5
- **Ringkasan:** Merancang sistem persediaan berbasis web dengan metode FIFO untuk kios sembako yang sebelumnya mencatat secara manual.
- **Mendukung:** Tinjauan pustaka (FIFO dalam sistem persediaan berbasis web).

### [15] Samsul et al. (2023)
Samsul, S. W., L, H., & Sugiarti. (2023). Design and implementation of health supplies inventory monitoring system using first expired first out method. *Indonesian Journal of Data and Science, 4*(2), 113–123. https://doi.org/10.56705/ijodas.v4i2.72
- **SINTA:** S2
- **Ringkasan:** Membangun sistem pemantauan persediaan dengan FEFO (keluarkan yang paling dekat kedaluwarsa) untuk menggantikan pencatatan manual di puskesmas.
- **Mendukung:** Tinjauan pustaka (rotasi stok per batch / tanggal kedaluwarsa), pembanding FIFO.

### [16] Fernandes & Arifin (2020)
Fernandes, A. L., & Arifin, N. Y. (2020). Perancangan sistem informasi pengendalian persediaan barang menggunakan metode first in first out (FIFO) pada CV. Anugerah Sukses Sejahtera berbasis web. *JR: Jurnal Responsive Teknik Informatika, 4*(2), 1–11. https://doi.org/10.36352/jr.v4i02.180
- **SINTA:** S5
- **Ringkasan:** Merancang sistem pengendalian persediaan berbasis web dengan FIFO untuk mengatasi pencatatan barang yang tidak tertib.
- **Mendukung:** Tinjauan pustaka / metode (logika FIFO pada sistem).

## D. Peramalan permintaan: SMA, WMA, SES, MAPE

### [17] Hyndman & Koehler (2006)
Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. *International Journal of Forecasting, 22*(4), 679–688. https://doi.org/10.1016/j.ijforecast.2006.03.001
- **Indeks:** Scopus, WoS
- **Ringkasan:** Mengulas ukuran akurasi ramalan (MAD/MAE, MAPE, dll.), termasuk kelemahan MAPE kalau nilai aktualnya mendekati nol, lalu mengusulkan MASE.
- **Mendukung:** Metode (MAPE & MAD), Pembahasan (keterbatasan MAPE).

### [18] Gardner (2006)
Gardner, E. S., Jr. (2006). Exponential smoothing: The state of the art—Part II. *International Journal of Forecasting, 22*(4), 637–666. https://doi.org/10.1016/j.ijforecast.2006.03.005
- **Indeks:** Scopus, WoS
- **Ringkasan:** Tinjauan menyeluruh metode exponential smoothing (termasuk SES) dari sisi teori, pemilihan parameter, dan kinerja empiris.
- **Mendukung:** Tinjauan pustaka (SES sebagai pembanding), saran pengembangan (peramalan adaptif).

### [19] Suhendra et al. (2021)
Suhendra, C. A., Asfi, M., Lestari, W. J., & Syafrinal, I. (2021). Sistem peramalan persediaan sparepart menggunakan metode weight moving average dan reorder point. *MATRIK: Jurnal Manajemen, Teknik Informatika dan Rekayasa Komputer, 20*(2), 343–354. https://doi.org/10.30812/matrik.v20i2.1052
- **SINTA:** S2
- **Ringkasan:** Sistem yang menggabungkan peramalan WMA dengan ROP untuk menentukan kapan dan berapa sparepart dipesan ulang, berdasarkan data penjualan historis.
- **Mendukung:** Metode (WMA + ROP dalam satu sistem), penelitian terdahulu.

### [20] Muttaqin et al. (2022)
Muttaqin, W. M. I., Ramdhan, W., & Kifti, W. M. (2022). Sistem peramalan permintaan darah dengan metode simple moving average. *Edumatic: Jurnal Pendidikan Informatika, 6*(2), 242–251. https://doi.org/10.29408/edumatic.v6i2.6326
- **SINTA:** S3
- **Ringkasan:** Menerapkan SMA dalam sistem informasi untuk meramal permintaan darah per periode, dievaluasi dengan ukuran galat.
- **Mendukung:** Metode (SMA dalam sistem informasi), penelitian terdahulu.

### [21] Anshori & Widyaningrum (2022)
Anshori, M., & Widyaningrum, D. (2022). Peramalan permintaan produk cepat rusak dengan metode moving average dan single exponential smoothing. *Jurnal Serambi Engineering, 7*(4). https://doi.org/10.32672/jse.v7i4.4701
- **SINTA:** S4
- **Ringkasan:** Membandingkan MA dan SES untuk produk mudah rusak (cabai rawit) dengan pola permintaan stasioner di sebuah usaha sayur.
- **Mendukung:** Metode (MA vs SES untuk permintaan stabil; relevan untuk kopi sangrai yang umur simpannya pendek).

### [22] Marlina & Amri (2024)
Marlina, W. A., & Amri, A. O. (2024). Forecasting moving average dan exponential smoothing di Usaha Erina, Payakumbuh. *Jurnal Riset Teknik Industri, 4*(2), 115–128. https://doi.org/10.29313/jrti.v4i2.4752
- **SINTA:** S4
- **Ringkasan:** UMKM pangan (gelamai) yang tidak tahu pola permintaannya membandingkan MA dan ES untuk merencanakan bahan baku.
- **Mendukung:** Pendahuluan/penelitian terdahulu (peramalan di UMKM untuk perencanaan bahan baku).

### [23] Wati et al. (2024)
Wati, F. R., Achmadi, S., & Sasmito, A. P. (2024). Penerapan metode single exponential smoothing dalam peramalan penjualan kopi berbasis website. *JATI (Jurnal Mahasiswa Teknik Informatika), 7*(5), 3053–3058. https://doi.org/10.36040/jati.v7i5.7595
- **SINTA:** S4
- **Ringkasan:** Sistem peramalan penjualan kopi berbasis web dengan SES untuk kedai kopi yang penjualannya naik-turun.
- **Mendukung:** Penelitian terdahulu (peramalan penjualan kopi berbasis web).

## E. Safety stock & reorder point

### [24] Afrizal et al. (2025)
Afrizal, N., Minardi, J., & Mahendra, D. (2025). Safety stock and reorder point system for RF Media stock optimization. *Scientific Journal of Informatics, 12*(2), 339–348. https://doi.org/10.15294/sji.v12i2.22232
- **SINTA:** S2
- **Ringkasan:** Sistem persediaan berbasis web dengan safety stock dan ROP untuk UKM percetakan, supaya operasional efisien dan risiko kehabisan stok akibat pencatatan manual berkurang.
- **Mendukung:** Metode (rumus SS dan ROP di sistem web UKM), Pembahasan.

### [25] Brahmantyo et al. (2023)
Brahmantyo, R. A., Wibowo, J., & Nurcahyawati, V. (2023). Manajemen persediaan menggunakan metode safety stock dan reorder point. *Jurnal Sains dan Informatika, 9*(1), 89–99. https://doi.org/10.34128/jsi.v9i1.431
- **SINTA:** S4
- **Ringkasan:** Menerapkan safety stock dan ROP untuk menjaga akurasi catatan persediaan dan mencegah keterlambatan pemenuhan barang.
- **Mendukung:** Metode (SS & ROP), Tinjauan pustaka.

## F. Sistem informasi & digitalisasi rantai pasok UMKM

### [26] Fauzi & Sheng (2022)
Fauzi, A. A., & Sheng, M. L. (2022). The digitalization of micro, small, and medium-sized enterprises (MSMEs): An institutional theory perspective. *Journal of Small Business Management, 60*(6), 1288–1313. https://doi.org/10.1080/00472778.2020.1745536
- **Indeks:** Scopus, WoS (terbit online 2020)
- **Ringkasan:** Meneliti pendorong adopsi layanan digital oleh UMKM kuliner di Jawa Timur. Tekanan koersif, mimetik, dan normatif terbukti membentuk niat UMKM untuk digitalisasi.
- **Mendukung:** Pendahuluan/tinjauan pustaka (digitalisasi UMKM Indonesia, khususnya Jawa Timur).

### [27] Ning & Yao (2023)
Ning, L., & Yao, D. (2023). The impact of digital transformation on supply chain capabilities and supply chain competitive performance. *Sustainability, 15*(13), Article 10107. https://doi.org/10.3390/su151310107
- **Indeks:** Scopus, WoS, DOAJ
- **Ringkasan:** Transformasi digital meningkatkan kapabilitas rantai pasok, yang kemudian meningkatkan kinerja kompetitif rantai pasok.
- **Mendukung:** Tinjauan pustaka (digitalisasi → kinerja rantai pasok), Pembahasan dampak.

## G. PWA / sistem persediaan berbasis web

### [28] Biørn-Hansen et al. (2017)
Biørn-Hansen, A., Majchrzak, T. A., & Grønli, T.-M. (2017). Progressive web apps: The possible web-native unifier for mobile development. In *Proceedings of the 13th International Conference on Web Information Systems and Technologies (WEBIST 2017)* (pp. 344–351). SCITEPRESS. https://doi.org/10.5220/0006353703440351
- **Indeks:** prosiding SCITEPRESS (Scopus) {{Unverified}}
- **Ringkasan:** Memperkenalkan konsep PWA (service worker, bisa dipasang, bekerja offline) dan menguji kinerjanya dibandingkan aplikasi native/hybrid. PWA berpotensi menyatukan pengembangan web dan mobile.
- **Mendukung:** Metode/arsitektur sistem (alasan memilih PWA: bisa dipasang di HP tanpa toko aplikasi).

### [29] Muawwal (2024)
Muawwal, A. (2024). The implementation of PWA (progressive web app) technology in enhancing website performance & mobile accessibility. *Buletin Pos dan Telekomunikasi, 22*(1). https://doi.org/10.17933/bpostel.v22i1.395
- **SINTA:** S3
- **Ringkasan:** Penerapan PWA meningkatkan kinerja situs dan akses mobile, termasuk akses offline dan biaya pengembangan yang lebih murah daripada membuat aplikasi native per platform.
- **Mendukung:** Metode/implementasi (PWA, akses lewat smartphone).

### [30] Nugraha et al. (2026)
Nugraha, N., Somantri, S., & Rofiqi, A. (2026). Implementation of an offline-first progressive web app architecture for transactional system resilience. *bit-Tech, 9*(1), 1059–1070. https://doi.org/10.32877/bt.v9i1.4044
- **SINTA:** S4
- **Ringkasan:** Arsitektur PWA offline-first untuk dashboard POS supaya transaksi tetap tercatat walaupun koneksi tidak stabil.
- **Mendukung:** Implementasi (POS/penjualan berbasis PWA, penyimpanan lokal IndexedDB).

## H. Tambahan dari tab WORKSPACE kelompok (diverifikasi 6 Des 2026)

Empat sumber ini ditambahkan kelompok di tab WORKSPACE. Keberadaannya dicek lewat metadata `citation_*` di halaman jurnal dan Crossref. Isinya baru dicek dari **abstrak resmi**, bukan teks lengkap. Nomor [31]–[34] di sini hanya nomor katalog, bukan nomor sitasi di jurnal (versi perbaikan memakai urutan kemunculan).

### [31] Stiawan & Rahmanto (2025)
Stiawan, F., & Rahmanto, Y. (2025). Perancangan sistem informasi persediaan barang real-time berbasis web: Solusi efisiensi operasional di PT. Visual Media Creative. *Sistemasi: Jurnal Sistem Informasi, 14*(6), 2630–2643. https://doi.org/10.32520/stmsi.v14i6.5461
- **SINTA:** S3 (menurut halaman jurnal). DOI resolve (HTTP 302).
- **Catatan:** judul di metadata situs berbahasa Inggris ("Web-based Real-Time Inventory Information System Design: An Operational Efficiency Solution at PT. Visual Media Creative"); judul Indonesia belum dicocokkan dengan PDF {{Unverified}}.
- **Ringkasan:** Sistem persediaan real-time berbasis web (CodeIgniter, MySQL) dikembangkan dengan metode prototyping yang iteratif dan partisipatif; diuji black-box dan usability.
- **Mendukung:** Metode (model Prototype).

### [32] Taufiq et al. (2025)
Taufiq, M. B., Setiawan, R. R., & Irawan, Y. (2025). Penerapan metode safety stock dan ROP pada sistem informasi inventory Coffee Shop Kava Kudus. *Sistemasi: Jurnal Sistem Informasi, 14*(6), 2724–2737. https://doi.org/10.32520/stmsi.v14i6.5541
- **SINTA:** S3. Crossref cocok (judul Inggris "Implementation of Safety Stock and ROP Methods in the Inventory Information System of Kava Kudus Coffee Shop").
- **Ringkasan:** Sistem inventory web dengan safety stock dan ROP untuk bahan cepat rusak; dirancang dengan use case dan activity diagram (Waterfall); fitur notifikasi stok minimum, pelacakan kedaluwarsa, retur barang rusak. Abstrak tidak menyebut peramalan.
- **Mendukung:** Pendahuluan (penelitian terdahulu), Metode (UML, ROP).

### [33] Andani et al. (2022)
Andani, I. S. D., Oktavianto, H., & Warisaji, T. T. (2022). Perbandingan peramalan jumlah penjualan produk kopi menggunakan metode regresi linear dan single moving average. *Jurnal Aplikasi Sistem Informasi dan Elektronika (JASIE), 4*(2), 70–77. https://jurnal.unmuhjember.ac.id/index.php/JASIE/article/view/13481
- **Catatan:** DOI 10.32528/jasie.v4i2.13481 tercantum di halaman jurnal tapi **tidak resolve** di doi.org (404, 6 Des 2026), jadi dipakai URL artikel.
- **Ringkasan:** PT Rifki Kopi Sejahtera (Jember); SMA lebih akurat daripada regresi linier (MAPE 21,037% vs 36,989%), tujuan memprediksi kebutuhan bahan mentah.
- **Mendukung:** Pendahuluan (penelitian terdahulu peramalan kopi).

### [34] Humanika et al. (2024)
Humanika, E., Laily, D. W., & Irianto, H. (2024). Analisis rantai pasok biji kopi menggunakan pendekatan model Supply Chain Operation Reference (SCOR) di The Creator Coffee Roasters. *Jurnal Agrimansion, 25*(3), 758–768. https://agrimansion.unram.ac.id/index.php/Agri/article/view/1762
- **Catatan:** DOI 10.29303/agrimansion.v25i3.1762 tidak resolve di doi.org (404, 6 Des 2026), jadi dipakai URL artikel.
- **Ringkasan:** Roastery spesialti di Yogyakarta; masalah pengiriman lambat, biaya logistik tinggi, pasokan tidak cocok dengan permintaan; dianalisis dengan SCOR 12.0 dan tiga aliran (produk, uang, informasi).
- **Mendukung:** Pendahuluan (masalah rantai pasok roastery).

---

## Cadangan (sudah terverifikasi, belum dimasukkan ke 30 utama)

Semuanya punya DOI yang resolve. Bisa dipakai kalau dosen minta tambahan:

- Arief, R. M., & Arifin, S. (2026). A cognitive warehouse inventory system: Progressive web app with economic order quantity optimization, predictive analytics, and multi-tenant architecture. *Media Jurnal Informatika, 18*(1), 164–173. https://doi.org/10.35194/mji.v18i1.6499 (SINTA S4; PWA persediaan untuk UKM)
- Rabbani, W. A., Munawwaroh, T., Rahayu, D. S., Nisa, W. W., Parhusip, D. K. P., & Husyairi, K. A. (2024). Analisis efektivitas penggunaan metode EOQ untuk pengendalian persediaan kopi di PT Bogor Kopi Indonesia. *LOGISTIK, 17*(2), 255–265. https://doi.org/10.21009/logistik.v17i02.49835 (SINTA: tidak ditemukan)
- Ivanov, D., Dolgui, A., & Sokolov, B. (2019). The impact of digital technology and Industry 4.0 on the ripple effect and supply chain risk analytics. *International Journal of Production Research, 57*(3), 829–846. https://doi.org/10.1080/00207543.2018.1488086 (Scopus/WoS)

## Peta sumber per bagian artikel

| Bagian artikel | Sumber |
|---|---|
| Pendahuluan | [1], [2], [3], [6], [7], [22], [26] |
| Tinjauan pustaka: SCM & rantai pasok kopi | [3], [5], [8], [9], [10] |
| Tinjauan pustaka: persediaan, FIFO/FEFO | [11], [12], [14], [15], [16] |
| Tinjauan pustaka: peramalan | [17], [18], [19], [20], [21], [23] |
| Tinjauan pustaka: SS & ROP | [11], [19], [24], [25] |
| Tinjauan pustaka: SI/digitalisasi UMKM | [1], [6], [13], [26], [27] |
| Metode (SMA-4, MAPE, Lewis, SS/ROP) | [4], [17], [19], [20], [24], [25] |
| Perancangan & implementasi (web/PWA) | [12], [13], [28], [29], [30] |
| Pembahasan & kesimpulan | [4], [17], [18], [24], [27] |

File BibTeX: `referensi.bib` (kunci sitasi sama dengan nama penulis + tahun, misalnya `azis2024`).
