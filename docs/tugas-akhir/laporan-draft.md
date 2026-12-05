<!--
DRAF LAPORAN LENGKAP — format laporan akademik standar (template dosen belum ada).
Sumber: jurnal-draft.md, docs/PRD.md (v1.1), docs/SISTEM-LENGKAP.md, referensi.md (30 sumber terverifikasi saja).
Dibangun menjadi laporan-draft.docx oleh: python build_laporan.py
Tanda {{cek}} = wajib dicek kelompok; di .docx diberi stabilo kuning.
Konvensi: "# " bab/judul bagian, "## " subbab, "### " sub-subbab, "!fig key | file | keterangan",
"!tab key | keterangan" + tabel pipa, "!eq key | rumus", rujukan silang [[fig:key]] [[tab:key]] [[eq:key]].
-->

## Yang masih harus dicek kelompok ({{cek}})

1. Afiliasi: program studi, fakultas, universitas (sampul dan kata pengantar).
2. E-mail penulis korespondensi (sampul).
3. Deret Tabel 2 proposal: data asli catatan pemilik atau ilustrasi (subbab 3.2 dan 4.4).
4. Nama dosen pengampu dan logo universitas di sampul.

TITLE: Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average pada Dopy Coffee Roastery Jember

---FRONT---

# KATA PENGANTAR

Puji syukur kami panjatkan kepada Tuhan Yang Maha Esa karena laporan tugas akhir mata kuliah Supply Chain Management berjudul "Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average pada Dopy Coffee Roastery Jember" dapat kami selesaikan. Laporan ini merupakan lanjutan dari proposal analisis rantai pasok (UTS) dan berisi analisis, perancangan, implementasi, serta pengujian sistem yang kami bangun.

Kami mengucapkan terima kasih kepada:

1. Dosen pengampu mata kuliah Supply Chain Management, {{cek: nama dosen}}, atas bimbingan selama perkuliahan.
2. Bapak Pradopo Kresnayana, SP., pemilik Dopy Coffee Roastery, yang bersedia menjadi objek kajian dan memberi masukan atas sistem.
3. Semua pihak yang telah membantu penyusunan laporan ini.

Kami menyadari laporan ini masih memiliki kekurangan. Kritik dan saran yang membangun sangat kami harapkan.

Jember, Desember 2026

Kelompok 3

# RINGKASAN

Usaha penyangraian kopi skala mikro harus menyeimbangkan green bean yang dibeli borongan dengan produk sangrai yang umur simpannya pendek, tetapi banyak yang masih mencatat persediaan secara manual. Dopy Coffee Roastery di Jember mencatat stok di WhatsApp, buku, dan spreadsheet, sehingga rotasi first in first out (FIFO) tidak konsisten dan keputusan sangrai serta pembelian tidak didasarkan pada data permintaan. Laporan ini menguraikan analisis, perancangan, implementasi, dan pengujian sistem informasi persediaan dan rantai pasok berbasis web, Dopy SCM, yang dapat dipasang di ponsel sebagai progressive web app (PWA). Sistem mencatat penerimaan, sortasi, sangrai, giling, dan kemas per batch, memotong setiap pemakaian dan penjualan dari batch tertua yang belum kedaluwarsa, meramalkan permintaan mingguan dengan simple moving average empat minggu (SMA-4), mengukur akurasinya dengan mean absolute percentage error (MAPE), dan mengubah ramalan menjadi rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point yang dihitung terpisah untuk roast bean dan green bean. Pada produk acuan, roast bean arabika kemasan 200 g, SMA-4 menghasilkan ramalan 20,50 kg untuk minggu ke-9 dengan MAPE 6,0025% yang tergolong sangat akurat menurut kriteria Lewis (1982). Sistem diuji dengan 43 unit test dan 34 tes end-to-end yang berjalan otomatis, dan dapat diakses di https://scm.tiyoouw.app.

**Kata kunci:** sistem informasi persediaan; FIFO; simple moving average; MAPE; safety stock; rantai pasok kopi

!toc

!lot

!lof

---BODY---

# BAB I PENDAHULUAN

## 1.1 Latar Belakang

Manajemen rantai pasok (*supply chain management*, SCM) adalah koordinasi sistemik dan strategis atas fungsi-fungsi bisnis di dalam satu perusahaan dan lintas perusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai (Mentzer et al., 2001). Kopi memiliki rantai pasok yang panjang dengan risiko berbeda di setiap simpulnya. Pelaku rantai pasok kopi arabika menghadapi risiko produksi, kualitas, harga, dan sumber daya manusia (Baihaqi et al., 2022), sedangkan risiko keberlanjutan rantai pasok kopi Indonesia saling terkait dari hulu ke hilir (Bashiri et al., 2021). Pada kopi Gayo, gangguan permintaan dan penawaran terlihat langsung pada tingkat persediaan dan keuntungan pelaku (Kurniawan et al., 2023).

Nilai tambah terbesar dalam rantai pasok kopi berada pada tahap pengolahan. Pada pengolahan kopi arabika di Kabupaten Jember, nilai tambahnya mencapai Rp10.158 per kilogram atau 54,40% (Wibowo & Palupi, 2022). Tahap penyangraian karena itu paling menuntut ketelitian, sebab usaha harus menyeimbangkan green bean yang dibeli borongan dengan roast bean dan kopi bubuk yang umur simpannya pendek. Akurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024), dan integrasi digitalisasi terbukti mendorong peningkatan kinerja praktik rantai pasok kopi berkelanjutan (Tseng et al., 2025).

Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro di Kelurahan Kebonsari, Kecamatan Sumbersari, Kabupaten Jember. Usaha ini menjual green bean, roast bean, dan kopi bubuk langsung ke kafe langganan dan konsumen akhir, dan produk diambil sendiri oleh pembeli tanpa pengantaran. Tiga jenis kopi (arabika, robusta, liberika), tiga bentuk produk, dan tiga ukuran kemasan (200 g, 500 g, 1 kg) menghasilkan 27 unit persediaan (SKU). Proposal analisis rantai pasok yang kami susun sebelumnya menemukan bahwa pencatatan persediaan masih tersebar di WhatsApp, buku, dan spreadsheet, sehingga tidak ada satu tempat yang menjawab berapa kilogram green bean yang harus disangrai dan dibeli setiap minggu. Akibatnya modal kerja tertahan pada stok yang menua, sementara pesanan tidak terpenuhi saat permintaan memuncak.

Penelitian terdahulu telah membangun sistem informasi persediaan untuk usaha kopi (Agil & Triase, 2023; Aprila et al., 2024) dan peramalan penjualan kopi berbasis web (Wati et al., 2024). Namun, kajian-kajian tersebut umumnya memisahkan pencatatan persediaan dari peramalan, atau berhenti pada angka ramalan tanpa mengubahnya menjadi keputusan produksi. Karena itu, laporan ini merancang dan membangun sistem yang menyatukan pencatatan per batch dengan FIFO, peramalan permintaan mingguan, dan rekomendasi kilogram sangrai serta pembelian green bean dalam satu aplikasi yang proporsional bagi usaha mikro.

