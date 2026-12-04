<!--
DRAF ARTIKEL — template JIIP (Jurnal Ilmiah Ilmu Pendidikan, STKIP Yapis Dompu) dari dosen.
File ini sumber untuk jurnal-draft.docx (dibuat oleh build_jurnal.py). Tanda {{cek}} = wajib dicek kelompok.
Tangkapan layar diambil dari https://scm.tiyoouw.app (master 5bab23a, 4 Des 2026); bangun dengan: python build_jurnal.py TEMPLATE.docx --shots
Konvensi: "# " judul bab, "## " subbab, "!fig file | keterangan", "!tab keterangan" + tabel pipa, "!eq rumus | (n)".
Semua sitasi hanya dari docs/tugas-akhir/referensi.md (terverifikasi).
-->

## Yang masih harus dicek kelompok ({{cek}})

1. Afiliasi: program studi, fakultas, universitas (baris AFF).
2. E-mail penulis korespondensi, dan siapa yang diberi tanda * (sementara penulis pertama).
3. Deret Tabel 2: data asli catatan pemilik atau ilustrasi (paragraf data di Metode).

TITLE: Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average untuk Usaha Penyangraian Kopi Skala Mikro

AUTHORS: Rhenata Evrilia Putri*1, Dewi Andini Putri1, Nathania Eka Yanuamalia1, Ahimsa Jenar Bramsaifstyo Kusuma1

AFF: 1Program Studi {{cek}}, Fakultas {{cek}}, Universitas Jember {{cek}}

EMAIL: E-mail: {{cek: e-mail penulis korespondensi, dan siapa yang diberi tanda * (sementara penulis pertama)}}

ABSTRACT_EN: Micro-scale coffee roasters must balance green beans bought in bulk against roasted products with a short shelf life, yet many still record stock manually. This study designs and builds a web-based inventory and supply chain information system for a micro coffee roastery in East Java, Indonesia, whose stock records were scattered across WhatsApp, notebooks and spreadsheets, so that first-in first-out (FIFO) rotation was inconsistent and roasting and purchasing were not based on demand data. The system was developed in stages: requirement analysis from the supply chain study, design of the data model and formulas, implementation as a progressive web app (PWA), unit and end-to-end testing, and deployment. It records receiving, sorting, roasting, grinding and packing per batch, deducts every sale from the oldest batch automatically, forecasts weekly demand with a four-week simple moving average (SMA-4), measures accuracy with the mean absolute percentage error (MAPE), and converts the forecast into a roasting and green-bean purchasing recommendation using safety stock and reorder point. On the reference product, roasted Arabica in 200 g packs, SMA-4 produced forecasts of 19.50, 20.00, 20.50 and 20.00 kg for weeks 5 to 8 and 20.50 kg for week 9, with a MAPE of 6.0025%, which is highly accurate by Lewis's criteria. The system gives the owner one place to see stock per batch and a calculated basis for how many kilograms to roast and buy each week.

KEYWORDS_EN: inventory information system; FIFO; simple moving average; MAPE; coffee supply chain

ABSTRAK_ID: Usaha penyangraian kopi skala mikro harus menyeimbangkan green bean yang dibeli borongan dengan produk sangrai yang umur simpannya pendek, tetapi banyak yang masih mencatat persediaan secara manual. Penelitian ini merancang dan membangun sistem informasi persediaan dan rantai pasok berbasis web untuk sebuah usaha penyangraian kopi skala mikro di Jawa Timur yang pencatatan stoknya tersebar di WhatsApp, buku, dan spreadsheet, sehingga rotasi first in first out (FIFO) tidak konsisten dan keputusan sangrai serta pembelian tidak didasarkan pada data permintaan. Sistem dikembangkan melalui tahapan analisis kebutuhan dari kajian rantai pasok, perancangan model data dan rumus, implementasi sebagai progressive web app (PWA), pengujian unit dan end-to-end, serta penerapan. Sistem mencatat penerimaan, sortasi, sangrai, giling, dan kemas per batch, memotong setiap penjualan dari batch tertua secara otomatis, meramalkan permintaan mingguan dengan simple moving average empat minggu (SMA-4), mengukur akurasinya dengan mean absolute percentage error (MAPE), dan mengubah hasil ramalan menjadi rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point. Pada produk acuan, roast bean arabika kemasan 200 g, SMA-4 menghasilkan ramalan 19,50; 20,00; 20,50; dan 20,00 kg untuk minggu ke-5 sampai ke-8 serta 20,50 kg untuk minggu ke-9, dengan MAPE 6,0025% yang tergolong sangat akurat menurut kriteria Lewis. Sistem memberi pemilik satu tempat untuk melihat stok per batch dan dasar perhitungan berapa kilogram yang perlu disangrai dan dibeli setiap minggu.

