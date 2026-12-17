---
title: "Contekan Materi SCM"
subtitle: "Rangkuman semua materi kuliah Supply Chain Management di folder Drive, dengan sambungan ke Dopy SCM"
---

**Cara pakai.** Satu bagian = satu file materi, urut pertemuan. Tiap topik ada baris **Di Dopy:**, yang menyambungkan materi ke Dopy Coffee Roastery / aplikasi Dopy SCM, atau bilang terus terang *tidak dipakai di Dopy*.

**Tanda.**
- **(tambahan)**: penjelasan di luar isi slide.
- **{{cek}}**: belum pasti, perlu dipastikan kelompok.
- Fakta Dopy diambil dari `docs/PRD.md`, `docs/SISTEM-LENGKAP.md`, `tugas-akhir/laporan-draft.md`, `tugas-akhir/jurnal-perbaikan.md`, dan `tugas-akhir/bahan-tanya-jawab.md`.
- **Angka penjualan di aplikasi demo adalah data contoh (rekaan), bukan data riil Dopy.**

**Sumber:** folder Drive kuliah SCM (9 file, dibaca 17 Des 2026, semua terbaca).

| # | File di Drive | Dosen (sesuai slide judul) | Isi pokok |
|---|---|---|---|
| 1 | `Konsep Dasar SCM.pptx` | Karina Nine Amalia | Definisi, komponen, 3 arus, keputusan SCM, peran TI |
| 2 | `Materi 2 Silo dan Sistem Integrasi Dalam SCM.pptx` | Karina Nine Amalia | Silo, integrasi, bullwhip, lead time, variabilitas |
| 4 | `4 Permasalahan umum SCM  Bullwhip Effect lead time bottleneck.pptx` | Tri Agustina Nugrahani | Bullwhip (penyebab, penanggulangan), lead time, bottleneck |
| 5 | `5. pengelolaan permintaan dan perencanaan produksi.pptx` | Tri Agustina Nugrahani | Peramalan, demand management, perencanaan agregat, ETO/MTO/ATO/MTS, CPFR |
| 7 | `Materi SCM Minggu ke 7 Pengelolaan Persediaan pada Suppy Chain.pptx` | Karina Nine Amalia | Jenis persediaan, biaya, EOQ, ROP, JIT, VMI, Q/P-system, ABC |
| – | `Manajemen Transportasi dan Distribusi .pptx` | Karina Nine Amalia | Moda, TMS, KPI (OTIF), saluran & jaringan distribusi |
| 10 | `10 Manajemen Pengadaan.pptx` | (tidak tertulis) | Tugas pengadaan, pembelian rutin vs tender, kriteria supplier, e-procurement |
| 11 | `11 Supply Chain Strategy Lean, Agile, Resilient, dan Green SCM.pptx` | Tri Agustina Nugrahani | Lean, agile, green, rantai pasok berkelanjutan |
| – | `Template Jurnal Sinta 4.pdf` | – | Bukan materi kuliah: template artikel jurnal (JIIP) |

> Nomor = nomor di nama file. File Transportasi tidak bernomor. Tidak ada file untuk pertemuan 3, 6, 8, dan 9 di folder ini.

---

# 1. Konsep Dasar SCM
*Sumber: `Konsep Dasar SCM.pptx` (20 slide). Slide 2 membuka dengan pertanyaan "Bagaimana sebuah secangkir kopi bisa sampai ke tangan Anda?" (farmer → processing plant → distributor → café → consumer).*

### 1.1 Definisi
- **Rantai pasok (supply chain):** berbagai **aktor** yang terlibat langsung maupun tidak langsung dalam **memenuhi permintaan konsumen**. Mencakup semua aktivitas **aliran dan transformasi barang** dari **bahan baku sampai pengguna akhir (end user)**.
- Urutan aktor: **Supplier → Manufacturer → Distributor → Retailer → Customer** (upstream → downstream).
- **SCM:** serangkaian kegiatan **koordinasi, penjadwalan, dan pengendalian** terhadap **pengadaan, produksi, persediaan, dan pengiriman** produk/jasa ke pelanggan. Secara fisik, SCM mengonversi bahan baku jadi produk jadi lalu mengantarkannya ke konsumen akhir.
- **Tujuan:** **mencocokkan supply dan demand** sehingga menghasilkan profit. Rumus di slide: **right product + right price + right store + right quantity + right customer + right time = higher profits**.
- Contoh di slide: perusahaan **biskuit kaleng**. Penghasil gandum, tebu, garam, minyak, telur, dan aluminium → pabrik terigu, gula, garam, mentega, dan kaleng → distributor masing-masing → pabrik biskuit → distributor biskuit → supermarket → konsumen akhir.

**Di Dopy:** rantai pasoknya **pemasok green bean (arabika, robusta, liberika) + pemasok kemasan → Dopy (gudang, sortasi, sangrai, giling, kemas) → kafe langganan (B2B) dan konsumen akhir**. Dopy menjual langsung, tanpa distributor atau ritel perantara.

### 1.2 Komponen SCM (Turban, 2004)

| Komponen | Isi | Aktivitas utama |
|---|---|---|
| **Upstream supply chain** | Perusahaan mendapatkan bahan baku dari supplier luar | **Pengadaan** |
| **Internal supply chain** | Bahan baku diubah jadi produk jadi (semua proses *in-house*) | **Manajemen produksi, pabrikasi, pengendalian persediaan** |
| **Downstream supply chain** | Pengiriman produk ke pelanggan akhir | **Distribusi, transportasi, pergudangan, after-sale service** |

Ilustrasi di slide memakai rantai minyak: upstream (*wellhead*), midstream (transport, services), downstream (*refining, wholesale, retail*). Internal supply chain: **purchasing → production → distribution**.

**Di Dopy:**
- Upstream = **penerimaan green bean dan kemasan** (menu Penerimaan, Pemasok).
- Internal = **sortasi → sangrai → giling → kemas** (menu Produksi, Stok & Batch).
- Downstream = **penjualan** (menu Penjualan). Tidak ada pengiriman, karena produk diambil sendiri.

### 1.3 Area cakupan / fungsi manajemen rantai pasok

| Bagian | Cakupan kegiatan |
|---|---|
| **Pengembangan produk** | Riset pasar, merancang produk baru, melibatkan supplier dalam perancangan |
| **Pengadaan** | Memilih dan mengevaluasi supplier, membeli bahan baku/komponen, memonitor *supply risk*, membina hubungan dengan supplier |
| **Perencanaan & pengendalian** | *Demand planning*, peramalan permintaan, perencanaan kapasitas, produksi, dan persediaan |
| **Produksi** | Eksekusi produksi, pengendalian kualitas |
| **Distribusi** | Perencanaan jaringan distribusi, penjadwalan pengiriman, hubungan dengan jasa pengiriman, memonitor *service level* di pusat distribusi |

**Di Dopy:**
- Yang didukung aplikasi: **pengadaan** (penerimaan, kinerja pemasok), **perencanaan & pengendalian** (peramalan SMA-4, rekomendasi, stok), dan **produksi** (sortasi, sangrai, giling, kemas).
- Pengembangan produk dan distribusi tidak dipakai di Dopy SCM.

### 1.4 Tiga aliran yang dikelola

| Aliran | Ke hilir (supplier → toko) | Ke hulu (toko → supplier) |
|---|---|---|
| **Material / produk** | Bahan baku, komponen, produk jadi | Retur, *recycle*, *repair* |
| **Informasi** | Kapasitas, status pengiriman, *quotation* | Order, ramalan, RFQ/RFP |
| **Finansial / keuangan** | Invoice, term pembayaran | Pembayaran |

Rantai di slide: Supplier tier 2 → Supplier tier 1 → Manufacturer → Distributor → Ritel/Toko.

**Di Dopy:**
- **Material:** pemasok → gudang → produksi → kemas → pelanggan.
- **Keuangan:** berlawanan arah, dari pelanggan → kas usaha → pemasok.
- **Informasi:** pesanan, stok, ramalan, dan rekomendasi. Arus ini yang dulu **putus** (tersebar di WhatsApp, buku, dan spreadsheet), dan sekarang dipusatkan di satu aplikasi.

### 1.5 Sistem informasi & keputusan dalam SCM
- **Aliran dalam perusahaan** (Mahadevan, 2015): *purchasing, planning, stores, factory, production, warehouse, sales* → *distributors, retailers, customer*. Ada **information flow** (garis putus) dan **material flow**.
- **Lima keputusan (driver) SCM:**
  1. **Production**: apa, bagaimana, dan kapan diproduksi.
  2. **Inventory**: berapa diproduksi dan disimpan.
  3. **Location**: di mana aktivitas paling baik dilakukan.
  4. **Transportation**: bagaimana dan kapan produk dipindahkan.
  5. **Information**: dasar untuk keempat keputusan lain.
- Kuncinya adalah **responsiveness vs efficiency**: kombinasi yang tepat menaikkan throughput sambil menekan persediaan dan biaya operasi.

**Di Dopy:**
- **Production:** rekomendasi kg sangrai.
- **Inventory:** stok per batch, safety stock, dan ROP.
- **Information:** data penjualan → ramalan → rekomendasi.
- *Location* dan *transportation* tidak dipakai di Dopy.

### 1.6 Peran teknologi informasi pada SCM
- **Tujuan TI:**
  - mengumpulkan informasi tiap produk dari produksi sampai pengiriman, sehingga **visibilitas lengkap** bagi semua pihak;
  - akses seluruh data lewat **single point of contact**;
  - menganalisis dan merencanakan berdasarkan informasi seluruh rantai.