## 1.2 Rumusan Masalah

Berdasarkan latar belakang, permasalahan di Dopy Coffee Roastery terdiri atas empat hal yang saling berkaitan:

1. Kelebihan persediaan green bean karena pembelian borongan dilakukan tanpa perhitungan permintaan.
2. Kekurangan persediaan saat permintaan naik karena kapasitas sangrai terbatas dan jadwal sangrai tidak didasarkan pada data.
3. Pencatatan manual tanpa prosedur baku yang menimbulkan selisih stok dan membuat FIFO tidak konsisten.
4. Informasi yang tersebar di WhatsApp, buku, dan spreadsheet.

Dari permasalahan tersebut, rumusan masalah laporan ini adalah:

1. Bagaimana merancang sistem informasi persediaan yang mencatat setiap batch dan menerapkan FIFO secara otomatis pada produksi dan penjualan?
2. Bagaimana meramalkan permintaan mingguan dengan simple moving average empat minggu (SMA-4) dan mengukur akurasinya?
3. Bagaimana mengubah hasil ramalan menjadi rekomendasi kilogram sangrai dan pembelian green bean berdasarkan safety stock dan reorder point?

## 1.3 Tujuan

Tujuan laporan ini adalah merancang dan membangun sistem informasi persediaan berbasis web untuk Dopy Coffee Roastery dengan sasaran berikut:

1. Menyediakan satu sumber data stok untuk semua SKU per batch.
2. Menerapkan FIFO otomatis pada setiap tahap produksi dan penjualan.
3. Menyediakan ramalan permintaan mingguan SMA-4 yang akurasinya terukur dengan MAPE.
4. Menyediakan rekomendasi kilogram sangrai dan green bean yang perlu dibeli setiap minggu.
5. Memberi peringatan dini untuk SKU di bawah reorder point dan batch yang mendekati kedaluwarsa.

## 1.4 Manfaat

Bagi pemilik usaha, sistem memberi satu tempat untuk melihat posisi stok per batch dan dasar perhitungan berapa kilogram yang perlu disangrai dan dibeli. Bagi staf produksi dan kasir, sistem mempercepat pencatatan dan menunjukkan batch mana yang harus dipakai. Bagi mahasiswa, laporan ini menjadi contoh penerapan konsep manajemen rantai pasok, persediaan, dan peramalan pada usaha mikro nyata.

## 1.5 Batasan Masalah

1. Sistem mencakup simpul tengah rantai pasok (penerimaan, produksi, penjualan) beserta hubungannya dengan pemasok dan pelanggan. Budidaya, fermentasi di pemasok, pemasaran digital, dan kelayakan investasi peralatan tidak dibahas.
2. Akuntansi lengkap, hutang-piutang, pembayaran digital, dan pengantaran tidak termasuk.
3. Peramalan hanya memakai SMA-4 dengan evaluasi MAPE. Metode adaptif seperti weighted moving average dan exponential smoothing hanya disebut sebagai pengembangan berikutnya.
4. Versi demo memakai data contoh (rekaan yang konsisten) dan menyimpan data di peramban masing-masing pengguna. Login dengan kata sandi, multi-pengguna real-time, dan sinkronisasi awan belum tersedia.

## 1.6 Sistematika Penulisan

Bab I berisi latar belakang, rumusan masalah, tujuan, manfaat, dan batasan. Bab II berisi tinjauan pustaka tentang rantai pasok, persediaan, peramalan, dan teknologi yang dipakai. Bab III berisi metodologi, analisis sistem, dan perancangan. Bab IV berisi implementasi, hasil, pengujian, dan pembahasan. Bab V berisi kesimpulan dan saran.

# BAB II TINJAUAN PUSTAKA

## 2.1 Manajemen Rantai Pasok

Mentzer et al. (2001) mendefinisikan manajemen rantai pasok sebagai koordinasi sistemik dan strategis atas fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang perusahaan dan rantai secara keseluruhan. Rantai pasok dianalisis melalui tiga arus: arus produk atau material dari hulu ke hilir, arus keuangan yang berlawanan arah, dan arus informasi yang mengalir dua arah. Pemetaan tiga arus ini lazim dipakai untuk menilai kinerja rantai pasok kopi (Noviana et al., 2022).

## 2.2 Rantai Pasok Kopi di Indonesia

Rantai pasok kopi Indonesia menghadapi risiko di setiap simpul. Baihaqi et al. (2022) mengidentifikasi risiko produksi, kualitas, harga, dan sumber daya manusia pada pelaku rantai pasok kopi arabika di Aceh Tengah. Bashiri et al. (2021) menunjukkan bahwa risiko keberlanjutan rantai pasok kopi Indonesia–Inggris saling terkait dari hulu ke hilir. Kurniawan et al. (2023) memodelkan dinamika risiko rantai pasok kopi Gayo dan menunjukkan pengaruh gangguan permintaan dan penawaran pada persediaan. Septarianes et al. (2020) menemukan bahwa kinerja dan keberlanjutan rantai pasok agroindustri kopi robusta ditentukan oleh nilai tambah dan koordinasi antarpelaku.

Pada sisi pengolahan, Wibowo & Palupi (2022) menghitung nilai tambah pengolahan kopi arabika di Jember sebesar Rp10.158 per kilogram atau 54,40%. Azis & Irjayanti (2024) menyoroti kurangnya data real-time di rantai pasok kopi Indonesia dan mengusulkan model untuk meningkatkan visibilitas dan akurasi informasi. Tseng et al. (2025) menunjukkan bahwa integrasi digitalisasi menjadi pengungkit peningkatan kinerja praktik rantai pasok kopi berkelanjutan di Indonesia.

## 2.3 Digitalisasi Rantai Pasok dan UMKM

Transformasi digital meningkatkan kapabilitas rantai pasok, yang kemudian meningkatkan kinerja kompetitifnya (Ning & Yao, 2023). Pada UMKM, adopsi digital dibentuk oleh tekanan lingkungan kelembagaan di sekitarnya, termasuk pelanggan, pesaing, dan pemerintah (Fauzi & Sheng, 2022). Bagi usaha mikro, digitalisasi perlu proporsional: murah, mudah dipakai dari ponsel, dan tidak memerlukan infrastruktur server sendiri.

## 2.4 Manajemen Persediaan dan Metode FIFO/FEFO

Metode first in first out (FIFO) mengeluarkan barang yang masuk lebih dulu sebelum barang yang masuk kemudian. Sistem informasi persediaan berbasis web dengan FIFO telah dibangun oleh Fernandes & Arifin (2020) untuk pengendalian persediaan barang dan oleh Susilawati & Farlina (2021) untuk akuntansi persediaan barang dagang. Untuk barang yang memiliki tanggal kedaluwarsa, metode first expired first out (FEFO) mengeluarkan barang yang paling dekat kedaluwarsa lebih dulu (Samsul et al., 2023). Agil & Triase (2023) menerapkan buffer stock dan FEFO pada sistem persediaan bahan baku coffee shop. Pada produk yang umur simpannya dihitung dari tanggal produksi, seperti kopi sangrai, urutan FIFO berdasarkan tanggal batch setara dengan FEFO.

