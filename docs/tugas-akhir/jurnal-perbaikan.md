<!--
VERSI PERBAIKAN (6 Des 2026) dari tab WORKSPACE, dengan keputusan owner atas review-workspace.md diterapkan:
sitasi bernomor sesuai urutan kemunculan (template JIIP aslinya Harvard; owner memilih angka), mitra disebut
"Dopy Coffee Roastery", tanpa subbab PWA/unit test/e2e, Prototype tanpa klaim uji coba dengan pemilik,
rumus rekomendasi sesuai src/domain/recommend.ts. {{...}} = di-highlight kuning, wajib dicek kelompok.
Bangun: python build_jurnal.py TEMPLATE.docx --shots --src jurnal-perbaikan.md --out jurnal-perbaikan.docx
-->

TITLE: Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average untuk Usaha Penyangraian Kopi Skala Mikro

AUTHORS: Rhenata Evrilia Putri*1, Dewi Andini Putri1, Nathania Eka Yanuamalia1, Ahimsa Jenar Bramsaifstyo Kusuma1

AFF: 1{{cek: Program Studi, Fakultas, Universitas}}

EMAIL: E-mail: {{cek: e-mail penulis korespondensi (bertanda *)}}

ABSTRACT_EN: Micro-scale coffee roasters must balance green beans bought in bulk against roasted products with a short shelf life, yet many still record stock manually. This study designs and builds a web-based inventory information system for Dopy Coffee Roastery, a micro-scale roastery in Jember, Indonesia, whose stock records were scattered across WhatsApp, notebooks and spreadsheets, so that first-in first-out (FIFO) rotation was inconsistent and roasting and purchasing were not based on demand data. Primary data were collected through interviews with the owner and secondary data through a literature study; the system was modelled with use case and activity diagrams and developed with the prototype model. The system records receiving, sorting, roasting, grinding and packing per batch, deducts every sale from the oldest batch automatically, forecasts weekly demand with a four-week simple moving average (SMA-4), measures accuracy with the mean absolute percentage error (MAPE), and converts the forecast into a roasting and green-bean purchasing recommendation using safety stock and reorder point. On the reference product, roasted Arabica in 200 g packs, SMA-4 produced forecasts of 19.50, 20.00, 20.50 and 20.00 kg for weeks 5 to 8 and 20.50 kg for week 9, with a MAPE of 6.0025%, which is highly accurate by Lewis's criteria. The system gives the owner one place to see stock per batch and a calculated basis for how many kilograms to roast and buy each week.

KEYWORDS_EN: inventory information system; FIFO; simple moving average; MAPE; coffee supply chain

ABSTRAK_ID: Usaha penyangraian kopi skala mikro harus menyeimbangkan green bean yang dibeli borongan dengan produk sangrai yang umur simpannya pendek, tetapi banyak yang masih mencatat persediaan secara manual. Penelitian ini merancang dan membangun sistem informasi persediaan berbasis web untuk Dopy Coffee Roastery, usaha penyangraian kopi skala mikro di Kabupaten Jember, yang pencatatan stoknya tersebar di WhatsApp, buku, dan spreadsheet, sehingga rotasi first in first out (FIFO) tidak konsisten dan keputusan sangrai serta pembelian tidak didasarkan pada data permintaan. Data primer diperoleh melalui wawancara dengan pemilik dan data sekunder melalui studi kepustakaan; sistem dimodelkan dengan use case diagram dan activity diagram serta dikembangkan dengan model Prototype. Sistem mencatat penerimaan, sortasi, sangrai, giling, dan kemas per batch, memotong setiap penjualan dari batch tertua secara otomatis, meramalkan permintaan mingguan dengan simple moving average empat minggu (SMA-4), mengukur akurasinya dengan mean absolute percentage error (MAPE), dan mengubah hasil ramalan menjadi rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point. Pada produk acuan, roast bean arabika kemasan 200 g, SMA-4 menghasilkan ramalan 19,50; 20,00; 20,50; dan 20,00 kg untuk minggu ke-5 sampai ke-8 serta 20,50 kg untuk minggu ke-9, dengan MAPE 6,0025% yang tergolong sangat akurat menurut kriteria Lewis. Sistem memberi pemilik satu tempat untuk melihat stok per batch dan dasar perhitungan berapa kilogram yang perlu disangrai dan dibeli setiap minggu.

KATAKUNCI_ID: sistem informasi persediaan; FIFO; simple moving average; MAPE; rantai pasok kopi

---BODY---

# PENDAHULUAN

Manajemen rantai pasok (supply chain management, SCM) adalah koordinasi sistemik dan strategis atas fungsi-fungsi bisnis di dalam satu perusahaan dan lintas perusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai [1]. Kopi memiliki rantai pasok yang panjang dengan risiko berbeda di setiap simpulnya. Pelaku rantai pasok kopi arabika menghadapi risiko produksi, kualitas, harga, dan sumber daya manusia [2], sedangkan risiko keberlanjutan rantai pasok kopi Indonesia saling terkait dari hulu ke hilir [3]. Pada kopi Gayo, gangguan permintaan dan penawaran terlihat langsung pada tingkat persediaan dan keuntungan pelaku [4], dan kinerja rantai pasok agroindustri kopi robusta ditentukan oleh nilai tambah serta koordinasi antarpelaku [5]. Roastery spesialti di Yogyakarta pun menghadapi waktu pengiriman yang lambat, biaya logistik yang tinggi, serta ketidakcocokan antara pasokan dan permintaan [6].