KATAKUNCI_ID: sistem informasi persediaan; FIFO; simple moving average; MAPE; rantai pasok kopi

---BODY---

# PENDAHULUAN

Manajemen rantai pasok (*supply chain management*, SCM) adalah koordinasi sistemik dan strategis atas fungsi-fungsi bisnis di dalam satu perusahaan dan lintas perusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai (Mentzer et al., 2001). Kopi memiliki rantai pasok yang panjang dengan risiko berbeda di setiap simpulnya. Pelaku rantai pasok kopi arabika menghadapi risiko produksi, kualitas, harga, dan sumber daya manusia (Baihaqi et al., 2022), sedangkan risiko keberlanjutan rantai pasok kopi Indonesia saling terkait dari hulu ke hilir (Bashiri et al., 2021). Pada kopi Gayo, gangguan permintaan dan penawaran terlihat langsung pada tingkat persediaan dan keuntungan pelaku (Kurniawan et al., 2023), dan kinerja rantai pasok agroindustri kopi robusta sangat ditentukan oleh nilai tambah serta koordinasi antarpelaku (Septarianes et al., 2020).

Nilai tambah terbesar dalam rantai pasok kopi berada pada tahap pengolahan; pada pengolahan kopi arabika di Kabupaten Jember nilai tambahnya mencapai Rp10.158 per kilogram atau 54,40% (Wibowo & Palupi, 2022). Tahap penyangraian karena itu paling menuntut ketelitian, sebab usaha harus menyeimbangkan green bean yang dibeli borongan dengan roast bean dan kopi bubuk yang umur simpannya pendek. Persoalan tersebut bertemu dengan keterbatasan pencatatan usaha mikro, padahal akurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024) dan integrasi digitalisasi terbukti mendorong peningkatan kinerja praktik rantai pasok kopi berkelanjutan (Tseng et al., 2025). Secara lebih umum, transformasi digital meningkatkan kapabilitas rantai pasok yang kemudian meningkatkan kinerja kompetitifnya (Ning & Yao, 2023), dan adopsi digital oleh UMKM di Jawa Timur dibentuk oleh tekanan lingkungan kelembagaan di sekitarnya (Fauzi & Sheng, 2022).

Objek kajian adalah sebuah usaha penyangraian kopi skala mikro di Kabupaten Jember yang menjual green bean, roast bean, dan kopi bubuk langsung ke kafe langganan dan konsumen akhir. Tiga jenis kopi (arabika, robusta, liberika), tiga bentuk produk, dan tiga ukuran kemasan (200 g, 500 g, 1 kg) menghasilkan 27 unit persediaan (SKU). Empat permasalahan saling berkaitan: (1) kelebihan persediaan green bean akibat pembelian borongan tanpa perhitungan permintaan; (2) kekurangan persediaan saat permintaan naik karena kapasitas sangrai terbatas; (3) pencatatan manual tanpa prosedur baku sehingga muncul selisih stok dan FIFO tidak konsisten; serta (4) informasi tersebar di WhatsApp, buku, dan spreadsheet sehingga tidak ada satu tempat yang menjawab berapa kilogram yang harus disangrai dan dibeli. Pemetaan tiga arus rantai pasok (produk, keuangan, informasi), yang lazim dipakai untuk menilai kinerja rantai pasok kopi (Noviana et al., 2022), ditunjukkan pada Gambar 1.

!fig gambar/alur-rantai-pasok.png | Alur rantai pasok usaha penyangraian kopi dari hulu ke hilir beserta tiga arusnya

Penelitian terdahulu telah membangun sistem informasi persediaan untuk usaha kopi. Sistem persediaan bahan baku pada coffee shop dengan buffer stock dan FEFO dikembangkan oleh Agil & Triase (2023), sistem persediaan bahan baku dan gudang kopi arabika berbasis web oleh Aprila et al. (2024), dan pengendalian persediaan biji kopi dengan EOQ, safety stock, dan reorder point dikaji oleh Djawa & Palandeng (2024). Peramalan penjualan kopi berbasis web dengan single exponential smoothing dibangun oleh Wati et al. (2024). Namun, kajian-kajian tersebut umumnya memisahkan pencatatan persediaan dari peramalan, atau berhenti pada angka ramalan tanpa mengubahnya menjadi keputusan produksi. Penelitian ini bertujuan merancang dan membangun sistem informasi persediaan berbasis web yang menyatukan pencatatan per batch dengan FIFO, peramalan permintaan mingguan dengan simple moving average empat minggu (SMA-4) yang akurasinya diukur dengan MAPE, dan rekomendasi kilogram sangrai serta pembelian green bean berdasarkan safety stock dan reorder point, dengan skala yang proporsional bagi usaha mikro.