## 2.5 Peramalan Permintaan

### 2.5.1 Simple Moving Average

Simple moving average (SMA) meramalkan permintaan periode berikutnya sebagai rata-rata permintaan aktual beberapa periode terakhir. Metode ini telah dipakai dalam sistem informasi peramalan permintaan (Muttaqin et al., 2022), cocok untuk permintaan yang polanya stasioner, misalnya produk cepat rusak (Anshori & Widyaningrum, 2022), dan dipakai untuk peramalan di UMKM (Marlina & Amri, 2024). Kelebihannya adalah kesederhanaan: hasilnya dapat diperiksa ulang dengan hitungan tangan oleh pemilik usaha.

### 2.5.2 Mean Absolute Percentage Error

Mean absolute percentage error (MAPE) adalah rata-rata persentase selisih absolut antara permintaan aktual dan ramalan. Karena dinyatakan dalam persen, MAPE dapat dibandingkan antarproduk yang volumenya berbeda. Lewis (1982) mengelompokkan MAPE kurang dari 10% sebagai sangat akurat, 10–20% baik, 20–50% cukup, dan lebih dari 50% tidak akurat. Hyndman & Koehler (2006) mengingatkan bahwa MAPE tidak terdefinisi bila nilai aktual nol dan tidak stabil bila nilai aktual mendekati nol.

### 2.5.3 Metode Adaptif

Bila pola permintaan berubah, metode adaptif seperti exponential smoothing memberi bobot lebih besar pada data terbaru (Gardner, 2006). Wati et al. (2024) menerapkan single exponential smoothing pada peramalan penjualan kopi berbasis web, dan Suhendra et al. (2021) menggabungkan weighted moving average dengan reorder point untuk persediaan suku cadang. Dalam laporan ini, metode adaptif diposisikan sebagai pengembangan berikutnya bila MAPE SMA-4 melebihi 10%.

## 2.6 Safety Stock dan Reorder Point

Safety stock (stok pengaman) adalah persediaan tambahan untuk meredam ketidakpastian permintaan selama lead time, sedangkan reorder point (titik pesan ulang) adalah tingkat persediaan saat pemesanan atau produksi ulang harus dilakukan. Afrizal et al. (2025) menerapkan safety stock dan reorder point untuk optimasi stok UKM percetakan, Brahmantyo et al. (2023) memakainya dalam sistem manajemen persediaan, dan Djawa & Palandeng (2024) membandingkan pengendalian persediaan biji kopi secara intuitif dengan perhitungan EOQ, safety stock, dan reorder point.

## 2.7 Progressive Web App

Progressive web app (PWA) adalah aplikasi web yang dapat dipasang di layar utama ponsel tanpa toko aplikasi dan tetap dapat dibuka saat luring (Biørn-Hansen et al., 2017). Muawwal (2024) menunjukkan bahwa PWA meningkatkan kinerja situs dan aksesibilitas di perangkat bergerak, dan Nugraha et al. (2026) menunjukkan bahwa arsitektur luring-dulu menjaga pencatatan transaksi pada koneksi yang tidak stabil.

## 2.8 Penelitian Terdahulu

Penelitian terdahulu yang relevan dirangkum pada [[tab:terdahulu]].

!tab terdahulu | Ringkasan penelitian terdahulu dan perbedaannya dengan laporan ini
| Peneliti | Objek dan metode | Perbedaan dengan laporan ini |
|---|---|---|
| Agil & Triase (2023) | Sistem persediaan bahan baku coffee shop, buffer stock dan FEFO | Belum ada peramalan dan rekomendasi produksi |
| Aprila et al. (2024) | Sistem persediaan bahan baku dan gudang kopi arabika berbasis web | Belum ada peramalan; fokus pascapanen dan gudang |
| Djawa & Palandeng (2024) | Persediaan biji kopi, EOQ, safety stock, dan ROP | Perhitungan manual, bukan sistem informasi |
| Wati et al. (2024) | Peramalan penjualan kopi berbasis web, single exponential smoothing | Berhenti pada angka ramalan, tanpa pencatatan batch |
| Fernandes & Arifin (2020) | Sistem pengendalian persediaan barang, FIFO berbasis web | FIFO pada tingkat barang, bukan per batch produksi |
| Suhendra et al. (2021) | Persediaan suku cadang, weighted moving average dan ROP | Bukan produk dengan konversi rendemen dan kedaluwarsa |
| Afrizal et al. (2025) | Stok UKM percetakan, safety stock dan ROP | Tanpa peramalan dan FIFO per batch |
| Muttaqin et al. (2022) | Peramalan permintaan darah, simple moving average | Tanpa rekomendasi pembelian dan produksi |

Laporan ini menggabungkan ketiga unsur tersebut, yaitu pencatatan per batch dengan FIFO, peramalan SMA-4 dengan MAPE, dan rekomendasi berdasarkan safety stock dan reorder point, ditambah konversi rendemen sangrai dan susut sortasi yang khas usaha penyangraian kopi.

# BAB III METODOLOGI, ANALISIS, DAN PERANCANGAN

## 3.1 Jenis dan Tahapan Penelitian

Penelitian ini merupakan studi kasus dengan pendekatan rancang bangun sistem. Tahapannya adalah sebagai berikut:

1. Analisis kebutuhan dari kajian rantai pasok (pemetaan tiga arus dan identifikasi akar masalah), dituangkan dalam dokumen kebutuhan produk (PRD) berisi peran pengguna, user story, dan kriteria penerimaan.
2. Perancangan model data (batch, penerimaan, produksi, penjualan, mutasi stok, dan penyesuaian) serta rumus peramalan dan rekomendasi.
3. Implementasi sebagai aplikasi web satu halaman dengan React, TypeScript, Vite, dan Tailwind CSS yang dapat dipasang sebagai PWA.
4. Pengujian dengan unit test dan tes end-to-end yang dijalankan otomatis.
5. Penerapan di layanan hosting statis dengan alamat https://scm.tiyoouw.app.

Alur proses di dalam sistem yang dihasilkan ditunjukkan pada [[fig:alursistem]].

!fig alursistem | gambar/alur-sistem.png | Alur proses dalam sistem, dari penerimaan green bean sampai rekomendasi sangrai dan pembelian

## 3.2 Objek dan Data Penelitian

Objek penelitian adalah Dopy Coffee Roastery, Jl. Kahuripan 1A DC 5B, Kelurahan Kebonsari, Kecamatan Sumbersari, Kabupaten Jember, dengan pemilik Bapak Pradopo Kresnayana, SP. Data yang digunakan dalam versi demo adalah data contoh penjualan mingguan selama 16 minggu untuk 27 SKU, lengkap dengan riwayat penerimaan, sortasi, sangrai, giling, dan kemas yang konsisten sehingga stok setiap batch selalu sama dengan jumlah mutasinya. Delapan minggu terakhir SKU acuan (roast bean arabika kemasan 200 g) disamakan dengan contoh perhitungan pada Tabel 2 proposal {{cek: sebutkan apakah deret Tabel 2 berasal dari catatan pemilik atau ilustrasi}}. Selain deret tersebut, angka pada data contoh bukan data riil usaha.