Nilai tambah terbesar dalam rantai pasok kopi berada pada tahap pengolahan. Pada pengolahan kopi arabika di Kabupaten Jember, nilai tambahnya mencapai Rp10.158 per kilogram atau 54,40% [7]. Tahap penyangraian karena itu paling menuntut ketelitian, sebab usaha harus menyeimbangkan green bean yang dibeli borongan dengan roast bean dan kopi bubuk yang umur simpannya pendek. Persoalan tersebut bertemu dengan keterbatasan pencatatan usaha mikro, padahal kurangnya data real-time membuat akurasi dan visibilitas informasi menjadi penentu kinerja rantai pasok kopi Indonesia [8]. Integrasi digitalisasi terbukti mendorong peningkatan kinerja praktik rantai pasok kopi berkelanjutan [9]. Secara lebih umum, transformasi digital meningkatkan kapabilitas rantai pasok yang kemudian meningkatkan kinerja kompetitifnya [10], dan adopsi digital oleh UMKM dibentuk oleh tekanan lingkungan kelembagaan di sekitarnya [11].

Objek kajian adalah Dopy Coffee Roastery, usaha penyangraian kopi skala mikro di Kabupaten Jember yang menjual green bean, roast bean, dan kopi bubuk langsung ke kafe langganan dan konsumen akhir. Tiga jenis kopi (arabika, robusta, liberika), tiga bentuk produk, dan tiga ukuran kemasan (200 g, 500 g, 1 kg) menghasilkan 27 unit persediaan (SKU). Empat permasalahan saling berkaitan: (1) kelebihan persediaan green bean akibat pembelian borongan tanpa perhitungan permintaan; (2) kekurangan persediaan saat permintaan naik karena kapasitas sangrai terbatas; (3) pencatatan manual tanpa prosedur baku sehingga muncul selisih stok dan FIFO tidak konsisten; serta (4) informasi tersebar di WhatsApp, buku, dan spreadsheet sehingga tidak ada satu tempat yang menjawab berapa kilogram yang harus disangrai dan dibeli. Pemetaan tiga arus rantai pasok (produk, keuangan, informasi), yang lazim dipakai untuk menilai kinerja rantai pasok kopi [12], ditunjukkan pada Gambar 1.

!fig gambar/alur-rantai-pasok.png | Alur rantai pasok Dopy Coffee Roastery dari hulu ke hilir beserta tiga arusnya

Penelitian terdahulu telah membangun sistem informasi persediaan untuk usaha kopi. Sistem persediaan bahan baku pada coffee shop dengan buffer stock dan FEFO dikembangkan oleh Agil dan Triase [13], sistem persediaan bahan baku dan gudang kopi arabika berbasis web oleh Aprila dkk. [14], dan sistem inventory coffee shop dengan safety stock dan reorder point oleh Taufiq dkk. [15]. Pengendalian persediaan biji kopi dengan EOQ, safety stock, dan reorder point dikaji oleh Djawa dan Palandeng [16]. Pada sisi peramalan, Andani dkk. [17] mendapati simple moving average (SMA) lebih akurat daripada regresi linier pada penjualan produk kopi sebuah industri kopi di Jember (MAPE 21,04% berbanding 36,99%), dan Wati dkk. [18] membangun peramalan penjualan kopi berbasis web dengan single exponential smoothing. Namun, kajian-kajian tersebut umumnya memisahkan pencatatan persediaan dari peramalan, atau berhenti pada angka ramalan tanpa mengubahnya menjadi keputusan produksi. Taufiq dkk. [15] menerapkan safety stock dan reorder point serta pelacakan kedaluwarsa, tetapi tidak disertai peramalan permintaan, sedangkan Andani dkk. [17] berhenti pada perbandingan akurasi ramalan tanpa safety stock atau titik pemesanan ulang.

Penelitian ini bertujuan merancang dan membangun sistem informasi persediaan berbasis web untuk Dopy Coffee Roastery yang menyatukan pencatatan per batch dengan FIFO, peramalan permintaan mingguan dengan simple moving average empat minggu (SMA-4) yang akurasinya diukur dengan MAPE, dan rekomendasi kilogram sangrai serta pembelian green bean berdasarkan safety stock dan reorder point, dengan skala yang proporsional bagi usaha mikro.

# METODE PENELITIAN

Penelitian ini merupakan studi kasus dengan pendekatan rancang bangun sistem pada Dopy Coffee Roastery, melalui tahapan pengumpulan data, perancangan sistem, pengembangan sistem dengan model Prototype, dan penyusunan metode analisis sistem, seperti diuraikan pada subbab berikut. Data penelitian terdiri atas data primer dan data sekunder.