- **Electronic procurement:** misalnya **e-Auction** (lelang elektronik). Pembeli mengundang beberapa calon supplier untuk menawar harga dengan spesifikasi, jumlah, dan waktu tertentu, dan **harga terendah menang**. Model ini mendukung hubungan jangka pendek.
- **Electronic fulfillment** (*fulfillment* = pemenuhan pesanan pelanggan):
  - menerima order lewat email atau web;
  - manajemen gudang (pengendalian persediaan dan administrasi);
  - komunikasi status pesanan;
  - **reverse logistics** (pengembalian produk).

**Di Dopy:**
- Aplikasi Dopy SCM adalah **single point of contact** data stok. Owner, staf produksi/gudang, dan kasir melihat data yang sama.
- E-procurement/e-auction tidak dipakai di Dopy.
- Pemesanan online oleh kafe juga belum ada: portal *self-order* B2B baru masuk rencana pengembangan.

---

# 2. Silo dan Sistem Integrasi dalam SCM
*Sumber: `Materi 2 Silo dan Sistem Integrasi Dalam SCM.pptx` (18 slide).*

### 2.1 Organizational silo
- **Mentalitas silo:** departemen atau sektor **tertutup / tidak mau berbagi informasi** dengan departemen lain di perusahaan yang sama. Akibatnya efisiensi turun, moral turun, dan produktivitas bisa mati.
- **Silo dalam SCM:** divisi bekerja terpisah **tanpa komunikasi, koordinasi, kolaborasi**. Aliran informasi terhambat, proses melambat, dan efisiensi rantai pasok turun.
- Contoh di slide:

| Silo | Situasi | Dampak |
|---|---|---|
| Produksi ↔ Penjualan | Penjualan menaikkan promosi, produksi tidak diberi tahu | **Stockout**, misalnya ritel kehabisan produk populer saat *flash sale* |
| QC ↔ Distribusi | QC menemukan produk gagal uji, info tidak diteruskan | Produk cacat terkirim, komplain, reputasi rusak |

- **Cara menghindari silo** (slide 5–6):

| Cara | Isi | Manfaat |
|---|---|---|
| **Integrasi sistem informasi** | ERP / SCM software agar semua divisi akses data *real-time* | Kurangi miskomunikasi, keputusan lebih cepat |
| **Komunikasi lintas divisi** | Rapat koordinasi rutin (produksi, pemasaran, logistik, keuangan, manajemen) | Satukan persepsi, sinkronkan strategi |
| **KPI lintas fungsi** | KPI yang melibatkan beberapa departemen (kecepatan kirim, kepuasan pelanggan) | Tujuan bersama |
| **Budaya kolaboratif** | "One team, one goal" lewat pelatihan, workshop, penghargaan | Kurangi ego sektoral |
| **Tim lintas divisi** | Untuk proyek strategis (produk baru, ekspansi) | Paham kebutuhan bersama |
| **Kepemimpinan** | Pemimpin jadi *role model* transparansi & akuntabilitas | Rasa kepemilikan bersama |

**Di Dopy:**
- Masalah no. 4 Dopy ("**informasi tersebar** di WhatsApp, buku, spreadsheet") adalah gejala silo informasi.
- Solusi yang dipakai adalah **integrasi sistem informasi**: satu aplikasi, tiga peran, satu sumber data stok.

### 2.2 Sistem integrasi dalam SCM
- **Definisi:** pendekatan yang **menyatukan semua elemen** rantai pasok (pemasok, produsen, distributor, konsumen) agar berbagi informasi, berkoordinasi, dan berkolaborasi. Tujuannya alur kerja yang **efisien, responsif, dan transparan**.
- **Empat integrasi** (gambar slide 7): **information, processes, technology, finance & contracts**.

**Di Dopy:**
- Integrasi **informasi dan proses** di dalam Dopy: penjualan otomatis memotong stok, lalu masuk ke peramalan dan rekomendasi.
- Integrasi dengan pemasok atau kafe (antarperusahaan) belum ada.

### 2.3 Bullwhip effect (versi materi 2)
- **Definisi:** fluktuasi kecil permintaan konsumen di ritel **makin membesar saat bergerak ke hulu** (distributor → produsen → pemasok bahan baku). Akibatnya permintaan dan persediaan tidak seimbang di tiap level.
- **Ilustrasi angka:**
  - konsumen naik **5%**;
  - retailer memesan ke distributor **+10%**;
  - distributor ke produsen **+20%**;
  - produsen ke pemasok **+30%**.

  Hasilnya overstock, pemborosan, dan kerugian.
- **Contoh gambar:** permintaan viral **dalgona coffee** (atau obat flu) membuat pesanan retailer **+100%**, distributor **+200%**, dan produsen **+300%**.
- **Penyebab:**
  1. kurang komunikasi dan transparansi, serta *overreacting* (panik stok habis);
  2. **lead time panjang**;
  3. **batch ordering** (pesan besar sekaligus karena efisiensi atau promo);
  4. perubahan harga/promosi besar yang membuat permintaan **melonjak secara artifisial**.

**Di Dopy:** bullwhip **tidak diukur** di Dopy.
- Rantai Dopy pendek: Dopy langsung ke pelanggan, tanpa distributor.
- Penyebab no. 3 (batch ordering) mirip masalah Dopy, yaitu **green bean dibeli borongan tanpa hitungan**.
- Sistem menahannya dengan **rekomendasi beli berbasis ramalan dari data penjualan nyata**.

### 2.4 Lead time (versi materi 2)
- **Definisi:** waktu total dari proses dimulai sampai selesai. Dalam SCM biasanya **dari pemesanan sampai barang/jasa diterima**.
- **Jenis lead time:**

| Jenis | Arti |
|---|---|
| **Procurement lead time** | Pengajuan pembelian ke pemasok → bahan diterima di gudang |
| **Production lead time** | Waktu mengubah bahan baku jadi produk jadi |
| **Delivery lead time** | Waktu mengirim produk ke pelanggan |
| **Total lead time** | Pesanan dibuat → produk diterima konsumen akhir |

- **Faktor:** jarak dan kecepatan transportasi, birokrasi rumit, kapasitas atau kendala mesin, kesiapan stok bahan baku, efisiensi koordinasi.
- **Dampak:** pemenuhan permintaan lambat, **biaya simpan naik**, dan **risiko bullwhip naik** (karena orang memesan berlebih).

**Di Dopy:** ada dua lead time di sistem.
- **Lead time pemasok** (*procurement*): arabika 5, robusta 3, dan liberika 7 hari di data pemasok aplikasi {{cek: angka riil pemasok atau nilai contoh}}.
- **Lead time sangrai** (*production*): bawaan 1 minggu, bisa diubah Owner.
- *Delivery lead time* tidak dipakai di Dopy (produk diambil sendiri).

### 2.5 Variabilitas
- **Definisi:** ketidakpastian / perubahan tidak konsisten dalam aliran barang, informasi, atau permintaan di sepanjang rantai pasok. Bisa terjadi di pemasok, produsen, distributor, atau retailer, dan berdampak ke efisiensi dan biaya.
- **Lima bentuk:**
  1. **Permintaan**: tren mendadak, musim, daya beli.
  2. **Lead time**: waktu kirim tidak konsisten.
  3. **Produksi**: masalah teknis, kekurangan bahan, keterbatasan kapasitas.
  4. **Transportasi**: cuaca, macet, kebijakan logistik.
  5. **Informasi**: data tidak akurat atau terlambat.
- **Contoh:**
  - industri makanan: tren kuliner viral (variabilitas permintaan);
  - farmasi: lead time tidak konsisten akibat regulasi atau keterlambatan bahan.

**Di Dopy:**
- Variabilitas permintaan diukur dengan **σ (simpangan baku penjualan mingguan)**.
- σ itu dipakai di rumus **safety stock**: SS = z × σ × √LT.

---

# 3. Permasalahan Umum SCM: Bullwhip, Lead Time, Bottleneck
*Sumber: `4 Permasalahan umum SCM  Bullwhip Effect lead time bottleneck.pptx` (24 slide).*

### 3.1 Gambaran masalah
SCM mengelola aliran **barang, informasi, dan keuangan** dari pemasok ke konsumen. Ada tiga masalah umum:
- **Bullwhip effect**: distorsi permintaan yang makin besar di sepanjang rantai, dipicu **ketidakakuratan informasi permintaan**.
- **Lead time** yang panjang dan tidak konsisten, sehingga distribusi terlambat dan perencanaan persediaan sulit.
- **Bottleneck**: titik hambatan di produksi atau distribusi yang memperlambat seluruh aliran.

### 3.2 Bullwhip effect
- **Definisi:** fluktuasi permintaan kecil di konsumen menyebabkan fluktuasi yang makin besar di distributor, produsen, sampai pemasok.
- **Alur:** permintaan naik → distributor pesan lebih banyak → produsen menaikkan produksi berlebihan → **kelebihan stok**.
- **Penyebab** (Lee dkk. 1997; Sterman 2000):

| Perilaku (behavioral) | Operasional |
|---|---|
| Penyalahgunaan kebijakan stok dasar | Pemrosesan permintaan dependen (permintaan tidak transparan → distorsi informasi) |
| Salah persepsi umpan balik dan penundaan waktu | Ketidakkonsistenan lead time |
| Pemesanan panik setelah permintaan tak terpenuhi | Sinkronisasi ukuran lot/pesanan |
| Risiko dari rasionalitas terbatas pemain lain | Diskon kuantitas |
| | Promosi dagang dan pembelian ke depan (*forward buying*) |
| | Antisipasi kelangkaan |