## 3.3 Analisis Sistem Berjalan

Rantai pasok Dopy Coffee Roastery dipetakan ke dalam tiga arus seperti pada [[fig:rantaipasok]]. Di hulu terdapat tiga pemasok green bean (arabika, robusta, liberika) dan satu pemasok kemasan; di tengah terdapat gudang, sortasi, sangrai, giling, dan kemas; di hilir terdapat kafe langganan (B2B) dan konsumen akhir.

!fig rantaipasok | gambar/alur-rantai-pasok.png | Alur rantai pasok Dopy Coffee Roastery dari hulu ke hilir beserta tiga arusnya

Perbandingan kondisi sebelum dan sesudah sistem pada ketiga arus ditunjukkan pada [[tab:arus]].

!tab arus | Perbandingan tiga arus rantai pasok sebelum dan dengan sistem
| Arus | Sebelum sistem | Dengan sistem |
|---|---|---|
| Material | Green bean dibeli borongan, disangrai menurut perkiraan, FIFO tergantung ingatan | Setiap kiriman menjadi batch; setiap tahap produksi memotong batch tertua; produk jadi punya nomor batch dan tanggal kedaluwarsa |
| Informasi | WhatsApp, buku, dan spreadsheet; tidak ada umpan balik dari hilir ke hulu | Penjualan langsung memperbarui stok, data mingguan masuk ke peramalan, lalu ke rekomendasi sangrai dan pembelian |
| Keuangan | Pembelian diputuskan berdasarkan harga | Pembelian dibatasi kebutuhan rekomendasi; pendapatan per segmen dan pengeluaran per pemasok terlihat di laporan |

## 3.4 Analisis Kebutuhan

### 3.4.1 Pengguna Sistem

Sistem dipakai oleh tiga peran. Pembagian kebutuhan dan hak akses ditunjukkan pada [[tab:peran]].

!tab peran | Peran pengguna, kebutuhan, dan hak akses
| Peran | Kebutuhan utama | Akses di aplikasi |
|---|---|---|
| Owner | Melihat posisi stok, memutuskan jadwal sangrai dan pembelian, memantau akurasi ramalan dan pemasok | Semua menu |
| Staf produksi/gudang | Mencatat penerimaan dan produksi dengan cepat, tahu batch mana yang dipakai | Dashboard, Penerimaan, Produksi, Stok & Batch, Rekomendasi (lihat), Pemasok |
| Kasir | Mencatat penjualan ke kafe dan konsumen akhir, cek stok | Dashboard, Penjualan, Stok & Batch (lihat) |

### 3.4.2 Kebutuhan Fungsional

Kebutuhan fungsional dituangkan dalam 13 user story beserta kriteria penerimaannya. Ringkasannya ditunjukkan pada [[tab:fungsional]].

!tab fungsional | Ringkasan kebutuhan fungsional (user story)
| ID | Fitur | Kriteria penerimaan utama |
|---|---|---|
| US-01 | Login peran | Tiga tombol peran tanpa kata sandi; menu menyesuaikan peran; halaman di luar hak akses dialihkan |
| US-02 | Dashboard | Stok per bentuk, matriks stok per SKU, SKU di bawah ROP, batch ≤ 14 hari menuju kedaluwarsa, rekomendasi per jenis, grafik penjualan 16 minggu |
| US-03 | Penerimaan | Pemasok, jenis, kg, harga/kg, tanggal, nomor batch unik; tercatat di kartu stok; penerimaan pouch kemasan per ukuran |
| US-04 | Sortasi | Berat cacat terisi 4% dan dapat diubah; stok berkurang sebesar kg cacat |
| US-05 | Sangrai | Hanya green bean tersortasi; batch dipotong FIFO; hasil = green × rendemen; ditolak bila stok kurang |
| US-06 | Giling dan kemas | Giling: hasil = roast × (1 − susut); kemas: bahan dipotong FIFO, batch SKU punya nomor dan kedaluwarsa |
| US-07 | Penjualan FIFO | Jumlah tidak melebihi stok; transaksi gagal tidak mengubah stok; struk menampilkan batch yang dipotong |
| US-08 | Stok & Batch | Daftar batch berurutan FIFO, kartu stok, stock opname dengan alasan wajib |
| US-09 | Peramalan | Tabel SMA-4; akurasi hanya MAPE dan kategori Lewis; catatan metode adaptif bila MAPE ≥ 10%; Tabel 2 menghasilkan MAPE 6,0025% |
| US-10 | Rekomendasi | 14 langkah; penjualan minggu berjalan dikurangkan; SS dan ROP terpisah roast dan green; tanggal beli paling lambat; bagian Penjelasan istilah |
| US-11 | Pemasok | Persentase biji cacat, ketepatan waktu, tren harga, dan lead time pemasok |
| US-12 | Laporan | Tiga laporan (stok, penjualan, rekomendasi); ekspor CSV; cetak/simpan PDF |
| US-13 | Pengaturan | Parameter domain dapat diubah dengan batas validasi; reset data demo dengan konfirmasi |

### 3.4.3 Kebutuhan Non-Fungsional

Kebutuhan non-fungsional ditunjukkan pada [[tab:nonfungsional]].

!tab nonfungsional | Kebutuhan non-fungsional
| Kategori | Kebutuhan |
|---|---|
| Platform | Aplikasi web statis tanpa server; dapat dipasang sebagai PWA dan tetap terbuka saat luring setelah kunjungan pertama |
| Responsif | Mobile-first; diuji pada lebar 390 px dan 1440 px tanpa gulir horizontal halaman |
| Bahasa | Antarmuka berbahasa Indonesia, format angka Indonesia dan rupiah |
| Kualitas | Unit test untuk rumus dan aturan domain; tes end-to-end di dua ukuran layar; pengujian otomatis setiap perubahan |
| Integritas data | Setiap aksi divalidasi dulu; aksi gagal tidak mengubah data; stok setiap batch sama dengan jumlah mutasinya |
| Privasi dan keamanan | Data hanya di peramban pengguna; situs tidak diindeks mesin pencari; header keamanan dikirim |
| Keterpeliharaan | Logika domain terpisah dari antarmuka; penyimpanan di balik antarmuka repository yang dapat diganti |

### 3.4.4 Metrik Keberhasilan

Metrik untuk menilai apakah sistem mencapai tujuannya ditunjukkan pada [[tab:metrik]].

!tab metrik | Metrik keberhasilan sistem
| Metrik | Target | Cara ukur di sistem |
|---|---|---|
| Akurasi ramalan SMA-4 | MAPE < 10% untuk SKU utama | Menu Peramalan |
| Selisih stok saat opname | < 2% dari stok sistem | Riwayat stock opname |
| Kepatuhan FIFO | 100% transaksi memotong batch tertua lebih dulu | Rincian batch di tiap transaksi |
| Kejadian stok habis | Tidak ada SKU utama di bawah ROP lebih dari 1 minggu | Peringatan dashboard |
| Stok green bean menganggur | Pembelian ≤ kebutuhan rekomendasi + safety stock | Laporan rekomendasi |
| Waktu catat transaksi | ≤ 30 detik per penjualan di ponsel | Uji pengguna |