## Sumber Data Primer

Sumber data primer adalah data yang diperoleh langsung dari pihak pertama. Dalam penelitian ini, pihak pertama adalah pemilik Dopy Coffee Roastery yang mengelola pengadaan, produksi, dan penjualan. Teknik pengumpulan data primer yang digunakan adalah wawancara dengan pemilik Dopy Coffee Roastery. Dari wawancara diperoleh informasi yang menjadi dasar penyusunan kebutuhan pengguna dan parameter sistem, seperti jenis kopi, bentuk produk, ukuran kemasan, dan segmen pelanggan. Deret permintaan mingguan SKU acuan (roast bean arabika kemasan 200 g) pada Tabel 2 berasal dari {{cek: Tabel 2 data asli pemilik atau ilustrasi}}.

## Sumber Data Sekunder

Sumber data sekunder adalah data yang diperoleh secara tidak langsung untuk mendukung dan melengkapi data primer. Metode pengumpulan data sekunder yang digunakan adalah studi kepustakaan, dengan mengkaji artikel jurnal yang berkaitan dengan rantai pasok kopi, sistem informasi persediaan, metode FIFO, peramalan moving average, evaluasi MAPE, serta safety stock dan reorder point.

## Perancangan Sistem

Perancangan sistem menggunakan Unified Modeling Language (UML), yaitu bahasa pemodelan visual untuk memodelkan, mendokumentasikan, dan mengomunikasikan struktur serta perilaku sistem. Use case diagram dan activity diagram juga dipakai pada perancangan sistem persediaan sebelumnya [15].

**Use case diagram.** Use case diagram menggambarkan hubungan antara aktor dan fungsi sistem. Sistem memiliki tiga aktor dengan hak akses berbeda, yaitu Owner, Staf Produksi/Gudang, dan Kasir (Gambar 2).

!fig gambar/use-case-diagram.png | Use case diagram sistem informasi persediaan

**Activity diagram.** Activity diagram menggambarkan alur aktivitas dari pencatatan penerimaan green bean hingga peramalan dan rekomendasi dari hasil penjualan mingguan (Gambar 3).

!fig gambar/activity-diagram.png | Activity diagram alur persediaan, penjualan, dan rekomendasi

## Pengembangan Sistem

Metode pengembangan sistem yang digunakan adalah model Prototype, yaitu membangun versi awal sistem dengan cepat lalu memperbaikinya secara bertahap; model ini juga dipakai pada pengembangan sistem informasi persediaan berbasis web sebelumnya [19]. Model Prototype dipilih karena kebutuhan usaha mikro belum terdokumentasi secara tertulis. Pada penelitian ini, prototipe disusun dari kebutuhan hasil wawancara dan diperbaiki secara bertahap oleh tim pengembang sampai kebutuhan dan kriteria penerimaan yang dirumuskan terpenuhi. Uji coba prototipe bersama pemilik belum dilakukan dan menjadi tahap lanjutan.

## Metode Analisis Sistem

**First In First Out (FIFO).** Setiap penerimaan dan hasil produksi dicatat sebagai batch dengan nomor, tanggal, dan tanggal kedaluwarsa (green bean 12 bulan, roast bean 8 minggu, bubuk 4 minggu; batch hasil giling atau kemas tidak boleh melewati kedaluwarsa bahan asalnya). Ketika bahan atau produk dipakai untuk sangrai, giling, kemas, atau dijual, sistem mengurutkan batch dari tanggal tertua dan memotong batch tertua lebih dulu sampai jumlah yang diminta terpenuhi. Prinsip ini sama dengan sistem persediaan FIFO berbasis web pada penelitian sebelumnya [20], [21]. Batch yang sudah lewat kedaluwarsa dilewati, tidak dihitung sebagai stok, dan ditandai perlu dibuang. Pendekatan FEFO yang mengeluarkan batch paling dekat kedaluwarsa [22] setara dengan FIFO pada produk yang umur simpannya dihitung dari tanggal produksi. Stok kemasan (pouch) juga dilacak per ukuran: bertambah saat penerimaan kemasan dan berkurang satu per bungkus saat pengemasan. Setiap potongan tercatat di kartu stok, dan selisih fisik dicatat melalui stock opname per batch dengan alasan wajib.

**Peramalan Simple Moving Average.** Ramalan permintaan minggu berikutnya adalah rata-rata permintaan aktual empat minggu terakhir, sebagaimana ditunjukkan pada Persamaan (1). SMA dipilih karena permintaan relatif stabil, memanfaatkan data historis, dan dapat dihitung ulang oleh pemilik tanpa keahlian statistik. Metode ini telah dipakai pada sistem peramalan permintaan [23] dan sesuai untuk permintaan yang polanya stasioner [24], [25].

!eq F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4 | (1)