- **Penanggulangan:**
  1. **Koordinasi informasi:**
     - pemesanan otomatis dan pemantauan inventaris;
     - **validasi permintaan lewat data historis pemesanan**;
     - kebijakan kontrol retur dan pembatalan.
  2. **Kurangi variabilitas:** hilangkan promosi, berlakukan **harga tetap**.
  3. **Kurangi lead time:**
     - **EDI** (*Electronic Data Interchange*). Alurnya: buyer buat PO → konversi EDI → kirim → supplier terima → proses → kirim respons.
     - **Cross-docking**: bongkar-muat langsung dari supplier ke kendaraan distribusi tanpa disimpan di gudang.
  4. **Kerja strategis:** pengaturan persediaan dan **berbagi data**.

**Di Dopy:**
- Yang paling nyambung adalah "**validasi permintaan lewat data historis**" dan "**pemantauan inventaris**". Sistem meramal dari penjualan mingguan yang tercatat, lalu dashboard menandai SKU di bawah ROP.
- EDI dan cross-docking tidak dipakai di Dopy.

### 3.3 Lead time
- **Definisi:** waktu dari awal pemesanan sampai barang diterima pemesan, atau sederhananya **waktu tunggu**.

| Sisi | Arti | Istilah |
|---|---|---|
| **Pelanggan** | Dari saat memesan sampai produk diterima | **the order to delivery cycle** |
| **Supplier** | Dari penerimaan pesanan sampai menerima uang tunai (pembayaran) | **the cash to cash cycle** |

- **Order to delivery**, enam proses: pemesanan pelanggan → pencatatan pesanan → pemesanan → pembuatan/penyiapan produk → pengangkutan → pesanan diterima. Setiap proses butuh waktu karena **fluktuasi jumlah pesanan, proses tidak efisien, dan hambatan**.
- **Contoh tabel lead time:**

| Proses | Rata-rata (hari) | Rentang (hari) |
|---|---|---|
| Pemesanan pelanggan | 3 | 1–5 |
| Pencatatan pemesanan | 2 | 1–3 |
| Pemesanan | 5 | 1–9 |
| Pembuatan/penyiapan barang | 3 | 1–5 |
| Pengangkutan | 3 | 1–5 |
| Pesanan diterima pelanggan | 2 | 1–3 |
| **Jumlah lead time** | **18** | **6–30** |

Lead time total = **jumlah lead time tiap proses**: 3+2+5+3+3+2 = 18 hari.
- **Cash to cash cycle** (sisi supplier): pembelian bahan baku → simpan bahan baku → produksi setengah jadi → produksi barang jadi → simpan barang jadi → *in transit* → simpan di induk distribusi → *order to delivery cycle*.
- **Manajemen pipeline:** mengaitkan **manufacturing lead time** dengan **procurement lead time** untuk memenuhi permintaan pasar. Tujuannya biaya lebih rendah, mutu lebih tinggi, lebih fleksibel, dan tanggapan lebih cepat.
- **Elemen waktu pemesanan** dibagi tiga:
  - **Memberi nilai tambah:** negosiasi, negosiasi tarif angkut, membuat barang, angkut ke pelabuhan, pengapalan, angkut ke gudang.
  - **Kurang memberi nilai tambah:** analisis penawaran, penyiapan kontrak, pengepakan, muat barang, cari perusahaan angkut, bongkar di pelabuhan, bea masuk, bongkar peti, hitung barang, buka L/C.
  - **Tidak memberi nilai tambah:** cari sumber pembelian, cari alat angkut, **menunggu** di gudang ekspedisi, gudang pelabuhan, dan pengiriman ke gudang penerima.
- **Strategi:**
  1. **Kurangi waktu tiap elemen**, terutama yang tidak bernilai tambah. Caranya kontrak pembelian jangka panjang, kontrak jangka panjang dengan ekspedisi, dan komunikasi intens.
  2. **Ubah kegiatan berurutan jadi paralel.** Contohnya tanpa L/C (cukup *letter of intent*), dokumen bea masuk diurus selama pengapalan (*just in time customs clearance*), dan kurangi waktu simpan di gudang pelabuhan.
- Gambar slide 17: "**Reducing non-value-adding time improves service and reduces cost**".

**Di Dopy:**
- Lead time pemasok dipakai untuk **safety stock dan ROP green bean**, plus **tanggal beli paling lambat**.
- Analisis elemen nilai tambah dan cash-to-cash cycle tidak dipakai di Dopy.

### 3.4 Bottleneck
- **Definisi:** **titik hambatan / keterbatasan kapasitas** dalam rantai pasok yang membuat aliran barang, informasi, atau layanan **lebih lambat** dibanding proses lain.
- **Bisa terjadi di:**
  - **produksi**: kapasitas mesin terbatas, tenaga kurang;
  - **transportasi**: armada kurang, jadwal padat;
  - **gudang**: ruang terbatas, *picking* lambat;
  - **administrasi**: approval lama.
- **Ciri:**
  1. **penumpukan (backlog)** pesanan yang belum terselesaikan;
  2. **throughput menurun**;
  3. lead time lebih lama;
  4. menjadi **pembatas kecepatan seluruh rantai**.
- **Contoh:**
  - **Masalah:** mesin pengisian botol hanya **5.000 botol/jam**, padahal produksi minuman **8.000 botol/jam**.
  - **Akibat:** produk setengah jadi menumpuk sebelum pengisian. Waktu tunggu naik, biaya simpan naik, dan distribusi terlambat.
- **Dampak:** throughput turun, lead time naik, biaya naik (simpan sementara, lembur), dan risiko produk setengah jadi rusak.
- **Solusi:**
  - upgrade kapasitas mesin;
  - tambah shift di titik bottleneck;
  - **Theory of Constraints (TOC)**: perbaiki titik pembatas dulu, baru optimalkan proses lain;
  - atur ulang jadwal produksi sesuai kapasitas.

**Di Dopy:**
- Masalah no. 2 Dopy ("**kekurangan stok saat ramai karena kapasitas sangrai terbatas**") adalah bottleneck di **sangrai**.
- Sistem **belum memodelkan kapasitas mesin sangrai**. Yang dibantu hanya jadwal: berapa kg disangrai minggu ini.

---

# 4. Pengelolaan Permintaan dan Perencanaan Produksi
*Sumber: `5. pengelolaan permintaan dan perencanaan produksi.pptx` (23 slide). Beberapa slide memakai foto halaman buku "Dasar-Dasar Manajemen Rantai Pasok" / "Supply Chain Management".*

### 4.1 Peramalan permintaan
- **Definisi:** kegiatan **mengestimasi besarnya permintaan** barang/jasa pada **periode** dan **wilayah pemasaran** tertentu. Periodenya bisa harian, mingguan, bulanan, atau tahunan.
- **Tiga dimensi permintaan:** produk, wilayah, dan waktu. Jumlah angka ramalan = **jumlah produk × jumlah subwilayah × jumlah minggu**. Contoh di slide: **1.080 angka ramalan** untuk ramalan mingguan per subwilayah selama 3 bulan.
- Ramalan tidak akurat menimbulkan kelebihan di satu wilayah/periode dan kekurangan di yang lain, sehingga service level turun dan biaya persediaan naik. Akurasi naik dengan:
  - metode yang lebih baik;
  - data yang lebih komprehensif;
  - kolaborasi;
  - tingkat agregasi yang tepat.
- Materi **tidak** memberi rumus peramalan tertentu.

**Di Dopy:**
- Ramalan **mingguan per SKU** (jenis × bentuk × kemasan = **27 SKU**) dengan **SMA-4**, dan akurasinya diukur dengan **MAPE**.
- Rumus SMA dan MAPE **bukan dari materi ini (tambahan)**; lihat bagian 10.

### 4.2 Demand management
- **Definisi:** upaya membuat permintaan **lebih mudah dipenuhi** oleh supply chain, yaitu memastikan profil permintaan **halus (smooth)**. Permintaan tidak langsung dipakai sebagai input. Alurnya **demand forecasting → production planning → production → delivery** (pemenuhan pesanan).
- Permintaan **fluktuatif** butuh **kapasitas lebih besar** daripada permintaan stabil untuk tingkat layanan yang sama.
- **Cara memengaruhi pola permintaan:**
  - promosi;
  - **pricing**;
  - *self management*;
  - penempatan barang;
  - **deal structure**, yaitu persetujuan jual beli (boleh atau tidaknya produk dikembalikan).
- **Tiga cara menangani permintaan fluktuatif:**

| Cara | Isi |
|---|---|
| **Kapasitas** | Ubah kapasitas: tambah/kurangi operator, lembur, subkontrak |
| **Inventory** | Timbun stok saat permintaan rendah, pakai saat tinggi |
| **Backlog / lost sales** | **Backlog**: pesanan masuk tapi belum terpenuhi. Contoh: pesan 1.000 unit, tersedia 600, maka **400 unit backlog** dikirim kemudian. **Lost sales**: stok habis, tidak ada pre-order, pelanggan beli ke pesaing, sehingga penjualan **hilang**. |

Ketiga cara bisa digabung, dan gabungan ini disebut strategi **hybrid**.

**Di Dopy:**
- Dopy memakai cara **inventory** (safety stock).
- Di aplikasi, penjualan **ditolak bila melebihi stok**, jadi **backlog dan lost sales tidak dicatat** (keterbatasan).