# METODE PENELITIAN

Penelitian ini merupakan studi kasus dengan pendekatan rancang bangun sistem. Tahapannya ditunjukkan pada Gambar 2 dan diuraikan sebagai berikut.

## Tahapan Pengembangan Sistem

Pertama, analisis kebutuhan dilakukan dari kajian rantai pasok (pemetaan tiga arus dan identifikasi akar masalah) dan dituangkan dalam dokumen kebutuhan produk berisi peran pengguna, user story, dan kriteria penerimaan. Kedua, perancangan model data (batch, penerimaan, produksi, penjualan, mutasi stok, dan penyesuaian) serta rumus peramalan dan rekomendasi. Ketiga, implementasi sebagai aplikasi web satu halaman dengan React, TypeScript, Vite, dan Tailwind CSS, yang dapat dipasang sebagai progressive web app (PWA). PWA dipilih karena dapat dipasang di ponsel tanpa toko aplikasi dan tetap terbuka saat luring (Biørn-Hansen et al., 2017; Muawwal, 2024), dan arsitektur luring-dulu terbukti menjaga pencatatan transaksi pada koneksi yang tidak stabil (Nugraha et al., 2026). Data versi demo disimpan di IndexedDB peramban melalui lapisan penyimpanan terpisah agar dapat diganti dengan basis data awan. Keempat, pengujian dengan 43 unit test (Vitest) untuk SMA-4 dan MAPE, FIFO dan kedaluwarsa, konversi rendemen, rekomendasi, dan validasi, serta 17 skenario end-to-end (Playwright) yang masing-masing dijalankan pada lebar layar 1440 px dan 390 px (34 tes), otomatis melalui GitHub Actions. Kelima, penerapan di layanan hosting statis dengan alamat https://scm.tiyoouw.app.

!fig gambar/alur-sistem.png | Alur proses dalam sistem, dari penerimaan green bean sampai rekomendasi sangrai dan pembelian

Data yang digunakan adalah data contoh penjualan mingguan selama 16 minggu untuk 27 SKU; delapan minggu terakhir SKU acuan (roast bean arabika kemasan 200 g) disamakan dengan contoh perhitungan pada kajian awal {{cek: sebutkan apakah deret Tabel 2 berasal dari catatan pemilik atau ilustrasi}}.

## FIFO dan Pencatatan per Batch

Setiap penerimaan dan hasil produksi dicatat sebagai batch dengan nomor, tanggal, dan tanggal kedaluwarsa (green bean 12 bulan, roast bean 8 minggu, bubuk 4 minggu; batch hasil giling atau kemas tidak boleh melewati kedaluwarsa bahan asalnya). Setiap kali bahan atau produk dipakai (sangrai, giling, kemas, jual), sistem mengurutkan batch dari tanggal tertua dan memotong batch tertua yang belum kedaluwarsa lebih dulu sampai jumlah yang diminta terpenuhi; batch yang sudah lewat kedaluwarsa dilewati, tidak dihitung sebagai stok, dan ditandai perlu dibuang. Stok kemasan (pouch) juga dilacak per ukuran: bertambah saat penerimaan kemasan dan berkurang satu per bungkus saat pengemasan. Prinsip ini sama dengan sistem persediaan FIFO berbasis web pada penelitian sebelumnya (Fernandes & Arifin, 2020; Susilawati & Farlina, 2021), sedangkan pendekatan FEFO yang mengeluarkan batch paling dekat kedaluwarsa (Samsul et al., 2023) setara dengan FIFO pada produk yang umur simpannya dihitung dari tanggal produksi. Setiap potongan tercatat di kartu stok, dan selisih fisik dicatat melalui stock opname per batch dengan alasan wajib.

## Peramalan Simple Moving Average

Ramalan permintaan minggu berikutnya adalah rata-rata permintaan aktual empat minggu terakhir, seperti pada persamaan (1). SMA dipilih karena permintaan relatif stabil, memanfaatkan data historis, dan dapat dihitung pemilik tanpa perangkat khusus; metode ini juga telah dipakai dalam sistem informasi peramalan permintaan (Muttaqin et al., 2022) dan terbukti sesuai untuk permintaan yang polanya stasioner (Anshori & Widyaningrum, 2022; Marlina & Amri, 2024).