Keterangan: F(t+1) adalah ramalan permintaan minggu berikutnya (kg) dan D(t) permintaan aktual pada minggu ke-t (kg). Hasil ramalan menjadi masukan langsung bagi perhitungan rekomendasi; penjualan yang sudah terjadi pada minggu berjalan dikurangkan dari ramalan agar tidak dihitung dua kali.

**Evaluasi Akurasi dengan MAPE.** Akurasi ramalan diukur dengan MAPE, yaitu rata-rata persentase selisih absolut antara permintaan aktual dan ramalan, sebagaimana ditunjukkan pada Persamaan (2).

!eq MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100% | (2)

Keterangan: A(t) adalah permintaan aktual pada periode ke-t, F(t) hasil ramalan pada periode ke-t, dan n jumlah periode yang dievaluasi. Interpretasi MAPE mengikuti kriteria Lewis [26]: kurang dari 10% sangat akurat, 10–20% baik, 20–50% cukup, dan lebih dari 50% tidak akurat. MAPE tidak terdefinisi bila nilai aktual nol [27], sehingga minggu dengan permintaan aktual nol ditandai dan tidak diikutkan dalam perhitungan MAPE. Bila MAPE mencapai 10% atau lebih, sistem menampilkan catatan bahwa akurasi kurang dan metode adaptif perlu dipertimbangkan.

**Safety Stock.** Safety stock adalah persediaan cadangan untuk mengantisipasi permintaan yang lebih tinggi dari ramalan atau keterlambatan pasokan [28], [29]. Nilainya dihitung dengan Persamaan (3).

!eq SS = Z × σ × √LT | (3)

Keterangan: SS adalah safety stock (kg), Z nilai distribusi normal standar sesuai tingkat layanan (1,65 untuk 95%), σ simpangan baku sampel permintaan mingguan (kg), dan LT lead time (minggu).

**Reorder Point (ROP).** Reorder point adalah tingkat persediaan saat pemesanan ulang atau penyangraian harus dilakukan agar stok tidak habis selama lead time [15]. Nilainya dihitung dengan Persamaan (4).

!eq ROP = d̄ × LT + SS | (4)

Keterangan: ROP adalah reorder point (kg) dan d̄ rata-rata permintaan mingguan (kg); LT dan SS seperti pada Persamaan (3).

**Rekomendasi Sangrai dan Pembelian Green Bean.** Hasil ramalan diteruskan menjadi keputusan produksi dan pengadaan, serupa dengan penggabungan peramalan dan reorder point pada persediaan suku cadang [30]. Jumlah roast bean yang perlu disangrai, green bean mentah yang dibutuhkan, safety stock dan reorder point green bean, serta green bean yang perlu dibeli dihitung dengan Persamaan (5) sampai (9).

!eq R = maks(0, D + SS − S) | (5)

!eq G = R ÷ y ÷ (1 − s) | (6)

!eq SSg = Z × σg × √(LTp ÷ 7) | (7)

!eq ROPg = ḡ × LTp ÷ 7 + SSg | (8)

!eq B = maks(0, G + Gs + SSg − Sg) | (9)

Keterangan: D adalah sisa kebutuhan roast bean minggu berjalan, yaitu ramalan roast ditambah ramalan bubuk yang disetarakan ke roast (susut giling 1%), dikurangi yang sudah terjual (kg); S stok roast bean setara yang belum kedaluwarsa (kg); R roast bean yang perlu disangrai (kg); y rendemen sangrai (82%); s bagian cacat sortasi (4%); G green bean mentah untuk sangrai (kg); σg simpangan baku kebutuhan green bean mentah mingguan (kg); LTp lead time pemasok dalam hari (menu Pemasok: arabika 5, robusta 3, liberika 7 hari); ḡ rata-rata kebutuhan green bean mentah mingguan (kg); Gs kebutuhan green bean untuk SKU green bean yang dijual mentah (kg); Sg stok green bean setara mentah (kg); dan B green bean yang perlu dibeli (kg). Dengan demikian safety stock dan reorder point dihitung terpisah untuk roast bean (lead time sangrai 1 minggu) dan green bean (lead time pemasok). Sistem juga menghitung tanggal beli paling lambat, yaitu saat sisa green bean setelah dipakai diperkirakan turun ke ROPg.

# HASIL DAN PEMBAHASAN

## Hasil Penelitian

**Fitur dan pembagian peran.** Sistem dipakai oleh tiga peran yang dipilih pada halaman masuk, dengan menu yang dibatasi sesuai tugas seperti pada Tabel 1.

!tab Pembagian menu sistem per peran pengguna
| Peran | Menu utama | Keterangan |
|---|---|---|
| Owner | Semua menu | Dashboard, peramalan, rekomendasi, pemasok, laporan (stok, penjualan, rekomendasi), pengaturan |
| Staf produksi/gudang | Penerimaan, Produksi, Stok & Batch, Rekomendasi, Pemasok | Terima green bean dan kemasan, sortasi, sangrai, giling, kemas, stock opname |
| Kasir | Penjualan, Stok & Batch | POS dengan potong stok FIFO otomatis |