### 4.3 Perencanaan agregat
- **Definisi:** perencanaan produksi tingkat operasional untuk menentukan kuantitas bahan dan kebutuhan yang harus disediakan supaya **biaya operasi minimal**. Juga teknik memprediksi penawaran dan permintaan untuk merencanakan jadwal dan anggaran.
- **Pentingnya:**
  - mencapai sasaran finansial;
  - memanfaatkan fasilitas produksi;
  - **kepuasan pelanggan** (lead time berkurang).
- **Langkah:** peramalan permintaan → pengelolaan persediaan → perencanaan agregat (produksi) → proses produksi → distribusi transportasi.
- **Input:**
  1. peramalan permintaan;
  2. sumber daya (tenaga kerja, mesin/kapasitas, fasilitas);
  3. kebijakan (subkontrak, lembur, tingkat persediaan, pemesanan kembali);
  4. biaya (persediaan, pesanan kembali, rekrut/pecat, lembur, perubahan persediaan, subkontrak).
- **Tujuh strategi:**

| # | Strategi | Inti | Plus / minus |
|---|---|---|---|
| 1 | **Mengubah tingkat persediaan** (proaktif) | Timbun stok saat sepi untuk permintaan tinggi nanti; cocok produk musiman | + layanan baik, lead time pendek; − modal kerja, biaya simpan, keusangan |
| 2 | **Memvariasikan tingkat produksi** (**chase strategy**) | Output mengikuti permintaan | + persediaan rendah, utilisasi tenaga tinggi; − kontrol produksi rumit, banyak rekrut, biaya penyesuaian |
| 3 | **Kombinasi (hybrid)** | Campuran variasi persediaan dan tingkat produksi | Biaya lebih rendah, efisien |
| 4 | **Mengubah ukuran tenaga kerja** | Rekrut saat ramai, pecat saat sepi | Tanda manajemen buruk, bisa melanggar hukum |
| 5 | **Variasi jam kerja** | Lembur, tenaga dan fasilitas tetap | Ada batas lembur |
| 6 | **Subkontrak** | Alihkan sebagian produksi ke pihak luar saat puncak | Umum di industri sekarang |
| 7 | **Mempengaruhi permintaan** | Promosi ("beli 1 gratis 1"), diskon akhir pekan | Imbangi penurunan permintaan |

- **Pedoman (8):**
  1. prakiraan yang baik adalah dasar;
  2. unit kapasitas tepat;
  3. cermat pada komponen yang butuh sumber daya tinggi;
  4. tenaga kerja stabil;
  5. kontrol persediaan optimal;
  6. fleksibel;
  7. tanggapi permintaan secara terkendali;
  8. evaluasi berkala.
- **Industri jasa berbeda:**
  1. layanan umumnya tidak bisa disimpan;
  2. permintaan sulit diprediksi;
  3. kapasitas sulit diprediksi karena berbasis manusia;
  4. kapasitas harus ada di tempat dan waktu yang tepat;
  5. **tenaga kerja** jadi sumber daya paling membatasi, tetapi fleksibel (pekerja sementara, lembur).

**Di Dopy:** perencanaan agregat formal tidak dipakai di Dopy. Yang ada adalah rencana sangrai mingguan dari ramalan. Pedoman no. 1 ("prakiraan yang baik adalah dasar") sejalan dengan alur Dopy: ramalan → rekomendasi sangrai.

### 4.4 Strategi produksi (variasi produk × tingkat output)

| Strategi | Mulai produksi | Ciri |
|---|---|---|
| **ETO** (Engineer to Order) | Setelah desain disepakati dengan konsumen | Produk unik; total waktu **paling lama** (sepakat + desain + produksi + kirim) |
| **MTO** (Make to Order) | Setelah pesanan diterima | Bahan mentah terstandar; tanpa waktu desain |
| **ATO** (Assemble to Order) | Setelah pesanan diterima | Rakit dari **komponen standar** (setengah jadi); ramalan untuk komponen |
| **MTS** (Make to Stock) | **Sebelum** konsumen memesan | Ramalan untuk barang jadi; total waktu **sangat pendek** |
| **Mass customization** | Rakit cepat dari pilihan komponen | Contoh: komputer rakitan sesuai permintaan |

Grafik di slide: variasi produk tinggi ke rendah, urut ETO → MTO → (Mass customization) → ATO → MTS, seiring tingkat output naik.

**Di Dopy:** Dopy menyangrai dan mengemas **sebelum** dibeli, lalu menjual dari stok, jadi **paling dekat ke MTS**. Ramalan dibuat untuk produk jadi per SKU. {{cek: apakah ada pesanan khusus kafe yang disangrai setelah dipesan (MTO)}}

### 4.5 CPFR
- **CPFR (Collaborative Planning, Forecasting, and Replenishment):** kerangka **kolaborasi antar mitra** rantai pasok (pemasok, produsen, distributor, retailer) untuk **merencanakan, meramal, dan mengisi ulang stok bersama**. Tujuannya mengurangi masalah akibat **perbedaan ramalan** antar pelaku.
- **Model (4 aktivitas):**
  1. **Strategy & planning**: sepakati rencana produksi, promosi, dan distribusi.
  2. **Demand & supply management**: gabungkan data penjualan historis retailer dan produsen untuk peramalan yang lebih akurat.
  3. **Execution**: jadwal kirim dan replenishment dari forecast bersama.
  4. **Analysis**: monitoring untuk perbaikan.
- **Alur (7 langkah):**
  1. strategi & persetujuan kolaborasi;
  2. perencanaan bisnis bersama;
  3. peramalan permintaan;
  4. identifikasi perbedaan forecast;
  5. rencana pemesanan & produksi;
  6. pengisian ulang stok (*replenishment*);
  7. pengukuran kinerja.

**Di Dopy:** CPFR tidak dipakai di Dopy. Paling dekat adalah rencana **portal self-order kafe langganan** (cek stok, pre-order), dan itu pun belum dibuat.

---

# 5. Pengelolaan Persediaan pada Supply Chain
*Sumber: `Materi SCM Minggu ke 7 Pengelolaan Persediaan pada Suppy Chain.pptx` (32 slide). Ini materi yang paling dekat dengan Dopy SCM.*

### 5.1 Definisi dan peran
- **Persediaan (inventory):** barang/bahan milik perusahaan untuk mendukung operasional (produksi, distribusi, penjualan). Bentuknya **bahan baku, barang setengah jadi (WIP), dan barang jadi**. Persediaan ibarat "**darah**" supply chain.
- **Peran:**
  - menjembatani **ketidakpastian permintaan dan pasokan**;
  - meningkatkan kepuasan pelanggan (tidak pindah ke kompetitor);
  - menopang kelancaran produksi;
  - mengurangi risiko (cadangan saat gangguan).
- Prinsip slide 7: "**Not too much, not too little, just right.**"

### 5.2 Risiko salah kelola

| Risiko | Arti | Dampak | Contoh slide |
|---|---|---|---|
| **Stockout** | Stok habis sebelum pasokan baru datang | **Lost sales**, kepuasan turun, pelanggan pindah | Indomaret kehabisan Indomie saat Ramadan → pelanggan ke Alfamart |
| **Overstock** | Stok terlalu banyak dibanding kebutuhan | **Holding cost** naik, rusak/kedaluwarsa, **modal tertahan** | Retail fashion menyimpan baju musim dingin terlalu lama → diskon besar |
| **Bullwhip effect** | Distorsi permintaan membesar ke hulu | Kelebihan stok di hulu | Pandemi: panic buying masker → produsen kebanjiran stok saat permintaan normal |

- **Sistem informasi** (ERP, WMS, POS) diperlukan supaya stok *real-time* terpantau dari gudang sampai rak. Dengan informasi akurat, stockout, overstock, dan bullwhip bisa diminimalkan.

**Di Dopy:**
- Dua risiko ini persis masalah Dopy: **overstock green bean** (dibeli borongan) dan **stockout saat ramai**.
- Aplikasinya berperan sebagai **POS + pencatatan stok** sederhana.

### 5.3 Jenis persediaan

| Jenis | Arti | Risiko | Contoh slide | Di Dopy |
|---|---|---|---|---|
| **Raw material** | Bahan dasar dari pemasok | Keterlambatan pasokan, fluktuasi harga | Baja (Toyota), kopi (Nestlé) | **Green bean** |
| **WIP** (*work in process*) | Barang setengah jadi dalam proses | Bottleneck produksi | Bodi mobil Toyota, kain terpotong | **Roast bean/bubuk curah** sebelum dikemas *(interpretasi)* |
| **Finished goods** | Produk siap jual | Overstock, kedaluwarsa | Avanza, Galaxy S | **SKU kemasan** 200 g / 500 g / 1 kg |
| **MRO supplies** | Pendukung operasional, tidak masuk produk | Kurang perawatan → *downtime* | Pelumas, APD, forklift | Tidak dicatat di Dopy SCM |
| **Safety stock** | Stok ekstra untuk ketidakpastian (*buffer*) | Biaya simpan tinggi | Shopee saat 11.11, obat flu musim hujan | **Ya**, dihitung untuk roast dan green |
| **Cycle stock** | Stok reguler untuk permintaan normal; ditentukan EOQ | Tidak fleksibel saat lonjakan | Air mineral Indomaret, **biji kopi Starbucks** mingguan | Sangrai rutin mingguan *(interpretasi)* |

Catatan: **pouch kemasan** kosong juga dicatat per ukuran di Dopy SCM (bahan pendukung kemas).

### 5.4 Tujuan, fungsi, dan faktor
- **Tujuan & fungsi:**
  - menjamin ketersediaan barang;
  - buffer terhadap ketidakpastian **permintaan dan lead time**;
  - menjaga stabilitas produksi;
  - meningkatkan kepuasan pelanggan (*service level*).