## 3.5 Perancangan Proses

### 3.5.1 Alur Produksi

1. Penerimaan: staf mencatat pemasok, jenis, kg, harga/kg, tanggal, dan nomor batch. Batch berstatus belum disortasi.
2. Sortasi: staf memilih batch dan mencatat kg biji cacat (standar 4%). Batch menjadi sudah disortasi.
3. Sangrai: staf memasukkan kg green bean. Sistem memotong green bean yang sudah disortasi secara FIFO dan membuat batch roast bean seberat green × rendemen (82%).
4. Giling: roast bean curah dipotong FIFO, lalu menjadi bubuk seberat roast × (1 − 1%).
5. Kemas: staf memilih bentuk, jenis, kemasan, dan jumlah bungkus. Bahan curah dipotong FIFO, satu pouch dipakai per bungkus, lalu sistem membuat batch SKU dengan nomor batch, tanggal produksi, dan tanggal kedaluwarsa.

Umur simpan bawaan adalah 12 bulan untuk green bean, 8 minggu untuk roast bean, dan 4 minggu untuk bubuk. Kedaluwarsa batch hasil giling atau kemas adalah yang lebih awal antara kedaluwarsa bahan asalnya dan tanggal produksi ditambah umur simpan.

### 3.5.2 Alur Penjualan

1. Kasir memilih segmen (kafe langganan atau konsumen akhir) dan pelanggan.
2. Kasir mengetuk produk untuk menambahkannya ke keranjang; jumlah dibatasi stok tersedia.
3. Saat disimpan, sistem memvalidasi stok seluruh item, lalu memotong batch kemasan tertua yang belum kedaluwarsa lebih dulu.
4. Struk menampilkan nomor faktur, total, dan batch yang dipotong untuk setiap item.
5. Penjualan mingguan otomatis menjadi data aktual peramalan minggu berikutnya.

### 3.5.3 Aturan FIFO

Setiap kali bahan atau produk dipakai, sistem mengurutkan batch berdasarkan tanggal lalu urutan pembuatan, dan memotong batch tertua yang belum kedaluwarsa sampai jumlah yang diminta terpenuhi. Batch yang sudah lewat kedaluwarsa dilewati, tidak dihitung sebagai stok, dan ditandai "kedaluwarsa, perlu dibuang". Bila stok tidak cukup, seluruh aksi ditolak dan tidak ada data yang berubah. Setiap potongan tercatat di kartu stok.

## 3.6 Perancangan Model Data

Semua entitas disimpan dalam satu basis data di IndexedDB peramban melalui antarmuka DataRepository (load, save, clear), sehingga penyimpanan dapat diganti dengan basis data awan tanpa mengubah logika aplikasi. Entitas utama ditunjukkan pada [[tab:entitas]].

!tab entitas | Entitas utama model data
| Entitas | Field utama | Keterangan |
|---|---|---|
| Settings | jenis kopi, kemasan, % sortasi, rendemen, susut giling, umur simpan, z, lead time sangrai, harga | Parameter yang dapat diubah Owner |
| Supplier | nama, jenis (green/kemasan), jenis kopi, kota, lead time (hari) | Tiga pemasok green bean dan satu pemasok kemasan |
| Customer | nama, segmen (B2B/eceran) | Kafe langganan dan konsumen akhir |
| Lot (batch) | nomor batch, bentuk, jenis, kemasan, satuan, masuk, sisa, tanggal, kedaluwarsa, status sortasi | Satu baris per batch; kunci FIFO = tanggal dan urutan |
| Receipt | pemasok, item, jumlah, harga, tanggal terima, tanggal dijanjikan, nomor batch | Penerimaan green bean atau kemasan |
| Production | langkah (sortasi/sangrai/giling/kemas), masukan, keluaran, batch yang dipotong | Setiap langkah produksi |
| Sale | nomor faktur, waktu, pelanggan, segmen, baris item beserta batch yang dipotong, total | Transaksi penjualan |
| Movement | tanggal, item, batch, jumlah (±), jenis mutasi, referensi | Kartu stok |
| Adjustment | batch, sebelum, sesudah, alasan | Stock opname |

SKU diturunkan dari kombinasi jenis × bentuk × kemasan, misalnya roast bean arabika 200 g. Dengan tiga jenis, tiga bentuk, dan tiga kemasan terdapat 27 SKU. Bahan curah disimpan dalam kilogram per bentuk dan jenis.

## 3.7 Perancangan Rumus

### 3.7.1 Peramalan SMA-4

Ramalan permintaan minggu berikutnya adalah rata-rata permintaan aktual empat minggu terakhir, seperti pada persamaan [[eq:sma]].

!eq sma | F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4

dengan F(t+1) ramalan minggu berikutnya dan D(t) permintaan aktual minggu t dalam kilogram. Penjualan yang sudah terjadi pada minggu berjalan dikurangkan dari ramalan saat menghitung rekomendasi agar tidak dihitung dua kali.

### 3.7.2 Akurasi MAPE

!eq mape | MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100%

dengan A(t) permintaan aktual, F(t) ramalan, dan n jumlah minggu yang dievaluasi. Minggu dengan permintaan aktual nol ditandai dan tidak diikutkan, karena MAPE tidak terdefinisi pada nilai aktual nol (Hyndman & Koehler, 2006). Kategori akurasi mengikuti Lewis (1982). Bila MAPE mencapai 10% atau lebih, sistem menampilkan catatan bahwa akurasi kurang dan metode adaptif perlu dipertimbangkan.

### 3.7.3 Safety Stock, Reorder Point, dan Rekomendasi

!eq ss | SS = z × σ × √LT

!eq rop | ROP = d̄ × LT + SS

!eq r | R = maks(0, D + SS − S)

!eq g | G = R ÷ y ÷ (1 − s)

!eq ssg | SSg = z × σg × √(LTp ÷ 7)

!eq ropg | ROPg = ḡ × LTp ÷ 7 + SSg

!eq b | B = maks(0, G + Gs + SSg − Sg)

dengan z = 1,65 (tingkat layanan sekitar 95%), σ simpangan baku sampel permintaan roast mingguan, LT lead time sangrai (1 minggu), d̄ rata-rata permintaan mingguan, D sisa kebutuhan roast bean minggu ini (ramalan roast ditambah ramalan bubuk yang disetarakan ke roast dengan susut giling 1%, dikurangi yang sudah terjual), S stok roast setara yang belum kedaluwarsa, R roast bean yang perlu disangrai, y rendemen sangrai (82%), s bagian cacat sortasi (4%), G green bean mentah untuk sangrai, σg simpangan baku kebutuhan green bean mentah mingguan, LTp lead time pemasok dalam hari (arabika 5, robusta 3, liberika 7 hari), ḡ rata-rata kebutuhan green mingguan, Gs kebutuhan green untuk SKU green bean yang dijual mentah, Sg stok green bean setara mentah, dan B green bean yang perlu dibeli. Tanggal beli paling lambat dihitung sebagai hari ini ditambah waktu sampai sisa green setelah dipakai turun ke ROPg, dengan laju pemakaian harian rata-rata. Rumus [[eq:ss]] sampai [[eq:b]] mengikuti pola sistem persediaan UKM yang memakai safety stock dan reorder point (Afrizal et al., 2025; Brahmantyo et al., 2023).