Dashboard (Gambar 4) menampilkan stok per bentuk produk, rekomendasi sangrai per jenis kopi, daftar SKU di bawah reorder point, batch yang mendekati kedaluwarsa, dan grafik penjualan mingguan per segmen pelanggan. Informasi yang sebelumnya tersebar kini berada di satu layar, dan menu Laporan menyediakan tiga laporan (stok, penjualan, dan rekomendasi) yang dapat diekspor CSV atau dicetak sebagai PDF.

!fig screenshots/02-owner-dashboard.png | Dashboard pemilik: posisi stok, rekomendasi sangrai, peringatan ROP dan kedaluwarsa

Menu Produksi memandu empat tahap berurutan. Pada contoh Gambar 5, 20 kg green bean arabika disangrai dan menghasilkan 16,40 kg roast bean (rendemen 82%); green bean dipotong dari batch tertua dan hasilnya menjadi batch roast baru.

!fig screenshots/11-produksi-sangrai.png | Tahap sangrai: konversi rendemen dan batch bahan yang dipotong secara FIFO

Pada menu Penjualan (Gambar 6), kasir menjual 4 bungkus bubuk liberika 200 g. Sistem memotong 1 bungkus dari batch tertua sampai habis dan 3 bungkus dari batch berikutnya, lalu menampilkan kedua batch tersebut pada detail transaksi. Menu Stok & Batch (Gambar 7) menampilkan urutan FIFO dengan kolom awal, terpakai, sisa, mutasi terakhir, dan tanggal kedaluwarsa, serta riwayat mutasi per batch beserta nomor faktur.

!fig screenshots/18-kasir-penjualan-fifo.png | Transaksi penjualan dengan detail batch yang dipotong secara FIFO

!fig screenshots/19-kasir-stok-batch.png | Stok & Batch: kolom terpakai, sisa, dan riwayat mutasi per batch

**Peramalan SMA-4.** Hasil peramalan pada SKU acuan ditunjukkan pada Tabel 2 dan Gambar 8. Ramalan pertama F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg, dan ramalan minggu ke-9 yang belum memiliki data aktual adalah F(9) = (22 + 20 + 19 + 21) / 4 = 20,50 kg.

!tab Penerapan SMA-4 pada roast bean arabika kemasan 200 g (kg)
| Minggu | Aktual | Ramalan SMA-4 | Selisih absolut | Error (%) |
|---|---|---|---|---|
| 1–4 | 20; 18; 21; 19 | – | – | – |
| 5 | 22 | 19,50 | 2,50 | 11,36 |
| 6 | 20 | 20,00 | 0,00 | 0,00 |
| 7 | 19 | 20,50 | 1,50 | 7,89 |
| 8 | 21 | 20,00 | 1,00 | 4,76 |
| 9 | ? | 20,50 | – | – |

Dari Tabel 2, MAPE = (1/4) × (11,36 + 0,00 + 7,89 + 4,76) = 6,0025% (rata-rata galat persentase yang dibulatkan dua desimal, sama dengan perhitungan sistem). Artinya, rata-rata ramalan meleset sekitar 6% dari permintaan aktual. Nilai MAPE di bawah 10% termasuk kategori sangat akurat menurut kriteria Lewis [26]. Menu Peramalan pada sistem menampilkan ramalan F5–F9 dan MAPE yang sama dengan perhitungan manual tersebut (Gambar 8).

!fig screenshots/03-owner-peramalan-sma4.png | Menu Peramalan: tabel SMA-4, MAPE 6,0025%, dan grafik aktual terhadap ramalan

**Contoh rekomendasi.** Dengan memakai deret Tabel 2 saja, pada awal minggu (belum ada penjualan), stok contoh roast bean 5 kg dan green bean 10 kg, serta lead time pemasok 7 hari, perhitungan rekomendasi ditunjukkan pada Tabel 3.

!tab Contoh perhitungan rekomendasi sangrai dan pembelian dari data Tabel 2
| Langkah | Perhitungan | Hasil |
|---|---|---|
| Ramalan minggu ke-9 | F(9) | 20,50 kg |
| Simpangan baku 8 minggu | σ(20, 18, 21, 19, 22, 20, 19, 21) | 1,309 kg |
| Safety stock | 1,65 × 1,309 × √1 | 2,16 kg |
| Reorder point | 20,00 × 1 + 2,16 | 22,16 kg |
| Roast bean disangrai | 20,50 + 2,16 − 5 | 17,66 kg |
| Green bean untuk sangrai | 17,66 ÷ 0,82 ÷ 0,96 | 22,43 kg |
| Simpangan baku green mentah | 1,309 ÷ 0,82 ÷ 0,96 | 1,663 kg |
| Safety stock green | 1,65 × 1,663 × √(7 ÷ 7) | 2,74 kg |
| Green bean dibeli | 22,43 + 2,74 − 10 | 15,18 kg |