- **Faktor yang mempengaruhi:**

| Faktor | Dampak bila tidak dikelola | Solusi |
|---|---|---|
| Permintaan tidak pasti (*demand uncertainty*) | Stockout/overstock | **Forecasting & safety stock** |
| Lead time pengiriman | Produksi/gudang terganggu | Safety stock & supplier alternatif |
| **Ordering cost** (ongkir, administrasi) | Biaya tinggi karena terlalu sering pesan | **EOQ** |
| **Holding cost** (gudang, listrik, pendingin) | Biaya gudang membengkak | Optimalkan stok & rotasi |
| **Stockout cost** (rugi kehabisan) | Kehilangan penjualan & pelanggan | Safety stock & replenishment |
| Teknologi informasi | Data tidak akurat → salah keputusan | ERP, WMS, AI forecasting |

**Di Dopy:**
- Yang dipakai: forecasting + safety stock (permintaan tidak pasti), lead time pemasok, dan TI.
- Biaya ordering/holding/stockout tidak dihitung di Dopy, jadi EOQ tidak dipakai.

### 5.5 Model manajemen persediaan

| Model | Konsep | Kelebihan | Kekurangan | Contoh slide |
|---|---|---|---|---|
| **EOQ** | Jumlah pesan optimal, biaya minimum | Sederhana, efektif bila demand stabil | Asumsi permintaan konstan; tanpa diskon/ketidakpastian | Gramedia, stok novel baru |
| **EOQ diskon kuantitas** | Trade-off diskon vs biaya simpan; bandingkan total biaya tiap tingkat diskon | Hemat biaya beli | Risiko overstock | Distributor bolpoin beli 1.000 unit |
| **Probabilistic model** | Ketidakpastian permintaan & lead time (**safety stock, ROP**) | Lebih realistis | Lebih rumit, butuh data historis | Apotek, obat flu musim hujan |
| **JIT** (*Just In Time*) | Stok minimal, produksi dari permintaan nyata; butuh pemasok handal | Biaya simpan sangat rendah, kurangi waste | Rentan gangguan (bencana, pandemi) | Toyota, Zara |
| **VMI** (*Vendor Managed Inventory*) | **Pemasok** mengelola stok di gudang pelanggan; data penjualan dibuka ke pemasok | Pelanggan fokus jualan | Bergantung pada pemasok, butuh integrasi | Coca-Cola/Aqua di Indomaret, Unilever |

**Rumus EOQ** (slide 21–22):

> **EOQ = √(2DS / H)**
>
> - D = permintaan tahunan (unit/tahun)
> - S = biaya pemesanan per order
> - H = biaya penyimpanan per unit per tahun
>
> **Contoh (charger ponsel):** D = 12.000 unit/tahun; S = Rp50.000/order; harga Rp50.000/unit; H = 20% × 50.000 = Rp10.000/unit/tahun.
> 2 × 12.000 × 50.000 = 1.200.000.000 → ÷ 10.000 = 120.000 → √120.000 ≈ 346,41 → **EOQ ≈ 346 unit** per pesanan.
>
> **(tambahan)** Frekuensi pesan = D ÷ EOQ = 12.000 ÷ 346 ≈ 35 kali/tahun.

**Rumus ROP** (slide 24, *probabilistic model*):

> **ROP = d × L + SS**
>
> - d = rata-rata permintaan per periode
> - L = lead time
> - SS = safety stock
>
> **Contoh (tambahan, angka rekaan):** d = 20 kg/minggu, L = 1 minggu, SS = 2 kg → ROP = 20 × 1 + 2 = **22 kg**. Pesan lagi begitu stok turun ke 22 kg.

**Di Dopy:**
- Yang dipakai adalah **probabilistic model**: safety stock + ROP.
  - ROP roast = d̄ × LT sangrai + SS.
  - ROP green = ḡ × LTp ÷ 7 + SSg.
- EOQ, JIT, dan VMI **tidak dipakai di Dopy**.
- Rumus **safety stock** SS = z × σ × √LT **tidak ada di slide (tambahan)**. Materi hanya bilang SS "berbasis data peramalan dan variabilitas permintaan".

### 5.6 Strategi pengendalian

| | **Continuous review (Q-system)** | **Periodic review (P-system)** |
|---|---|---|
| Nama lain | *Fixed Order Quantity* | *Fixed Interval Ordering* |
| Cara | Stok dipantau terus; begitu turun ke **ROP**, pesan **jumlah tetap Q** | Pesan tiap **interval tetap** (mingguan/bulanan); jumlah **bervariasi** sampai *order-up-to level* |
| Cocok | Item bernilai tinggi/kritis (**kelas A**) | Item bernilai rendah (**kelas C**) |
| Plus | Risiko stockout rendah, presisi | Sederhana, tak perlu pantau harian |
| Minus | Biaya monitoring tinggi, butuh WMS/ERP akurat | Risiko stockout lebih tinggi antar-review; lambat merespons |
| Contoh slide | Apotek pantau insulin harian; iPhone saat flash sale | Supermarket pesan sayur Senin & Kamis; toko ATK tiap akhir bulan |

- **ABC analysis** (Pareto 80/20, berdasar nilai tahunan):

| Kelas | % item | % nilai | Kontrol |
|---|---|---|---|
| **A** | 20% | 80% | Ketat, Q-system |
| **B** | 30% | 15% | Sedang, kombinasi Q & P |
| **C** | 50% | 5% | Sederhana, P-system |

Contoh: apotek (kanker/insulin = A, vitamin = B, obat batuk = C); retail (smartphone A, earphone B, kabel murah C). Minusnya butuh data nilai tahunan yang akurat.
- **Multi-echelon inventory:** koordinasi stok di banyak level (pabrik → distributor → wholesaler → retailer) untuk meminimalkan **total** persediaan, dengan berbagi data permintaan *real-time* agar bullwhip berkurang. Contoh: Unilever ke Indomaret/Alfamart; Zara (POS terhubung ke pabrik). Minusnya kompleks dan butuh ERP/EDI.

**Di Dopy:** *(interpretasi)* gabungan dua sistem.
- Dashboard memantau SKU di bawah ROP terus-menerus, mirip **Q**.
- Rekomendasi sangrai dan beli dihitung **per minggu** dengan jumlah bervariasi, mirip **P**.
- ABC dan multi-echelon tidak dipakai di Dopy.

### 5.7 Teknologi & tantangan
- **TI:**
  - **ERP** (SAP, Odoo, Oracle NetSuite);
  - **WMS** (lokasi simpan, picking);
  - **RFID & barcode**;
  - **big data & ML** (ramalan);
  - **IoT & blockchain** (*tracking real-time*).

  Contoh: Amazon (AI untuk Prime Day), JD.ID (robot picking).
- **Tantangan:**
  - bullwhip;
  - **disrupsi global** (pandemi, perang, regulasi);
  - **sustainability** (limbah stok kedaluwarsa);
  - transformasi digital.

  Contoh: COVID-19 dan kekurangan chip otomotif; IKEA mengurangi stok berlebih.

**Di Dopy:**
- Dopy SCM adalah aplikasi web (PWA) sederhana, bukan ERP.
- Barcode, RFID, dan IoT tidak dipakai.
- Isu kedaluwarsa ditangani dengan **FIFO per batch** dan peringatan batch ≤ 14 hari menuju kedaluwarsa.

> **FIFO tidak dibahas di materi Drive ini (tambahan).** FIFO = *first in, first out*: batch yang masuk/dibuat lebih dulu dipakai/dijual lebih dulu. FEFO = *first expired, first out*. Di Dopy hasilnya sama, karena kedaluwarsa dihitung dari tanggal produksi.

---

# 6. Manajemen Transportasi dan Distribusi
*Sumber: `Manajemen Transportasi dan Distribusi .pptx` (24 slide).*

### 6.1 Transportasi
- **Definisi:** pemindahan barang/jasa antar titik rantai pasok, tepat waktu dan efisien. Transportasi jadi penghubung **procurement → production → distribution → customer**.
- **Fungsi:**
  - menjamin ketersediaan produk di tempat dan waktu yang dibutuhkan;
  - menghubungkan pemasok, produsen, gudang, dan konsumen;
  - meningkatkan layanan (*on-time*, barang baik);
  - mengoptimalkan biaya lewat pilihan moda.
- **Peran:** procurement (bahan dari supplier ke pabrik), inventory (stok aman dengan memperhitungkan lead time transportasi), warehouse (distribusi ke pelanggan atau antar-gudang).
- **Biaya transportasi** bisa **30–50% dari total biaya logistik**. Efisiensi dicapai lewat **route optimization**, **load consolidation**, dan **digital tracking & analytics**. Contoh: TMS berbasis AI bisa menghemat hingga 20% biaya operasional.

### 6.2 Moda transportasi

| Moda | Kelebihan | Kelemahan | Contoh pakai |
|---|---|---|---|
| **Darat** (truk, mobil box) | Fleksibel, jarak pendek–menengah | Macet, kapasitas terbatas | Antarkota, **last mile** |
| **Laut** (kapal, kontainer) | Murah untuk volume besar | Lama, tergantung cuaca | Ekspor-impor antar pulau |
| **Udara** (kargo) | **Tercepat**, barang urgent | Mahal, kapasitas terbatas | Elektronik, farmasi, dokumen |
| **Rel** (kereta) | Stabil, ramah lingkungan, volume besar | Jalur terbatas | Bahan baku industri |
| **Pipeline** | Efisien untuk cairan/gas, aman | Infrastruktur mahal | Minyak, gas, air |