!eq F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4 | (1)

dengan F(t+1) ramalan minggu berikutnya dan D(t) permintaan aktual minggu t (kg). Hasil ramalan ini menjadi masukan langsung bagi perhitungan rekomendasi; penjualan yang sudah terjadi pada minggu berjalan dikurangkan dari ramalan agar tidak dihitung dua kali.

## Evaluasi Akurasi

Akurasi ramalan diukur dengan mean absolute percentage error (MAPE) pada persamaan (2), yaitu rata-rata persentase selisih antara permintaan aktual dan ramalan.

!eq MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100% | (2)

dengan A(t) permintaan aktual, F(t) ramalan, dan n jumlah periode yang dievaluasi. Interpretasi MAPE mengikuti Lewis (1982): kurang dari 10% sangat akurat, 10–20% baik, 20–50% cukup, dan lebih dari 50% tidak akurat. Perlu dicatat bahwa MAPE tidak terdefinisi bila nilai aktual nol (Hyndman & Koehler, 2006), sehingga minggu dengan permintaan aktual nol ditandai dan tidak diikutkan dalam perhitungan MAPE. Bila MAPE mencapai 10% atau lebih, sistem menampilkan catatan bahwa akurasi kurang dan metode adaptif perlu dipertimbangkan.

## Safety Stock, Reorder Point, dan Rekomendasi

Ramalan diubah menjadi keputusan melalui safety stock (SS) dan reorder point (ROP) seperti pada sistem persediaan UKM sebelumnya (Afrizal et al., 2025; Brahmantyo et al., 2023), serupa dengan penggabungan peramalan dan reorder point pada persediaan suku cadang (Suhendra et al., 2021):

!eq SS = z × σ × √LT | (3)

!eq ROP = d̄ × LT + SS | (4)

!eq R = maks(0, D + SS − S) | (5)

!eq G = R ÷ y ÷ (1 − s) | (6)

!eq SSg = z × σg × √(LTp ÷ 7) | (7)

!eq ROPg = ḡ × LTp ÷ 7 + SSg | (8)

!eq B = maks(0, G + Gs + SSg − Sg) | (9)

dengan z = 1,65 (tingkat layanan sekitar 95%), σ simpangan baku sampel permintaan roast mingguan, LT lead time sangrai (1 minggu), d̄ rata-rata permintaan mingguan, D sisa kebutuhan roast bean minggu ini (ramalan roast ditambah ramalan bubuk yang disetarakan ke roast dengan susut giling 1%, dikurangi yang sudah terjual), S stok roast setara yang belum kedaluwarsa, R roast bean yang perlu disangrai, y rendemen sangrai (82%), s bagian cacat sortasi (4%), G green bean mentah untuk sangrai, σg simpangan baku permintaan green bean mentah mingguan, LTp lead time pemasok dalam hari (dari menu Pemasok: arabika 5, robusta 3, liberika 7 hari), ḡ rata-rata kebutuhan green mingguan, Gs kebutuhan green untuk SKU green bean yang dijual mentah, Sg stok green bean setara mentah, dan B green bean yang perlu dibeli. Dengan demikian safety stock dan reorder point dihitung terpisah untuk roast bean (lead time sangrai) dan green bean (lead time pemasok). Sistem juga menghitung tanggal beli paling lambat, yaitu saat sisa green setelah dipakai diperkirakan turun ke ROPg.

# HASIL DAN PEMBAHASAN

## Hasil Penelitian

**Fitur dan pembagian peran.** Sistem dipakai oleh tiga peran yang masuk dengan satu ketukan, dengan menu yang dibatasi sesuai tugas seperti pada Tabel 1.

!tab Pembagian menu sistem per peran pengguna
| Peran | Menu utama | Keterangan |
|---|---|---|
| Owner | Semua menu | Dashboard, peramalan, rekomendasi, pemasok, laporan (stok, penjualan, rekomendasi), pengaturan |
| Staf produksi/gudang | Penerimaan, Produksi, Stok & Batch, Rekomendasi, Pemasok | Terima green bean dan kemasan, sortasi, sangrai, giling, kemas, stock opname |
| Kasir | Penjualan, Stok & Batch | POS dengan potong stok FIFO otomatis |