# BAB IV IMPLEMENTASI DAN PENGUJIAN

## 4.1 Lingkungan Implementasi

Perangkat lunak yang dipakai dalam implementasi ditunjukkan pada [[tab:teknologi]].

!tab teknologi | Teknologi yang dipakai
| Komponen | Teknologi | Fungsi |
|---|---|---|
| Bahasa dan kerangka | TypeScript, React 18 | Logika domain dan antarmuka |
| Build | Vite 5 dengan plugin PWA | Aplikasi web statis yang dapat dipasang dan dibuka luring |
| Gaya | Tailwind CSS | Tata letak responsif mobile-first |
| Grafik | Recharts | Grafik penjualan, peramalan, dan harga pemasok |
| Penyimpanan | IndexedDB peramban | Data demo per perangkat |
| Pengujian | Vitest, Playwright | Unit test dan tes end-to-end |
| Integrasi berkelanjutan | GitHub Actions | Menjalankan semua tes setiap perubahan |
| Hosting | Vercel (hosting statis) | https://scm.tiyoouw.app |

Logika domain dipisahkan dari antarmuka: alokasi FIFO dan konversi rendemen, operasi produksi dan penjualan, rumus peramalan dan akurasi, rumus rekomendasi, serta data contoh masing-masing berada di modul tersendiri, sedangkan halaman hanya memanggil modul tersebut. Lapisan penyimpanan berada di balik antarmuka DataRepository.

## 4.2 Implementasi Antarmuka

### 4.2.1 Login dan Dashboard

Pengguna masuk dengan memilih salah satu dari tiga peran dengan satu ketukan. Dashboard Owner ([[fig:dashboard]]) menampilkan stok per bentuk produk, rekomendasi sangrai per jenis kopi, daftar SKU di bawah reorder point, batch yang mendekati kedaluwarsa, dan grafik penjualan mingguan per segmen pelanggan. Informasi yang sebelumnya tersebar kini berada di satu layar.

!fig dashboard | screenshots/02-owner-dashboard.png | Dashboard Owner: posisi stok, rekomendasi sangrai, peringatan ROP dan kedaluwarsa

### 4.2.2 Penerimaan dan Produksi

Menu Penerimaan mencatat green bean per batch dengan nomor batch otomatis, serta penerimaan pouch kemasan per ukuran. Menu Produksi memandu empat tahap berurutan: sortasi, sangrai, giling, dan kemas. Pada contoh [[fig:sangrai]], 20 kg green bean arabika disangrai dan menghasilkan 16,40 kg roast bean (rendemen 82%); green bean dipotong dari batch tertua dan hasilnya menjadi batch roast baru.

!fig sangrai | screenshots/11-produksi-sangrai.png | Tahap sangrai: konversi rendemen dan batch bahan yang dipotong secara FIFO

### 4.2.3 Penjualan dan Stok per Batch

Pada menu Penjualan ([[fig:penjualan]]), kasir menjual 4 bungkus bubuk liberika 200 g. Sistem memotong 1 bungkus dari batch tertua sampai habis dan 3 bungkus dari batch berikutnya, lalu menampilkan kedua batch tersebut pada detail transaksi. Menu Stok & Batch ([[fig:stok]]) menampilkan urutan FIFO dengan kolom masuk, terpakai, sisa, dan tanggal kedaluwarsa, serta riwayat mutasi per batch beserta nomor faktur.

!fig penjualan | screenshots/18-kasir-penjualan-fifo.png | Transaksi penjualan dengan detail batch yang dipotong secara FIFO

!fig stok | screenshots/19-kasir-stok-batch.png | Stok & Batch: kolom Terpakai, Sisa, dan riwayat mutasi per batch

### 4.2.4 Peramalan, Rekomendasi, Pemasok, dan Laporan

Menu Peramalan menampilkan tabel SMA-4, nilai MAPE beserta kategori Lewis, grafik aktual terhadap ramalan, dan bagian lipat Penjelasan istilah ([[fig:peramalan]]). Menu Rekomendasi menampilkan empat belas langkah perhitungan, masing-masing dengan satu kalimat penjelasan, rumus, dan angka ([[fig:rekomendasi]]). Menu Pemasok menampilkan persentase biji cacat, ketepatan waktu kirim, tren harga, dan lead time setiap pemasok. Menu Laporan menyediakan tiga laporan (stok, penjualan, dan rekomendasi) yang dapat diekspor CSV atau dicetak sebagai PDF. Tangkapan layar menu lainnya, termasuk tampilan ponsel, terdapat di Lampiran.

!fig peramalan | screenshots/03-owner-peramalan-sma4.png | Menu Peramalan: tabel SMA-4, MAPE 6,0025%, dan grafik aktual terhadap ramalan

## 4.3 Hasil Peramalan

Hasil peramalan SMA-4 pada SKU acuan ditunjukkan pada [[tab:sma]] {{cek: data asli catatan pemilik atau ilustrasi}}. Ramalan pertama F(5) = (20 + 18 + 21 + 19) / 4 = 19,50 kg, dan ramalan minggu ke-9 yang belum memiliki data aktual adalah F(9) = (22 + 20 + 19 + 21) / 4 = 20,50 kg.

!tab sma | Penerapan SMA-4 pada roast bean arabika kemasan 200 g (kg)
| Minggu | Aktual | Ramalan SMA-4 | Selisih absolut | Error (%) |
|---|---|---|---|---|
| 1–4 | 20; 18; 21; 19 | – | – | – |
| 5 | 22 | 19,50 | 2,50 | 11,36 |
| 6 | 20 | 20,00 | 0,00 | 0,00 |
| 7 | 19 | 20,50 | 1,50 | 7,89 |
| 8 | 21 | 20,00 | 1,00 | 4,76 |
| 9 | ? | 20,50 | – | – |

Dari [[tab:sma]], MAPE = (1/4) × (11,36 + 0,00 + 7,89 + 4,76) = 6,0025%. Artinya, rata-rata ramalan meleset sekitar 6% dari permintaan aktual, dan nilai di bawah 10% termasuk kategori sangat akurat menurut Lewis (1982). Error per minggu dibulatkan dua desimal sebelum dirata-rata, sama dengan proposal. Unit test memastikan sistem menghasilkan F5–F9 dan MAPE yang persis sama dengan perhitungan manual.

## 4.4 Hasil Rekomendasi

Dengan memakai deret [[tab:sma]] saja, pada awal minggu (belum ada penjualan), stok contoh roast bean 5 kg dan green bean 10 kg, serta lead time pemasok 7 hari, perhitungan rekomendasi ditunjukkan pada [[tab:rekom]].