Di sistem, perhitungan yang sama dijalankan per jenis kopi dari seluruh SKU roast dan bubuk jenis tersebut dengan stok aktual, dan keempat belas langkah perhitungannya ditampilkan berurutan, masing-masing dengan satu kalimat penjelasan, rumus, dan angka, ditutup bagian Penjelasan istilah (Gambar 9). Pada data contoh sistem saat pengambilan gambar (4 Desember 2026), sisa kebutuhan arabika minggu itu 25,43 kg, safety stock roast 4,16 kg, dan stok roast setara 17,04 kg, sehingga perlu disangrai 12,55 kg (setara 15,94 kg green mentah). Stok green bean 165,63 kg masih mencukupi termasuk safety stock green 4,47 kg, sehingga pembelian bernilai 0 kg dan sistem menyarankan pesan berikutnya paling lambat 11 Desember 2026.

!fig screenshots/04-owner-rekomendasi.png | Menu Rekomendasi: empat belas langkah perhitungan sampai kilogram sangrai, kilogram pembelian, dan tanggal beli paling lambat

## Pembahasan

Hasil pertama adalah tersedianya satu sumber data persediaan. Masalah yang dialami Dopy Coffee Roastery, yaitu stok yang tidak akurat karena pencatatan manual, sejalan dengan temuan pada usaha kopi lain [14], [16] dan UKM percetakan [29]. Dengan memotong stok saat transaksi terjadi, sistem menjawab kebutuhan visibilitas dan akurasi data yang disebut sebagai penentu kinerja rantai pasok kopi Indonesia [8]. Arus informasi dari hilir (penjualan) kini mengalir balik ke keputusan di hulu (pengadaan), sehingga putusnya umpan balik pada Gambar 1 tertutup.

Hasil kedua adalah FIFO yang konsisten dan dapat dibuktikan. Berbeda dengan sistem FIFO yang mencatat persediaan pada tingkat barang [20], [21], sistem ini menerapkan FIFO pada setiap tahap yang memakai bahan dan menampilkan batch yang dipotong pada struk serta riwayat per batch. Bagi produk kopi sangrai yang umur simpannya pendek, hal ini menekan risiko produk menua di gudang, sejalan dengan tujuan FEFO pada persediaan yang memiliki kedaluwarsa [13], [22]. Batch yang sudah lewat kedaluwarsa dilewati FIFO dan ditandai perlu dibuang, sehingga tidak ikut terjual atau terhitung sebagai stok.

Hasil ketiga menyangkut peramalan. MAPE 6,0025% menunjukkan SMA-4 cukup untuk pola permintaan yang relatif stabil, sejalan dengan pemakaian moving average pada permintaan stasioner [24] dan peramalan di UMKM [25]. Kesederhanaan SMA-4 juga penting bagi pemilik usaha mikro karena hasilnya dapat diperiksa ulang dengan hitungan tangan. Meskipun demikian, evaluasi hanya mencakup empat minggu, dan MAPE memiliki keterbatasan bila permintaan mendekati nol [27], misalnya pada SKU yang jarang laku. Bila pola permintaan berubah dan MAPE bulanan melebihi 10%, metode adaptif seperti exponential smoothing [31] dapat dipertimbangkan.

Hasil keempat adalah keterkaitan langsung antara ramalan dan keputusan. Penelitian peramalan penjualan kopi umumnya berhenti pada angka ramalan [18], sedangkan sistem ini meneruskannya menjadi kilogram sangrai dan pembelian dengan memperhitungkan safety stock, reorder point, rendemen sangrai, dan susut sortasi, dengan safety stock dan reorder point terpisah untuk roast bean (lead time sangrai) dan green bean (lead time pemasok) serta tanggal beli paling lambat, mirip dengan penggabungan peramalan dan reorder point pada persediaan suku cadang [30]. Karena berbasis web dan dapat dibuka dari ponsel, sistem terjangkau bagi usaha mikro, sejalan dengan temuan bahwa digitalisasi menjadi pengungkit kinerja rantai pasok [9], [10]. Keterbatasan penelitian ini adalah versi demo yang belum memakai basis data bersama antarpengguna, prototipe yang belum diujicobakan bersama pemilik, dan evaluasi akurasi yang baru mencakup empat minggu pada satu SKU acuan, sehingga uji pada data operasional selama beberapa bulan masih diperlukan.

# KESIMPULAN DAN SARAN

## Simpulan

Sistem informasi persediaan berbasis web yang dibangun untuk Dopy Coffee Roastery menyatukan pencatatan per batch, FIFO otomatis pada setiap tahap produksi dan penjualan, peramalan permintaan SMA-4, serta rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point. Pada SKU acuan, SMA-4 menghasilkan ramalan 20,50 kg untuk minggu berikutnya dengan MAPE 6,0025% yang tergolong sangat akurat menurut kriteria Lewis [26]. Sistem menutup putusnya arus informasi antara penjualan dan pengadaan pada usaha penyangraian kopi skala mikro.

## Saran