Dashboard (Gambar 3) menampilkan stok per bentuk produk, rekomendasi sangrai per jenis kopi, daftar SKU di bawah reorder point, batch yang mendekati kedaluwarsa, dan grafik penjualan mingguan per segmen pelanggan. Informasi yang sebelumnya tersebar kini berada di satu layar, dan menu Laporan menyediakan tiga laporan (stok, penjualan, dan rekomendasi) yang dapat diekspor CSV atau dicetak sebagai PDF.

!fig screenshots/02-owner-dashboard.png | Dashboard pemilik: posisi stok, rekomendasi sangrai, peringatan ROP dan kedaluwarsa

Menu Produksi memandu empat tahap berurutan. Pada contoh Gambar 4, 20 kg green bean arabika disangrai dan menghasilkan 16,40 kg roast bean (rendemen 82%); green bean dipotong dari batch tertua dan hasilnya menjadi batch roast baru.

!fig screenshots/11-produksi-sangrai.png | Tahap sangrai: konversi rendemen dan batch bahan yang dipotong secara FIFO

Pada menu Penjualan (Gambar 5), kasir menjual 4 bungkus bubuk liberika 200 g. Sistem memotong 1 bungkus dari batch tertua sampai habis dan 3 bungkus dari batch berikutnya, lalu menampilkan kedua batch tersebut pada detail transaksi. Menu Stok & Batch (Gambar 6) menampilkan urutan FIFO dengan kolom awal, terpakai, sisa, mutasi terakhir, dan tanggal kedaluwarsa, serta riwayat mutasi per batch beserta nomor faktur.

!fig screenshots/18-kasir-penjualan-fifo.png | Transaksi penjualan dengan detail batch yang dipotong secara FIFO

!fig screenshots/19-kasir-stok-batch.png | Stok & Batch: kolom Terpakai, Sisa, dan riwayat mutasi per batch

**Peramalan SMA-4.** Hasil peramalan pada SKU acuan ditunjukkan pada Tabel 2 dan Gambar 7. Ramalan pertama F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg, dan ramalan minggu ke-9 yang belum memiliki data aktual adalah F(9) = (22 + 20 + 19 + 21) / 4 = 20,50 kg.

!tab Penerapan SMA-4 pada roast bean arabika kemasan 200 g (kg)
| Minggu | Aktual | Ramalan SMA-4 | Selisih absolut | Error (%) |
|---|---|---|---|---|
| 1–4 | 20; 18; 21; 19 | – | – | – |
| 5 | 22 | 19,50 | 2,50 | 11,36 |
| 6 | 20 | 20,00 | 0,00 | 0,00 |
| 7 | 19 | 20,50 | 1,50 | 7,89 |
| 8 | 21 | 20,00 | 1,00 | 4,76 |
| 9 | ? | 20,50 | – | – |

Dari Tabel 2, MAPE = (1/4) × (11,36 + 0,00 + 7,89 + 4,76) = 6,0025%. Artinya, rata-rata ramalan meleset sekitar 6% dari permintaan aktual. Nilai MAPE di bawah 10% termasuk kategori sangat akurat menurut Lewis (1982). Unit test memastikan sistem menghasilkan F5–F9 dan MAPE yang persis sama dengan perhitungan manual.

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

Di sistem, perhitungan yang sama dijalankan per jenis kopi dari seluruh SKU roast dan bubuk jenis tersebut dengan stok aktual, dan keempat belas langkah perhitungannya ditampilkan berurutan, masing-masing dengan satu kalimat penjelasan, rumus, dan angka, ditutup bagian Penjelasan istilah (Gambar 8). Pada data contoh saat pengambilan gambar (4 Desember 2026), sisa kebutuhan arabika minggu itu 25,43 kg, safety stock roast 4,16 kg, dan stok roast setara 17,04 kg, sehingga perlu disangrai 12,55 kg (setara 15,94 kg green mentah). Stok green bean 165,63 kg masih mencukupi termasuk safety stock green 4,47 kg, sehingga pembelian bernilai 0 kg dan sistem menyarankan pesan berikutnya paling lambat 11 Desember 2026. Tampilan sistem pada ponsel ditunjukkan pada Gambar 9.

!fig screenshots/04-owner-rekomendasi.png | Menu Rekomendasi: empat belas langkah perhitungan sampai kilogram sangrai, kilogram pembelian, dan tanggal beli paling lambat

!fig screenshots/24-m-penjualan-fifo.png | Tampilan ponsel (390 px): transaksi kasir dengan batch FIFO yang dipotong

## Pembahasan