!tab rekom | Contoh perhitungan rekomendasi sangrai dan pembelian
| Langkah | Perhitungan | Hasil |
|---|---|---|
| Ramalan minggu ke-9 | F(9) | 20,50 kg |
| Simpangan baku 8 minggu | σ(20, 18, 21, 19, 22, 20, 19, 21) | 1,309 kg |
| Safety stock roast | 1,65 × 1,309 × √1 | 2,16 kg |
| Reorder point roast | 20,00 × 1 + 2,16 | 22,16 kg |
| Roast bean disangrai | 20,50 + 2,16 − 5 | 17,66 kg |
| Green bean untuk sangrai | 17,66 ÷ 0,82 ÷ 0,96 | 22,43 kg |
| Simpangan baku green mentah | 1,309 ÷ 0,82 ÷ 0,96 | 1,663 kg |
| Safety stock green | 1,65 × 1,663 × √(7 ÷ 7) | 2,74 kg |
| Green bean dibeli | 22,43 + 2,74 − 10 | 15,18 kg |

Di sistem, perhitungan yang sama dijalankan per jenis kopi dari seluruh SKU roast dan bubuk jenis tersebut dengan stok aktual. Pada data contoh saat pengambilan gambar (4 Desember 2026), sisa kebutuhan arabika minggu itu 25,43 kg, safety stock roast 4,16 kg, dan stok roast setara 17,04 kg, sehingga perlu disangrai 12,55 kg (setara 15,94 kg green mentah). Stok green bean 165,63 kg masih mencukupi termasuk safety stock green 4,47 kg, sehingga pembelian bernilai 0 kg dan sistem menyarankan pesan berikutnya paling lambat 11 Desember 2026 ([[fig:rekomendasi]]).

!fig rekomendasi | screenshots/04-owner-rekomendasi.png | Menu Rekomendasi: empat belas langkah perhitungan sampai kilogram sangrai, kilogram pembelian, dan tanggal beli paling lambat

## 4.5 Pengujian

### 4.5.1 Unit Test

Logika domain diuji dengan 43 unit test (Vitest) yang dikelompokkan seperti pada [[tab:unit]].

!tab unit | Kelompok unit test
| Kelompok | Yang diperiksa |
|---|---|
| SMA-4 Tabel 2 proposal | F5–F9 dan MAPE 6,0025% persis sama dengan perhitungan manual |
| Akurasi MAPE | Hanya MAPE; minggu aktual nol tidak ikut; kategori Lewis |
| Alokasi FIFO | Batch tertua dipotong lebih dulu; stok kurang ditolak |
| Konversi rendemen | Sangrai 82%, sortasi 4%, susut giling 1% |
| Rumus rekomendasi | Safety stock, reorder point, kg sangrai dan beli tidak pernah negatif |
| Operasi ujung ke ujung | Terima, sortasi, sangrai, giling, kemas, jual dengan stok yang konsisten |
| Penjualan kasir | Batch berkurang FIFO dan terlihat di Stok & Batch |
| Data contoh | Stok setiap batch sama dengan jumlah mutasinya; Tabel 2 ada di data contoh |
| Data contoh basi | Data minggu lalu dibuat ulang otomatis |
| Minggu berjalan | Penjualan minggu ini tidak dihitung dua kali |
| Kedaluwarsa | Batch giling/kemas mengikuti kedaluwarsa bahan asal; FIFO melewati batch kedaluwarsa |
| Lead time terpisah | SS/ROP green bean dan tanggal beli paling lambat dari lead time pemasok |
| Validasi | Nilai Pengaturan dan z di luar batas ditolak; opname janggal minta konfirmasi; peran tidak dikenal ditolak |
| Stok kemasan | Pouch bertambah saat diterima, berkurang saat kemas, kemas ditolak bila habis |
| Penyimpanan | Penyimpanan yang lebih lama tidak menimpa salinan yang lebih baru |

### 4.5.2 Tes End-to-End

Alur pengguna diuji dengan 17 skenario end-to-end (Playwright) yang masing-masing dijalankan pada lebar layar 1440 px dan 390 px, sehingga terdapat 34 tes. Skenarionya ditunjukkan pada [[tab:e2e]].

!tab e2e | Skenario tes end-to-end
| No | Skenario | Hasil yang diharapkan |
|---|---|---|
| 1 | Terima → sortasi → sangrai → kemas → jual → peramalan → rekomendasi | Seluruh alur berjalan dan stok konsisten |
| 2 | Kasir membuka Peramalan | Akses ditolak, dialihkan ke Dashboard |
| 3 | Reset data demo | Data contoh dibuat ulang |
| 4 | Penjualan kasir | Batch tertua dipotong dan terlihat di Stok & Batch, juga di tab lain |
| 5 | Data contoh dari minggu sebelumnya | Dibuat ulang dengan pemberitahuan; Tabel 2 tetap benar |
| 6 | Batch dikemas dari roast lama | Mengikuti kedaluwarsa bahan, dilewati FIFO, ditandai perlu dibuang |
| 7 | SKU dengan MAPE ≥ 10% | Hanya muncul catatan metode adaptif; Laporan berisi 3 laporan |
| 8 | Pengaturan di luar batas | Ditolak; mengosongkan z tidak menyimpan 0 |
| 9 | Lead time pemasok | Menentukan tanggal beli paling lambat; staf produksi melihat z terkunci |
| 10 | Ponsel 390 px | Kolom Sisa dan Terpakai terlihat tanpa menggulir |
| 11 | Stock opname jauh dari stok sistem | Meminta konfirmasi; batal tidak mengubah stok |
| 12 | Pouch kemasan | Diterima per ukuran dan dipakai saat kemas |
| 13 | Simpan setelah tab lain menyimpan versi baru | Ditolak, tidak menimpa |
| 14 | Font dan pemuatan awal | Font dari aplikasi sendiri; pustaka grafik tidak dimuat di awal |
| 15 | Header keamanan | Dikirim, dan aplikasi berjalan tanpa pelanggaran CSP |
| 16 | Aksesibilitas formulir | Setiap kolom berlabel dan setiap kontrol minimal 24 px |
| 17 | Peran tidak dikenal di penyimpanan | Dianggap belum login, bukan menu kosong |

Seluruh 43 unit test dan 34 tes end-to-end dijalankan otomatis melalui GitHub Actions setiap ada perubahan kode, dan seluruhnya lulus pada versi yang dipakai dalam laporan ini (master 5bab23a, 4 Desember 2026).

### 4.5.3 Pengujian Penerimaan

Kesesuaian sistem dengan kebutuhan fungsional dinilai dengan memetakan setiap user story ke bukti pengujian, seperti pada [[tab:penerimaan]].