Pengembangan berikutnya meliputi: (1) notifikasi otomatis ke ponsel pemilik saat stok melewati safety stock dan reorder point, melengkapi peringatan yang kini tampil di dashboard; (2) peramalan adaptif dengan weighted moving average atau exponential smoothing bila MAPE bulanan melebihi 10%; (3) portal pemesanan mandiri bagi kafe langganan untuk cek stok dan pre-order; (4) modul evaluasi kinerja pemasok yang mencatat biji cacat, harga, dan ketepatan waktu; serta (5) basis data awan dengan autentikasi pengguna, uji coba prototipe bersama pemilik, dan uji akurasi pada data operasional nyata.

# DAFTAR RUJUKAN

- [1] Mentzer, J. T., DeWitt, W., Keebler, J. S., Min, S., Nix, N. W., Smith, C. D., & Zacharia, Z. G. (2001). Defining supply chain management. Journal of Business Logistics, 22(2), 1–25. https://doi.org/10.1002/j.2158-1592.2001.tb00001.x
- [2] Baihaqi, A., Sofiana, U., Usman, M., & Bagio, B. (2022). Risk analysis of arabica coffee supply chain in Aceh Tengah regency, Aceh Province, Indonesia. Coffee Science, 16, 1–9. https://doi.org/10.25186/.v16i.1984
- [3] Bashiri, M., Tjahjono, B., Lazell, J., Ferreira, J., & Perdana, T. (2021). The dynamics of sustainability risks in the global coffee supply chain: A case of Indonesia–UK. Sustainability, 13(2), 589. https://doi.org/10.3390/su13020589
- [4] Kurniawan, D., Suharno, S., & Rachmina, D. (2023). Gayo Aceh coffee supply chain risk dynamics modeling. Jurnal Penelitian Pertanian Terapan, 23(3), 455–467. https://doi.org/10.25181/jppt.v23i3.2559
- [5] Septarianes, S., Marimin, & Raharja, S. (2020). Strategi peningkatan kinerja dan keberlanjutan rantai pasok agroindustri kopi robusta di Kabupaten Tanggamus. Jurnal Teknologi Industri Pertanian, 30(2), 207–220. https://doi.org/10.24961/j.tek.ind.pert.2020.30.2.207
- [6] Humanika, E., Laily, D. W., & Irianto, H. (2024). Analisis rantai pasok biji kopi menggunakan pendekatan model Supply Chain Operation Reference (SCOR) di The Creator Coffee Roasters. Jurnal Agrimansion, 25(3), 758–768. https://agrimansion.unram.ac.id/index.php/Agri/article/view/1762
- [7] Wibowo, Y., & Palupi, C. B. (2022). Analisis nilai tambah pengolahan biji kopi arabika (studi kasus: Rumah Kopi Banjarsengon, Jember). Jurnal Agroteknologi, 16(1), 37–48. https://doi.org/10.19184/j-agt.v16i01.28209
- [8] Azis, A. M., & Irjayanti, M. (2024). Strengthening the accuracy and visibility of supply chain management data in the coffee industry. Cogent Business & Management, 11(1), 2380811. https://doi.org/10.1080/23311975.2024.2380811
- [9] Tseng, M.-L., Bui, T.-D., Lewi, S., Rizaldy, H., Lim, M. K., & Wu, K.-J. (2025). Causality sustainable supply chain management practices in the Indonesian coffee industry using qualitative information: Digitalization integration leads performance improvement. International Journal of Logistics Research and Applications, 28(2), 210–240. https://doi.org/10.1080/13675567.2022.2155936
- [10] Ning, L., & Yao, D. (2023). The impact of digital transformation on supply chain capabilities and supply chain competitive performance. Sustainability, 15(13), 10107. https://doi.org/10.3390/su151310107
- [11] Fauzi, A. A., & Sheng, M. L. (2022). The digitalization of micro, small, and medium-sized enterprises (MSMEs): An institutional theory perspective. Journal of Small Business Management, 60(6), 1288–1313. https://doi.org/10.1080/00472778.2020.1745536
- [12] Noviana, A. S., Setiadi, A., & Budiraharjo, K. (2022). Analisis kinerja rantai pasok (supply chain) kopi robusta di Kecamatan Ulubelu, Kabupaten Tanggamus. Mimbar Agribisnis: Jurnal Pemikiran Masyarakat Ilmiah Berwawasan Agribisnis, 8(2), 1014–1025. https://doi.org/10.25157/ma.v8i2.7579
- [13] Agil, M., & Triase, T. (2023). Sistem informasi persediaan bahan baku pada Barbekoe Coffee menggunakan metode buffer stock dan FEFO. Jurnal Teknologi Sistem Informasi dan Aplikasi, 6(3), 431–442. https://doi.org/10.32493/jtsi.v6i3.31506
- [14] Aprila, M., Santosa, S., & Asben, A. (2024). Rancang bangun sistem informasi persediaan bahan baku, pascapanen kopi arabika (Coffea arabica) dan manajemen gudang pada UMKM Solok Radjo berbasis website. GreenTech, 1(1), 116–131. https://doi.org/10.25077/greentech.v1i1.11
- [15] Taufiq, M. B., Setiawan, R. R., & Irawan, Y. (2025). Penerapan metode safety stock dan ROP pada sistem informasi inventory Coffee Shop Kava Kudus. Sistemasi: Jurnal Sistem Informasi, 14(6), 2724–2737. https://doi.org/10.32520/stmsi.v14i6.5541
- [16] Djawa, R. F., & Palandeng, I. D. (2024). Pengendalian persediaan bahan baku biji kopi dengan metode EOQ pada Rumah Kopi Kiram Coffee di Jailolo Halmahera Barat. Jurnal EMBA: Jurnal Riset Ekonomi, Manajemen, Bisnis dan Akuntansi, 12(1), 672–685. https://doi.org/10.35794/emba.v12i01.53755
- [17] Andani, I. S. D., Oktavianto, H., & Warisaji, T. T. (2022). Perbandingan peramalan jumlah penjualan produk kopi menggunakan metode regresi linear dan single moving average. Jurnal Aplikasi Sistem Informasi dan Elektronika (JASIE), 4(2), 70–77. https://jurnal.unmuhjember.ac.id/index.php/JASIE/article/view/13481
- [18] Wati, F. R., Achmadi, S., & Sasmito, A. P. (2024). Penerapan metode single exponential smoothing dalam peramalan penjualan kopi berbasis website. JATI (Jurnal Mahasiswa Teknik Informatika), 7(5), 3053–3058. https://doi.org/10.36040/jati.v7i5.7595
- [19] Stiawan, F., & Rahmanto, Y. (2025). Perancangan sistem informasi persediaan barang real-time berbasis web: Solusi efisiensi operasional di PT. Visual Media Creative. Sistemasi: Jurnal Sistem Informasi, 14(6), 2630–2643. https://doi.org/10.32520/stmsi.v14i6.5461
- [20] Fernandes, A. L., & Arifin, N. Y. (2020). Perancangan sistem informasi pengendalian persediaan barang menggunakan metode first in first out (FIFO) pada CV. Anugerah Sukses Sejahtera berbasis web. JR: Jurnal Responsive Teknik Informatika, 4(2), 1–11. https://doi.org/10.36352/jr.v4i02.180
- [21] Susilawati, D., & Farlina, Y. (2021). Sistem informasi akuntansi persediaan barang dagang dengan metode FIFO berbasis web. JUSTIKA: Jurnal Sistem Informasi Akuntansi, 1(2), 39–44. https://doi.org/10.31294/justika.v1i2.870
- [22] Samsul, S. W., L, H., & Sugiarti. (2023). Design and implementation of health supplies inventory monitoring system using first expired first out method. Indonesian Journal of Data and Science, 4(2), 113–123. https://doi.org/10.56705/ijodas.v4i2.72
- [23] Muttaqin, W. M. I., Ramdhan, W., & Kifti, W. M. (2022). Sistem peramalan permintaan darah dengan metode simple moving average. Edumatic: Jurnal Pendidikan Informatika, 6(2), 242–251. https://doi.org/10.29408/edumatic.v6i2.6326
- [24] Anshori, M., & Widyaningrum, D. (2022). Peramalan permintaan produk cepat rusak dengan metode moving average dan single exponential smoothing. Jurnal Serambi Engineering, 7(4). https://doi.org/10.32672/jse.v7i4.4701
- [25] Marlina, W. A., & Amri, A. O. (2024). Forecasting moving average dan exponential smoothing di Usaha Erina, Payakumbuh. Jurnal Riset Teknik Industri, 4(2), 115–128. https://doi.org/10.29313/jrti.v4i2.4752
- [26] Lewis, C. D. (1982). Industrial and business forecasting methods: A practical guide to exponential smoothing and curve fitting. Butterworth Scientific.
- [27] Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. International Journal of Forecasting, 22(4), 679–688. https://doi.org/10.1016/j.ijforecast.2006.03.001
- [28] Brahmantyo, R. A., Wibowo, J., & Nurcahyawati, V. (2023). Manajemen persediaan menggunakan metode safety stock dan reorder point. Jurnal Sains dan Informatika, 9(1), 89–99. https://doi.org/10.34128/jsi.v9i1.431
- [29] Afrizal, N., Minardi, J., & Mahendra, D. (2025). Safety stock and reorder point system for RF Media stock optimization. Scientific Journal of Informatics, 12(2), 339–348. https://doi.org/10.15294/sji.v12i2.22232
- [30] Suhendra, C. A., Asfi, M., Lestari, W. J., & Syafrinal, I. (2021). Sistem peramalan persediaan sparepart menggunakan metode weight moving average dan reorder point. MATRIK: Jurnal Manajemen, Teknik Informatika dan Rekayasa Komputer, 20(2), 343–354. https://doi.org/10.30812/matrik.v20i2.1052
- [31] Gardner, E. S., Jr. (2006). Exponential smoothing: The state of the art—Part II. International Journal of Forecasting, 22(4), 637–666. https://doi.org/10.1016/j.ijforecast.2006.03.005