Hasil pertama adalah tersedianya satu sumber data persediaan. Masalah yang dialami objek kajian, yaitu stok yang tidak akurat karena pencatatan manual, sejalan dengan temuan pada usaha kopi lain (Aprila et al., 2024; Djawa & Palandeng, 2024) dan UKM percetakan (Afrizal et al., 2025). Dengan memotong stok saat transaksi terjadi, sistem menjawab kebutuhan visibilitas dan akurasi data yang disebut sebagai penentu kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024). Arus informasi dari hilir (penjualan) kini mengalir balik ke keputusan di hulu (pengadaan), sehingga putusnya umpan balik pada Gambar 1 tertutup.

Hasil kedua adalah FIFO yang konsisten dan dapat dibuktikan. Berbeda dengan sistem FIFO yang mencatat persediaan pada tingkat barang (Fernandes & Arifin, 2020; Susilawati & Farlina, 2021), sistem ini menerapkan FIFO pada setiap tahap yang memakai bahan dan menampilkan batch yang dipotong pada struk serta riwayat per batch. Bagi produk kopi sangrai yang umur simpannya pendek, hal ini menekan risiko produk menua di gudang, sejalan dengan tujuan FEFO pada persediaan yang memiliki kedaluwarsa (Agil & Triase, 2023; Samsul et al., 2023). Batch yang sudah lewat kedaluwarsa dilewati FIFO dan ditandai perlu dibuang, sehingga tidak ikut terjual atau terhitung sebagai stok.

Hasil ketiga menyangkut peramalan. MAPE 6,0025% menunjukkan SMA-4 cukup untuk pola permintaan yang relatif stabil, sejalan dengan pemakaian moving average pada permintaan stasioner (Anshori & Widyaningrum, 2022) dan peramalan di UMKM (Marlina & Amri, 2024). Kesederhanaan SMA-4 juga penting bagi pemilik usaha mikro karena hasilnya dapat diperiksa ulang dengan hitungan tangan. Meskipun demikian, evaluasi hanya mencakup empat minggu, dan MAPE memiliki keterbatasan bila permintaan mendekati nol (Hyndman & Koehler, 2006), misalnya pada SKU yang jarang laku. Bila pola permintaan berubah dan MAPE bulanan melebihi 10%, metode adaptif seperti exponential smoothing (Gardner, 2006) dapat dipertimbangkan.

Hasil keempat adalah keterkaitan langsung antara ramalan dan keputusan. Penelitian peramalan penjualan kopi umumnya berhenti pada angka ramalan (Wati et al., 2024), sedangkan sistem ini meneruskannya menjadi kilogram sangrai dan pembelian dengan memperhitungkan safety stock, reorder point, rendemen sangrai, dan susut sortasi, dengan safety stock dan reorder point terpisah untuk roast bean (lead time sangrai) dan green bean (lead time pemasok) serta tanggal beli paling lambat, mirip dengan penggabungan peramalan dan ROP pada persediaan suku cadang (Suhendra et al., 2021). Penerapan berbasis PWA tanpa server fisik membuat sistem terjangkau bagi usaha mikro dan dapat dipakai dari ponsel (Muawwal, 2024; Nugraha et al., 2026), sejalan dengan temuan bahwa digitalisasi menjadi pengungkit kinerja rantai pasok (Ning & Yao, 2023; Tseng et al., 2025). Keterbatasan penelitian ini adalah data versi demo yang tersimpan di peramban masing-masing pengguna dan evaluasi akurasi yang masih memakai data contoh, sehingga uji pada data operasional nyata selama beberapa bulan masih diperlukan.

# KESIMPULAN DAN SARAN

## Simpulan

Sistem informasi persediaan berbasis web yang dibangun menyatukan pencatatan per batch, FIFO otomatis pada setiap tahap produksi dan penjualan, peramalan permintaan SMA-4, serta rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point. Pada SKU acuan, SMA-4 menghasilkan ramalan 20,50 kg untuk minggu berikutnya dengan MAPE 6,0025% yang tergolong sangat akurat menurut kriteria Lewis (1982). Sistem menutup putusnya arus informasi antara penjualan dan pengadaan pada usaha penyangraian kopi skala mikro.

## Saran

Pengembangan berikutnya meliputi: (1) notifikasi otomatis ke ponsel pemilik saat stok melewati safety stock dan reorder point, melengkapi peringatan yang kini tampil di dashboard; (2) peramalan adaptif dengan weighted moving average atau exponential smoothing bila MAPE bulanan melebihi 10%; (3) portal pemesanan mandiri bagi kafe langganan untuk cek stok dan pre-order; (4) modul evaluasi kinerja pemasok yang mencatat biji cacat, harga, dan ketepatan waktu; serta (5) basis data awan dengan autentikasi pengguna dan uji akurasi pada data operasional nyata.