!tab penerimaan | Pemetaan user story ke bukti pengujian
| User story | Bukti | Status |
|---|---|---|
| US-01 Login peran | Tes e2e 2 dan 17 | Sesuai |
| US-02 Dashboard | [[fig:dashboard]] | Sesuai |
| US-03 Penerimaan | Tes e2e 1 dan 12 | Sesuai |
| US-04 Sortasi, US-05 Sangrai, US-06 Giling dan kemas | Unit test operasi; tes e2e 1 dan 6; [[fig:sangrai]] | Sesuai |
| US-07 Penjualan FIFO | Unit test FIFO; tes e2e 4; [[fig:penjualan]] | Sesuai |
| US-08 Stok & Batch | Tes e2e 4, 10, dan 11; [[fig:stok]] | Sesuai |
| US-09 Peramalan | Unit test SMA-4 dan MAPE; tes e2e 5 dan 7; [[fig:peramalan]] | Sesuai |
| US-10 Rekomendasi | Unit test rekomendasi dan lead time; tes e2e 9; [[fig:rekomendasi]] | Sesuai |
| US-11 Pemasok | Tes e2e 9; Lampiran | Sesuai |
| US-12 Laporan | Tes e2e 7; Lampiran | Sesuai |
| US-13 Pengaturan dan reset | Tes e2e 3 dan 8 | Sesuai |

Metrik operasional pada [[tab:metrik]], seperti selisih stok saat opname dan waktu catat transaksi, baru dapat diukur setelah sistem dipakai dengan data operasional nyata.

## 4.6 Pembahasan

Hasil pertama adalah tersedianya satu sumber data persediaan. Masalah yang dialami objek kajian, yaitu stok yang tidak akurat karena pencatatan manual, sejalan dengan temuan pada usaha kopi lain (Aprila et al., 2024; Djawa & Palandeng, 2024) dan UKM percetakan (Afrizal et al., 2025). Dengan memotong stok saat transaksi terjadi, sistem menjawab kebutuhan visibilitas dan akurasi data yang disebut sebagai penentu kinerja rantai pasok kopi Indonesia (Azis & Irjayanti, 2024). Arus informasi dari hilir (penjualan) kini mengalir balik ke keputusan di hulu (pengadaan), sehingga putusnya umpan balik pada [[fig:rantaipasok]] tertutup.

Hasil kedua adalah FIFO yang konsisten dan dapat dibuktikan. Berbeda dengan sistem FIFO yang mencatat persediaan pada tingkat barang (Fernandes & Arifin, 2020; Susilawati & Farlina, 2021), sistem ini menerapkan FIFO pada setiap tahap yang memakai bahan dan menampilkan batch yang dipotong pada struk serta riwayat per batch. Bagi kopi sangrai yang umur simpannya pendek, hal ini menekan risiko produk menua di gudang, sejalan dengan tujuan FEFO pada persediaan yang memiliki kedaluwarsa (Agil & Triase, 2023; Samsul et al., 2023). Batch yang sudah lewat kedaluwarsa dilewati dan ditandai perlu dibuang, sehingga tidak ikut terjual atau terhitung sebagai stok.

Hasil ketiga menyangkut peramalan. MAPE 6,0025% menunjukkan SMA-4 cukup untuk pola permintaan yang relatif stabil, sejalan dengan pemakaian moving average pada permintaan stasioner (Anshori & Widyaningrum, 2022) dan peramalan di UMKM (Marlina & Amri, 2024). Kesederhanaan SMA-4 penting bagi pemilik usaha mikro karena hasilnya dapat diperiksa ulang dengan hitungan tangan. Meskipun demikian, evaluasi hanya mencakup empat minggu, dan MAPE memiliki keterbatasan bila permintaan mendekati nol (Hyndman & Koehler, 2006), misalnya pada SKU yang jarang laku. Bila pola permintaan berubah dan MAPE bulanan melebihi 10%, metode adaptif seperti exponential smoothing (Gardner, 2006) dapat dipertimbangkan.

Hasil keempat adalah keterkaitan langsung antara ramalan dan keputusan. Penelitian peramalan penjualan kopi umumnya berhenti pada angka ramalan (Wati et al., 2024), sedangkan sistem ini meneruskannya menjadi kilogram sangrai dan pembelian dengan memperhitungkan safety stock, reorder point, rendemen sangrai, dan susut sortasi, dengan safety stock dan reorder point terpisah untuk roast bean (lead time sangrai) dan green bean (lead time pemasok) serta tanggal beli paling lambat. Pendekatan ini mirip dengan penggabungan peramalan dan reorder point pada persediaan suku cadang (Suhendra et al., 2021). Penerapan berbasis PWA tanpa server fisik membuat sistem terjangkau bagi usaha mikro dan dapat dipakai dari ponsel (Muawwal, 2024; Nugraha et al., 2026), sejalan dengan temuan bahwa digitalisasi menjadi pengungkit kinerja rantai pasok (Ning & Yao, 2023; Tseng et al., 2025).

## 4.7 Keterbatasan

1. Data versi demo tersimpan di peramban masing-masing pengguna, sehingga tidak tersinkron antarperangkat atau antarpengguna, dan hilang bila data situs dihapus.
2. Evaluasi akurasi masih memakai data contoh; uji pada data operasional nyata selama beberapa bulan masih diperlukan.
3. Login belum memakai kata sandi.
4. Rekomendasi dibuat per jenis kopi dalam kilogram, belum dipecah menjadi rencana kemas per SKU.

# BAB V PENUTUP

## 5.1 Kesimpulan

1. Sistem informasi persediaan berbasis web yang dibangun mencatat setiap penerimaan dan hasil produksi sebagai batch, dan menerapkan FIFO otomatis pada sangrai, giling, kemas, dan penjualan dengan melewati batch yang sudah kedaluwarsa. Batch yang dipotong terlihat pada struk dan riwayat per batch.
2. Peramalan SMA-4 pada SKU acuan menghasilkan ramalan 20,50 kg untuk minggu berikutnya dengan MAPE 6,0025%, yang tergolong sangat akurat menurut kriteria Lewis (1982).
3. Ramalan diubah menjadi rekomendasi kilogram sangrai dan pembelian green bean melalui safety stock dan reorder point yang dihitung terpisah untuk roast bean dan green bean, beserta tanggal beli paling lambat. Dengan demikian sistem menutup putusnya arus informasi antara penjualan dan pengadaan.

## 5.2 Saran

1. Notifikasi otomatis ke ponsel pemilik saat stok melewati reorder point atau batch mendekati kedaluwarsa, melengkapi peringatan yang kini tampil di dashboard.
2. Peramalan adaptif dengan weighted moving average atau exponential smoothing bila MAPE bulanan melebihi 10%.
3. Portal pemesanan mandiri bagi kafe langganan untuk cek stok dan pre-order.
4. Modul evaluasi pemasok yang lebih lengkap, dengan skor dan peringkat dari biji cacat, harga, dan ketepatan waktu.
5. Basis data awan dengan autentikasi pengguna, serta uji akurasi pada data operasional nyata.

# DAFTAR PUSTAKA

!refs

# LAMPIRAN

## Lampiran A. Tangkapan Layar Aplikasi

Tangkapan layar diambil dari https://scm.tiyoouw.app pada 4 Desember 2026 dengan data contoh (tanpa data pribadi), pada lebar layar 1440 px (desktop) dan 390 px (ponsel).

!shots

## Lampiran B. Akses Aplikasi

Aplikasi demo dapat dibuka di https://scm.tiyoouw.app. Pilih salah satu peran (Owner, Staf Produksi/Gudang, atau Kasir) di halaman login. Data contoh dapat dikembalikan ke kondisi awal dengan tombol Reset data demo.