- **Studi kasus Surabaya–Jakarta:**

| Moda | Waktu | Biaya per ton (±) |
|---|---|---|
| Truk (door to door) | 18–24 jam | Rp1.500.000 |
| Kapal | 2–3 hari | Rp800.000 |
| Pesawat kargo | 2–3 jam | Rp3.000.000 |

- **Kriteria pilih moda:** biaya, waktu, kapasitas, jarak (pendek → darat; jauh → laut/udara), keamanan.
- **Trade-off:**
  - biaya → **laut**;
  - kecepatan → **udara**;
  - fleksibilitas dan jangkauan → **darat**.

  Tidak ada moda yang sempurna, jadi pakai **multimodal**. Contoh: Deliveree dan Kargo Tech menghemat 15–25%.

### 6.3 Manajemen transportasi & KPI
- **Definisi:** perencanaan, pengorganisasian, pengendalian, dan optimasi pengangkutan. Tujuannya **menurunkan biaya logistik tanpa mengorbankan kecepatan dan keandalan**.
- **Komponen:**
  - **perencanaan rute & jadwal** (Google Maps API, AI route optimizer J&T/GrabExpress);
  - **fleet management** (pemeliharaan, GPS, monitoring pengemudi, IoT fleet tracking).
- **Strategi efisiensi:**
  - **konsolidasi**: gabung kiriman kecil jadi satu muatan;
  - **cross docking**: dari pemasok langsung ke kendaraan distribusi tanpa simpan lama (Tokopedia Fulfillment);
  - **transport cost analysis**: BBM, sopir, perawatan, tol/parkir/overhead.
- **KPI:**

| Indikator | Makna | Target |
|---|---|---|
| **Lead time** | Total pesan → barang diterima | Makin cepat makin baik |
| **OTIF** (*On Time In Full*) | Tepat waktu **dan** jumlah sesuai | **≥ 95%** |
| **Transport cost per unit** | Biaya transport per produk | Ditekan |
| **Fuel efficiency** | Jarak tempuh per konsumsi BBM | Hemat, ramah lingkungan |

### 6.4 TMS (Transportation Management System)
- **Definisi:** sistem TI untuk **merencanakan, menjalankan, dan memantau** transportasi. Tujuannya efisiensi, visibilitas, dan kontrol biaya.
- **Fungsi:**
  - rute & penjadwalan otomatis;
  - **tracking real-time**;
  - manajemen biaya & tagihan;
  - dashboard KPI (lead time, OTIF, fuel efficiency);
  - AI untuk **ETA prediction**, IoT untuk kondisi kendaraan.
- **Integrasi:**
  - **ERP**: data pesanan, biaya, faktur;
  - **WMS**: bongkar-muat, stok, alur distribusi.

  Hasilnya order → pengiriman → laporan berjalan tanpa input manual.
- **Contoh aplikasi:** Oracle OTM, SAP TMS, Deliveree & Kargo Tech, RFID tracking.
- **Studi kasus J&T Express:** TMS AI + GPS untuk **>20.000 armada**. Hasilnya BBM lebih efisien **18%**, waktu kirim turun **25%**.

### 6.5 Distribusi
- **Definisi:** penyaluran produk dari produsen ke konsumen akhir agar tersedia di **tempat, waktu, dan jumlah yang tepat**. Distribusi adalah tahap akhir SCM.
- **Peran:**
  1. ketersediaan (*availability*);
  2. kurangi *delivery lead time*;
  3. kepastian kirim & purna jual;
  4. *customer experience*.

  Contoh: fulfillment center Tokopedia/Shopee.
- **Saluran:**
  - **langsung (direct)**: produsen ke konsumen tanpa perantara (website/aplikasi resmi);
  - **tidak langsung (indirect)**: lewat distributor, agen, retailer, atau marketplace.
- **Strategi distribusi:**

| Strategi | Ciri | Tujuan | Contoh |
|---|---|---|---|
| **Intensif** | Tersedia di banyak lokasi | Volume penjualan | Coca-Cola |
| **Selektif** | Hanya toko tertentu | Jaga citra & kontrol | Samsung Store |
| **Eksklusif** | Sangat terbatas | Kesan premium | BMW, Lexus |

- **Jaringan distribusi:** struktur fisik dan aliran barang produsen → gudang → pelanggan. **Faktor desainnya** adalah lokasi pelanggan, biaya transportasi/operasional, permintaan pasar, jenis produk (cepat rusak butuh jaringan singkat), dan TI (misalnya GIS untuk lokasi gudang).

| Model | Plus | Minus | Contoh |
|---|---|---|---|
| **Centralized** (satu pusat) | Biaya rendah, kontrol tinggi | Kirim lama untuk pelanggan jauh | Gudang utama e-commerce di Jakarta |
| **Decentralized** (banyak DC dekat pelanggan) | Cepat, fleksibel | Biaya gudang tinggi | Fulfillment center tiap provinsi |

- **Trade-off:** biaya rendah → jaringan terpusat tapi lambat; kecepatan → terdesentralisasi tapi mahal. Solusi modern adalah **hybrid network + digital tracking (AI & IoT)**.
- **Warehouse vs DC:**
  - **warehouse** = simpan jangka menengah/panjang;
  - **distribution center** = titik transit untuk sorting dan dispatch cepat (Shopee Express DC).
- **Teknologi distribusi:**
  - **GPS** (posisi & ETA);
  - **RFID** (identifikasi otomatis);
  - **IoT** (suhu, lokasi, kondisi barang);
  - **big data** (pola kirim & permintaan).

  Contoh: GoSend/Ninja Xpress, waktu tempuh turun hingga 20%.
- **Kesimpulan slide:**
  1. transportasi dan distribusi adalah **tulang punggung SCM**;
  2. digitalisasi membuatnya cepat, efisien, dan transparan;
  3. mahasiswa ilmu komputer berperan membangun sistem logistik digital (AI, IoT, data analytics).

**Di Dopy:**
- Transportasi, TMS, dan OTIF **tidak dipakai di Dopy**, karena **produk diambil sendiri tanpa pengantaran** (pengantaran di luar ruang lingkup).
- Dari sisi distribusi, Dopy memakai **saluran langsung (direct channel)**: menjual langsung ke kafe langganan dan konsumen akhir.

---

# 7. Manajemen Pengadaan
*Sumber: `10 Manajemen Pengadaan.pptx` (21 slide).*

### 7.1 Peran dan tugas
- Pengadaan (*procurement*) adalah **komponen utama SCM**. Tugasnya menyediakan **input barang/jasa** untuk produksi dan kegiatan lain.
- Pengadaan juga sumber **competitive advantage**, karena **kualitas produk ditentukan oleh kemampuan mendapat bahan baku berkualitas** dan membina supplier. *Competitive advantage* = kemampuan berkinerja lebih tinggi dari pesaing di industri yang sama.
- **Enam tugas bagian pengadaan:**
  1. merancang hubungan yang tepat dengan supplier;
  2. **memilih supplier**;
  3. memilih dan menerapkan teknologi;
  4. **memelihara data item & data supplier**;
  5. **melakukan pembelian**;
  6. **mengevaluasi kinerja supplier**.

**Di Dopy:**
- Tugas no. 4 ada di menu **Pemasok** (data pemasok).
- Tugas no. 5 ada di menu **Penerimaan**, yang mencatat pembelian yang **sudah datang**.
- Tugas no. 6 ada di **kinerja pemasok**: % biji cacat, % tepat waktu, dan tren harga.
- Pembuatan PO tidak ada di aplikasi.

### 7.2 Proses membeli: rutin vs tender

| | **Pembelian rutin** | **Tender / lelang** |
|---|---|---|
| Kapan | Item **berulang**, supplier sudah jelas (kesepakatan jangka panjang) | Supplier masih harus dipilih; aturan mewajibkan (mis. BUMN); barang **non-standar**/spesifikasi kompleks, tidak dibeli berulang |
| Dokumen kunci | **PR** (*Purchase Requisition*) / **MR** (*Material Requisition*) → **PO** (*Purchase Order*) | PR → **RFQ** (*Request for Quotation*) → kriteria → seleksi → kontrak → PO |

- **Langkah pembelian rutin:**
  1. bagian yang butuh mengirim **PR/MR** ke pengadaan (untuk bahan produksi, PR datang dari bagian produksi);
  2. pengadaan mengevaluasi lalu kirim **PO** ke supplier;
  3. **monitor/expedite** pengiriman supaya tidak telat;
  4. **gudang** cek jenis, jumlah, dan kualitas barang datang (*incoming inspection* bersama bagian kualitas);
  5. **akuntansi** membayar sesuai term (biasanya ada *credit term / payment delay*).
- **Peran per pihak:**
  - user membuat PR/MR;
  - pengadaan membuat PO dan memonitor;
  - supplier konfirmasi lalu kirim;
  - gudang terima dan inspeksi;
  - keuangan membayar.
- **Langkah tender (9):**
  1. user mendefinisikan kebutuhan;
  2. user kirim PR;
  3. pengadaan kirim **RFQ** ke calon supplier;
  4. paralel, buat **kriteria penilaian**;
  5. bila perlu undang calon supplier untuk penjelasan;
  6. seleksi penawaran;
  7. pemenang → **kontrak** (mungkin negosiasi);
  8. kirim **PO** formal;
  9. pantau pengiriman dan pembayaran (proyek bisa dibayar sebagian di awal, sebagian di akhir).
- **Ringkasan seleksi tender:**
  - **tahap 1** = seleksi teknis;
  - **tahap 2** = evaluasi finansial;
  - lalu tentukan pemenang → kontrak → PO → monitor → bayar.