# DAFTAR RUJUKAN

- Afrizal, N., Minardi, J., & Mahendra, D. (2025). Safety stock and reorder point system for RF Media stock optimization. *Scientific Journal of Informatics, 12*(2), 339–348. https://doi.org/10.15294/sji.v12i2.22232
- Agil, M., & Triase, T. (2023). Sistem informasi persediaan bahan baku pada Barbekoe Coffee menggunakan metode buffer stock dan FEFO. *Jurnal Teknologi Sistem Informasi dan Aplikasi, 6*(3), 431–442. https://doi.org/10.32493/jtsi.v6i3.31506
- Anshori, M., & Widyaningrum, D. (2022). Peramalan permintaan produk cepat rusak dengan metode moving average dan single exponential smoothing. *Jurnal Serambi Engineering, 7*(4). https://doi.org/10.32672/jse.v7i4.4701
- Aprila, M., Santosa, S., & Asben, A. (2024). Rancang bangun sistem informasi persediaan bahan baku, pascapanen kopi arabika (*Coffea arabica*) dan manajemen gudang pada UMKM Solok Radjo berbasis website. *GreenTech, 1*(1), 116–131. https://doi.org/10.25077/greentech.v1i1.11
- Azis, A. M., & Irjayanti, M. (2024). Strengthening the accuracy and visibility of supply chain management data in the coffee industry. *Cogent Business & Management, 11*(1), 2380811. https://doi.org/10.1080/23311975.2024.2380811
- Baihaqi, A., Sofiana, U., Usman, M., & Bagio, B. (2022). Risk analysis of arabica coffee supply chain in Aceh Tengah regency, Aceh Province, Indonesia. *Coffee Science, 16*, 1–9. https://doi.org/10.25186/.v16i.1984
- Bashiri, M., Tjahjono, B., Lazell, J., Ferreira, J., & Perdana, T. (2021). The dynamics of sustainability risks in the global coffee supply chain: A case of Indonesia–UK. *Sustainability, 13*(2), 589. https://doi.org/10.3390/su13020589
- Biørn-Hansen, A., Majchrzak, T. A., & Grønli, T.-M. (2017). Progressive web apps: The possible web-native unifier for mobile development. In *Proceedings of the 13th International Conference on Web Information Systems and Technologies (WEBIST 2017)* (pp. 344–351). SCITEPRESS. https://doi.org/10.5220/0006353703440351
- Brahmantyo, R. A., Wibowo, J., & Nurcahyawati, V. (2023). Manajemen persediaan menggunakan metode safety stock dan reorder point. *Jurnal Sains dan Informatika, 9*(1), 89–99. https://doi.org/10.34128/jsi.v9i1.431
- Djawa, R. F., & Palandeng, I. D. (2024). Pengendalian persediaan bahan baku biji kopi dengan metode EOQ pada Rumah Kopi Kiram Coffee di Jailolo Halmahera Barat. *Jurnal EMBA: Jurnal Riset Ekonomi, Manajemen, Bisnis dan Akuntansi, 12*(1), 672–685. https://doi.org/10.35794/emba.v12i01.53755
- Fauzi, A. A., & Sheng, M. L. (2022). The digitalization of micro, small, and medium-sized enterprises (MSMEs): An institutional theory perspective. *Journal of Small Business Management, 60*(6), 1288–1313. https://doi.org/10.1080/00472778.2020.1745536
- Fernandes, A. L., & Arifin, N. Y. (2020). Perancangan sistem informasi pengendalian persediaan barang menggunakan metode first in first out (FIFO) pada CV. Anugerah Sukses Sejahtera berbasis web. *JR: Jurnal Responsive Teknik Informatika, 4*(2), 1–11. https://doi.org/10.36352/jr.v4i02.180
- Gardner, E. S., Jr. (2006). Exponential smoothing: The state of the art—Part II. *International Journal of Forecasting, 22*(4), 637–666. https://doi.org/10.1016/j.ijforecast.2006.03.005
- Hyndman, R. J., & Koehler, A. B. (2006). Another look at measures of forecast accuracy. *International Journal of Forecasting, 22*(4), 679–688. https://doi.org/10.1016/j.ijforecast.2006.03.001
- Kurniawan, D., Suharno, S., & Rachmina, D. (2023). Gayo Aceh coffee supply chain risk dynamics modeling. *Jurnal Penelitian Pertanian Terapan, 23*(3), 455–467. https://doi.org/10.25181/jppt.v23i3.2559
- Lewis, C. D. (1982). *Industrial and business forecasting methods: A practical guide to exponential smoothing and curve fitting*. Butterworth Scientific.
- Marlina, W. A., & Amri, A. O. (2024). Forecasting moving average dan exponential smoothing di Usaha Erina, Payakumbuh. *Jurnal Riset Teknik Industri, 4*(2), 115–128. https://doi.org/10.29313/jrti.v4i2.4752
- Mentzer, J. T., DeWitt, W., Keebler, J. S., Min, S., Nix, N. W., Smith, C. D., & Zacharia, Z. G. (2001). Defining supply chain management. *Journal of Business Logistics, 22*(2), 1–25. https://doi.org/10.1002/j.2158-1592.2001.tb00001.x
- Muawwal, A. (2024). The implementation of PWA (progressive web app) technology in enhancing website performance & mobile accessibility. *Buletin Pos dan Telekomunikasi, 22*(1). https://doi.org/10.17933/bpostel.v22i1.395
- Muttaqin, W. M. I., Ramdhan, W., & Kifti, W. M. (2022). Sistem peramalan permintaan darah dengan metode simple moving average. *Edumatic: Jurnal Pendidikan Informatika, 6*(2), 242–251. https://doi.org/10.29408/edumatic.v6i2.6326
- Ning, L., & Yao, D. (2023). The impact of digital transformation on supply chain capabilities and supply chain competitive performance. *Sustainability, 15*(13), 10107. https://doi.org/10.3390/su151310107
- Noviana, A. S., Setiadi, A., & Budiraharjo, K. (2022). Analisis kinerja rantai pasok (supply chain) kopi robusta di Kecamatan Ulubelu, Kabupaten Tanggamus. *Mimbar Agribisnis: Jurnal Pemikiran Masyarakat Ilmiah Berwawasan Agribisnis, 8*(2), 1014–1025. https://doi.org/10.25157/ma.v8i2.7579
- Nugraha, N., Somantri, S., & Rofiqi, A. (2026). Implementation of an offline-first progressive web app architecture for transactional system resilience. *bit-Tech, 9*(1), 1059–1070. https://doi.org/10.32877/bt.v9i1.4044
- Samsul, S. W., L, H., & Sugiarti. (2023). Design and implementation of health supplies inventory monitoring system using first expired first out method. *Indonesian Journal of Data and Science, 4*(2), 113–123. https://doi.org/10.56705/ijodas.v4i2.72
- Septarianes, S., Marimin, & Raharja, S. (2020). Strategi peningkatan kinerja dan keberlanjutan rantai pasok agroindustri kopi robusta di Kabupaten Tanggamus. *Jurnal Teknologi Industri Pertanian, 30*(2), 207–220. https://doi.org/10.24961/j.tek.ind.pert.2020.30.2.207
- Suhendra, C. A., Asfi, M., Lestari, W. J., & Syafrinal, I. (2021). Sistem peramalan persediaan sparepart menggunakan metode weight moving average dan reorder point. *MATRIK: Jurnal Manajemen, Teknik Informatika dan Rekayasa Komputer, 20*(2), 343–354. https://doi.org/10.30812/matrik.v20i2.1052
- Susilawati, D., & Farlina, Y. (2021). Sistem informasi akuntansi persediaan barang dagang dengan metode FIFO berbasis web. *JUSTIKA: Jurnal Sistem Informasi Akuntansi, 1*(2), 39–44. https://doi.org/10.31294/justika.v1i2.870
- Tseng, M.-L., Bui, T.-D., Lewi, S., Rizaldy, H., Lim, M. K., & Wu, K.-J. (2025). Causality sustainable supply chain management practices in the Indonesian coffee industry using qualitative information: Digitalization integration leads performance improvement. *International Journal of Logistics Research and Applications, 28*(2), 210–240. https://doi.org/10.1080/13675567.2022.2155936
- Wati, F. R., Achmadi, S., & Sasmito, A. P. (2024). Penerapan metode single exponential smoothing dalam peramalan penjualan kopi berbasis website. *JATI (Jurnal Mahasiswa Teknik Informatika), 7*(5), 3053–3058. https://doi.org/10.36040/jati.v7i5.7595
- Wibowo, Y., & Palupi, C. B. (2022). Analisis nilai tambah pengolahan biji kopi arabika (studi kasus: Rumah Kopi Banjarsengon, Jember). *Jurnal Agroteknologi, 16*(1), 37–48. https://doi.org/10.19184/j-agt.v16i01.28209