**Di Dopy:** {{cek: cara beli green bean yang sebenarnya}} pola pembelian green bean di Dopy lebih mirip **pembelian rutin**, karena ada 3 pemasok tetap per jenis. Masalahnya, dulu pembelian **borongan tanpa hitungan**. Sistem tidak membuat PR/PO; yang ada:
- **penerimaan per batch**, setara gudang menerima barang;
- **sortasi biji cacat (standar 4%)**, mirip *incoming inspection*;
- **rekomendasi kg beli + tanggal beli paling lambat**.

### 7.3 Kriteria pemilihan supplier
- Pemilihan supplier itu **strategis**, terutama untuk item kritis atau jangka panjang. Kriterianya harus mencerminkan **strategi SCM** dan karakteristik item.
- **Kriteria dasar:** **kualitas, harga, ketepatan waktu kirim**.
- **Contoh Kodak** (industri inovatif, memilih supplier pendukung inovasi):
  1. technical support;
  2. ide inovatif;
  3. komunikasi efektif;
  4. fleksibilitas;
  5. *cycle time* & kecepatan respons;
  6. kemiripan tujuan;
  7. tingkat kepercayaan;
  8. kekuatan hubungan di berbagai bidang.

**Di Dopy:** kriteria dasar ini dipakai di **menu Pemasok**:
- **kualitas** = % biji cacat;
- **waktu** = % tepat waktu (tanggal terima ≤ tanggal dijanjikan);
- **harga** = tren harga/kg.

Skor/peringkat pemasok masuk rencana pengembangan.

### 7.4 E-procurement
- **Definisi:** aplikasi **internet untuk pengadaan**: *online enquiries*, lelang, katalog, manajemen kapasitas, kirim RFQ dan PO, dan berbagi informasi kritis.
- **Jenis:**
  1. **e-catalogue**;
  2. **e-auction**;
  3. **B2B market exchange**;
  4. **B2B private exchange**.
- **Keuntungan:**
  1. administrasi lebih cepat, akurat, dan murah;
  2. lelang menghasilkan **harga lebih murah**;
  3. calon supplier lebih banyak dan kompeten;
  4. transaksi dan pengiriman bisa dilacak kedua pihak;
  5. bisa dari mana saja asal ada internet.

**Di Dopy:** e-procurement tidak dipakai di Dopy.

---

# 8. Strategi Supply Chain: Lean, Agile, Green
*Sumber: `11 Supply Chain Strategy Lean, Agile, Resilient, dan Green SCM.pptx` (19 slide). Judul file menyebut **Resilient**, tetapi **isi slide tidak membahas resilient**. Yang dibahas hanya lean, agile, green, dan berkelanjutan.*

- **Pengantar:** SCM mengatur aliran barang, informasi, dan keuangan dari pemasok ke konsumen. Tujuannya **nilai tambah lewat efisiensi, fleksibilitas, ketahanan, dan keberlanjutan**. Strategi diperlukan untuk menghadapi pasar global, ketidakpastian pasokan, dan tuntutan lingkungan.
- **Empat strategi rantai pasok:** lean, agile, green, berkelanjutan.

### 8.1 Lean
- **Inti:** daya saing lewat **eliminasi semua waste**. *Waste* = semua kegiatan **tanpa nilai tambah**.
- **Abott dkk. (2005):** kumpulan perusahaan dalam aliran produk, jasa, finansial, dan informasi (hulu & hilir) yang **berkolaborasi mengurangi biaya dan waste**. Strategi ini fokus pada **perbaikan proses / efisiensi**.
- Kegiatan pokok yang diperiksa: **penyimpanan, transportasi, produksi, distribusi**.
- **Tujuh sumber waste** (SmartArt slide 5):
  1. **produksi melampaui permintaan**;
  2. waktu tunggu;
  3. transportasi tidak perlu;
  4. pemrosesan tambahan;
  5. **persediaan berlebihan**;
  6. pemindahan barang;
  7. komponen cacat.
- **Prinsip:** **JIT**, **continuous improvement**, minimasi stok dan waktu tunggu.
- **Plus:** efisiensi tinggi, biaya rendah. **Minus:** **kurang responsif** terhadap perubahan mendadak.

### 8.2 Agile
- **Inti:** mampu menghadapi lingkungan bisnis yang **unpredictable** untuk produk **bervariasi tinggi**. Kuncinya **pengetahuan pasar** dan **kerja sama virtual**. Kustomisasi produk jadi kunci keberhasilan.
- **Karakteristik kunci** (dari catatan slide):
  - **fleksibilitas**: respons cepat terhadap variasi volume dan ragam produk;
  - **kepekaan pasar**: memenuhi kuantitas dan mutu permintaan pada periode tertentu;
  - **jaringan virtual**: TI untuk berbagi informasi *real-time* antara pelanggan, pemasok, produsen, dan distributor;
  - **postponement**: produksi komponen generik/setengah jadi, lalu **rakit produk akhir setelah ada pesanan**;
  - **prinsip lean**, yaitu eliminasi waste untuk buffer kapasitas dan persediaan postponement.
- **Isu penting:** utilisasi kapasitas dan **total cycle time**.
- **Prinsip:** produksi **demand driven**, kolaborasi erat dengan mitra, penyesuaian cepat terhadap tren.
- **Plus:** respons cepat, kepuasan tinggi. **Minus:** **biaya lebih besar**.
- **Contoh:** rantai super cepat desain → toko memakai data pelanggan *real-time*, menghasilkan **koleksi baru tiap 2 minggu**. Nama perusahaan tidak tertulis di teks slide; Zara disebut di materi persediaan sebagai contoh JIT.

### 8.3 Green
- **Faktor perumusan:** **produk, proses, dan komitmen manajemen**.
- **Tujuan:** manfaat **ekonomi dan sosial secara simultan**. Investasi green terbukti diikuti peningkatan kinerja perusahaan.
- **Fokus:** keberlanjutan lingkungan.
- **Prinsip:** **green logistics & reverse logistics**, bahan ramah lingkungan, hemat energi dan daur ulang.
- **Plus:** reputasi positif, mendukung **SDGs**. **Minus:** **biaya awal tinggi**.
- **Contoh:** bahan baku terbarukan, program "**Sustainable Living Plan**" untuk mengurangi emisi, dan produk ramah lingkungan. Nama perusahaannya tidak tertulis di teks slide; *(tambahan)* program itu milik Unilever.

### 8.4 Berkelanjutan & perbandingan
- **Integrasi lean + agile + green = rantai pasok berkelanjutan.**
- **Contoh slide: rantai pasok minyak sawit.** Kategori **agility mendominasi**, didukung lean (efektivitas proses hulu–hilir) dan green (pengelolaan sumber daya).
- **Perbandingan** (Tabel 2 di slide, dari buku "Manajemen Rantai Pasok Agroindustri"):

| Kategori | **Lean** | **Agile** | **Green** |
|---|---|---|---|
| Tujuan | Kurangi biaya, fleksibilitas, eliminasi waste & non value added | Penuhi kebutuhan pelanggan, produk bervariasi, kirim & kustomisasi cepat | Kurangi limbah produksi, hindari konflik sosial |
| Pilih pemasok | Biaya rendah, kualitas tinggi | Kecepatan, fleksibilitas, kualitas | Orientasi **sertifikasi green** |
| Persediaan | **Minimum** sepanjang rantai | Stok untuk antisipasi pasar *unpredictable* | Minimalkan produk rusak & kedaluwarsa |
| Fokus lead time | Perpendek tanpa menaikkan biaya | Kurangi secara **agresif** | Perpendek tanpa menaikkan biaya |
| Fokus manufaktur | Rata-rata utilisasi tinggi | Kelola buffer agar bahan/komponen siap | *Remanufacturing, reuse, recycle, reduce, recovery* |
| Desain produk | Kinerja maksimum, biaya minimum | **Modular, diferensiasi, postponement** | Kinerja lingkungan, biaya minimum |

- **Ringkas:** **Lean = efisiensi biaya. Agile = respons cepat. Green = keberlanjutan lingkungan.**

**Di Dopy:** {{cek: belum disepakati kelompok}} ini interpretasi; Dopy tidak menyatakan strategi resmi. Kalau ditanya, yang paling nyambung adalah **lean**:
- menekan **persediaan berlebihan** (green bean borongan);
- **FIFO** supaya kopi tidak menua.

Green, agile, dan postponement tidak dipakai secara eksplisit di Dopy.

---

# 9. Template Jurnal Sinta 4 (bukan materi kuliah)
*Sumber: `Template Jurnal Sinta 4.pdf` (4 halaman, template JIIP, eISSN 2614-8854).*

- **Judul:** Cambria 15 pt, rata kiri, **tanpa nama lokasi penelitian spesifik**.
- **Penulis:** maksimal 5, tanpa gelar; tanda * untuk penulis korespondensi.
- **Abstrak:** Inggris & Indonesia, **150–250 kata**, Cambria 10 pt.
- **Kata kunci:** **3–5**, dipisah titik koma.
- **Naskah:**
  - A4, **dua kolom**, satu spasi, Cambria 10 pt;
  - bahasa Indonesia;
  - **maksimal 10 halaman**.
- **Sistematika:** pendahuluan, metode, hasil & pembahasan, kesimpulan, daftar pustaka (hanya yang dirujuk).
- **Tabel/gambar:** jelas, di atas/bawah kolom, nomor angka arab. Judul tabel di atas tabel, isi tabel 8 pt.

**Di Dopy:** dipakai untuk artikel kelompok (`jurnal-perbaikan.md`). Sitasi diganti bernomor [1]–[31], padahal template aslinya nama-tahun. Ini sudah dicatat di bahan tanya-jawab.

---

# 10. Kumpulan rumus

| Rumus | Variabel | Contoh singkat | Sumber | Dipakai Dopy? |
|---|---|---|---|---|
| **EOQ = √(2DS/H)** | D permintaan/tahun, S biaya pesan/order, H biaya simpan/unit/tahun | D 12.000, S Rp50.000, H Rp10.000 → **≈346 unit** | Materi minggu 7 | Tidak |
| **ROP = d × L + SS** | d rata-rata permintaan/periode, L lead time, SS safety stock | 20 kg × 1 mgg + 2 kg = **22 kg** *(angka tambahan)* | Materi minggu 7 | **Ya**, roast & green |
| **Lead time total = Σ lead time tiap proses** | – | 3+2+5+3+3+2 = **18 hari** (rentang 6–30) | Materi 4 | Tidak (dipakai per tahap) |
| **Bullwhip (ilustrasi)** | % kenaikan pesanan per level | 5% → 10% → 20% → 30% | Materi 2 | Tidak diukur |
| **Backlog = pesanan − yang terpenuhi** | – | 1.000 − 600 = **400 unit** | Materi 5 | Tidak dicatat |
| **ABC** | % item vs % nilai | A 20/80, B 30/15, C 50/5 | Materi minggu 7 | Tidak |
| **OTIF** | % kiriman tepat waktu **dan** lengkap | target ≥ 95% | Transportasi | Tidak |
| **SS = z × σ × √LT** *(tambahan)* | z faktor layanan (1,65 ≈ 95%), σ simpangan baku permintaan mingguan, LT lead time (minggu) | 1,65 × 1,309 × √1 = **2,16 kg** | Jurnal kelompok, bukan materi Drive | **Ya** |
| **SMA-4: F(t+1) = (D(t)+D(t−1)+D(t−2)+D(t−3))/4** *(tambahan)* | D aktual minggu ke-t, F ramalan | (20+18+21+19)/4 = **19,50 kg** | Jurnal kelompok | **Ya** |
| **MAPE = (1/n) Σ \|A−F\|/A × 100%** *(tambahan)* | A aktual, F ramalan, n jumlah minggu | (11,36+0+7,89+4,76)/4 = **6,0025%** → sangat akurat (< 10%, Lewis) | Jurnal kelompok | **Ya** |

> Angka 19,50 kg, MAPE 6,0025%, dan 2,16 kg berasal dari **deret contoh Tabel 2** artikel. {{cek: data asli catatan pemilik atau ilustrasi}} Data penjualan 16 minggu di aplikasi demo adalah **data contoh**.

---

# 11. Perbandingan yang sering ditanya

| Pasangan | Bedanya (1 baris) |
|---|---|
| **Supply chain vs SCM** | Supply chain = rangkaian aktor & aktivitas; SCM = **pengelolaan** (koordinasi, penjadwalan, pengendalian) rangkaian itu |
| **Upstream vs internal vs downstream** | Pengadaan dari supplier / produksi & persediaan di dalam / distribusi ke pelanggan |
| **Bullwhip vs bottleneck** | Bullwhip = distorsi **informasi permintaan** yang membesar ke hulu; bottleneck = **kapasitas** sempit yang memperlambat aliran |
| **Order to delivery vs cash to cash** | Lead time sisi pelanggan (pesan → barang diterima) vs sisi supplier (terima pesanan → menerima uang) |
| **Stockout vs overstock** | Kehabisan → lost sales; kelebihan → holding cost, modal tertahan, kedaluwarsa |
| **Backlog vs lost sales** | Backlog = pesanan ditunda lalu dikirim; lost sales = pelanggan pergi, penjualan hilang |
| **Safety stock vs cycle stock** | Cadangan untuk ketidakpastian vs stok reguler untuk permintaan normal |
| **EOQ vs ROP** | EOQ = **berapa** dipesan; ROP = **kapan** dipesan |
| **Q-system vs P-system** | Jumlah tetap saat stok sentuh ROP vs waktu tetap dengan jumlah bervariasi |
| **JIT vs VMI** | Stok minimal berbasis permintaan nyata vs stok pelanggan dikelola pemasok |
| **MTS vs MTO vs ATO vs ETO** | Stok dulu / pesan dulu (bahan standar) / rakit dari komponen / desain dulu |
| **Chase vs level (ubah persediaan)** | Output ikut permintaan vs persediaan dipakai sebagai penyangga |
| **Lean vs agile vs green** | Efisiensi biaya / respons cepat / keberlanjutan lingkungan |
| **Pembelian rutin vs tender** | Supplier tetap, item berulang vs supplier dipilih lewat RFQ & seleksi |
| **PR vs PO vs RFQ** | Permintaan internal ke pengadaan / pesanan resmi ke supplier / permintaan penawaran harga |
| **Warehouse vs distribution center** | Simpan jangka menengah/panjang vs transit cepat untuk sorting & dispatch |
| **Centralized vs decentralized** | Murah tapi lambat vs cepat tapi mahal |
| **Direct vs indirect channel** | Tanpa perantara vs lewat distributor/agen/retailer |
| **Intensif vs selektif vs eksklusif** | Di mana-mana / toko tertentu / sangat terbatas (premium) |
| **EDI vs cross docking** | Pertukaran dokumen elektronik vs bongkar-muat langsung tanpa simpan |

---

# 12. Istilah Inggris – Indonesia

| Inggris | Indonesia / arti singkat |
|---|---|
| Supply chain | Rantai pasok |
| Supply chain management (SCM) | Manajemen rantai pasok |
| Upstream / downstream | Hulu / hilir |
| End user | Pengguna akhir |
| Procurement / purchasing | Pengadaan / pembelian |
| Supplier, vendor | Pemasok |
| Inventory | Persediaan |
| Raw material | Bahan baku |
| Work in process (WIP) | Barang setengah jadi |
| Finished goods | Barang jadi |
| MRO (maintenance, repair, operating) supplies | Barang pendukung operasional |
| Safety stock | Stok pengaman |
| Cycle stock | Stok siklus / operasional |
| Reorder point (ROP) | Titik pesan ulang |
| Economic order quantity (EOQ) | Jumlah pesanan ekonomis |
| Ordering / holding / stockout cost | Biaya pesan / biaya simpan / biaya kehabisan stok |
| Stockout / overstock | Kehabisan / kelebihan stok |
| Lead time | Waktu tunggu (pesan → terima) |
| Bottleneck | Titik hambatan / leher botol |
| Throughput | Jumlah output per satuan waktu |
| Backlog | Pesanan tertunda |
| Lost sales | Penjualan hilang |
| Bullwhip effect | Efek cambuk (distorsi permintaan ke hulu) |
| Demand forecasting | Peramalan permintaan |
| Demand management | Pengelolaan permintaan |
| Aggregate planning | Perencanaan agregat |
| Chase strategy | Strategi mengejar (produksi ikut permintaan) |
| Subcontract | Subkontrak |
| Make/Assemble/Engineer to order, Make to stock | Produksi berdasar pesanan / rakit / desain; produksi untuk stok |
| Mass customization | Penyesuaian massal |
| Replenishment | Pengisian ulang stok |
| Continuous / periodic review | Peninjauan terus-menerus / berkala |
| Order-up-to level | Batas stok maksimum yang dituju |
| Multi-echelon inventory | Persediaan bertingkat |
| Just in time (JIT) | Tepat waktu (stok minimal) |
| Vendor managed inventory (VMI) | Persediaan dikelola pemasok |
| Purchase requisition / material requisition | Permintaan pembelian / permintaan bahan |
| Purchase order (PO) | Pesanan pembelian |
| Request for quotation (RFQ) | Permintaan penawaran harga |
| Tender / e-auction | Lelang / lelang elektronik |
| Incoming inspection | Pemeriksaan barang datang |
| Credit term | Jangka waktu pembayaran |
| Competitive advantage | Keunggulan bersaing |
| Fulfillment | Pemenuhan pesanan |
| Reverse logistics | Logistik balik (retur, daur ulang) |
| Cross docking | Bongkar-muat langsung tanpa simpan |
| Load consolidation | Penggabungan muatan |
| Last mile delivery | Pengiriman tahap akhir ke pelanggan |
| On time in full (OTIF) | Tepat waktu dan lengkap |
| Transportation management system (TMS) | Sistem manajemen transportasi |
| Warehouse management system (WMS) | Sistem manajemen gudang |
| Enterprise resource planning (ERP) | Sistem terpadu sumber daya perusahaan |
| Electronic data interchange (EDI) | Pertukaran data elektronik |
| Distribution center (DC) | Pusat distribusi |
| Organizational silo | Sekat antar-divisi |
| Variability | Variabilitas / ketidakpastian |
| Waste / non value added | Pemborosan / tanpa nilai tambah |
| Continuous improvement | Perbaikan berkelanjutan |
| Postponement | Penundaan perakitan akhir |
| Lean / agile / green / resilient | Ramping / tangkas / ramah lingkungan / tangguh |
| Responsiveness vs efficiency | Daya tanggap vs efisiensi |
| Single point of contact | Satu pintu akses data |
| Collaborative planning, forecasting & replenishment (CPFR) | Perencanaan, peramalan, dan pengisian ulang kolaboratif |
| First in, first out (FIFO) *(tambahan)* | Masuk pertama, keluar pertama |
| Moving average / MAPE *(tambahan)* | Rata-rata bergerak / rata-rata persentase kesalahan absolut |
