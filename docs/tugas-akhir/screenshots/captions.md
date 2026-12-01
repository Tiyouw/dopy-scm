# Daftar Gambar — Tangkapan Layar Dopy SCM

Sumber: https://scm.tiyoouw.app (data contoh/seed, tanpa data pribadi). Diambil 2026-12-01 dengan Playwright headless (Chromium bawaan), desktop 1440 px dan ponsel 390 px.

- **Gambar 1.** Halaman login: pilih peran Owner, Staf Produksi/Gudang, atau Kasir dengan satu ketukan  
  `01-login.png`
- **Gambar 2.** Dashboard Owner: ringkasan stok per bentuk produk, peringatan titik pesan ulang (ROP) dan umur simpan, serta grafik penjualan mingguan  
  `02-owner-dashboard.png`
- **Gambar 3.** Menu Peramalan: tabel SMA-4 Roast Bean Arabika 200 g sesuai Tabel 2 proposal, dengan MAPE 6,0025% (sangat akurat menurut Lewis, 1982), MAD 1,25 kg, dan ramalan minggu ke-9 sebesar 20,50 kg  
  `03-owner-peramalan-sma4.png`
- **Gambar 4.** Perbandingan akurasi SMA-4 dengan WMA-4 dan SES (hanya pembanding): SMA-4 tetap menjadi metode yang dipakai  
  `04-owner-peramalan-pembanding.png`
- **Gambar 5.** Menu Rekomendasi (Arabika): 11 langkah perhitungan dari ramalan SMA-4, safety stock, dan reorder point sampai kg roast bean yang perlu disangrai dan kg green bean yang perlu dibeli, dengan penjelasan setiap parameter  
  `05-owner-rekomendasi.png`
- **Gambar 6.** Menu Pemasok: kinerja sederhana tiap pemasok green bean dan kemasan (persentase biji cacat, ketepatan waktu kirim, tren harga) beserta lead time dan total penerimaan  
  `06-owner-pemasok.png`
- **Gambar 7.** Menu Laporan: laporan stok, penjualan, peramalan, dan rekomendasi yang dapat diekspor CSV atau dicetak/disimpan sebagai PDF  
  `07-owner-laporan.png`
- **Gambar 8.** Menu Pengaturan: parameter produksi (biji cacat sortasi 4%, rendemen sangrai 82%, susut giling 1%, umur simpan), parameter peramalan dan persediaan (z = 1,65, lead time 1 minggu, alpha SES), jenis kopi, kemasan, harga jual, dan pelanggan  
  `08-owner-pengaturan.png`
- **Gambar 9.** Dashboard peran Staf Produksi/Gudang: menu dibatasi sesuai tugas (penerimaan, produksi, stok, rekomendasi, pemasok)  
  `09-produksi-dashboard.png`
- **Gambar 10.** Menu Penerimaan: green bean 30 kg dari KT Argopuro Arabika dicatat dengan nomor batch otomatis (GB-ARA-261201-029) dan tanggal terima  
  `10-produksi-penerimaan.png`
- **Gambar 11.** Produksi tahap 1, Sortasi: biji cacat 1,2 kg dibuang dan sisa green bean bersih tercatat per batch  
  `11-produksi-sortasi.png`
- **Gambar 12.** Produksi tahap 2, Sangrai: 20 kg green bean (dipotong FIFO) menghasilkan 16,40 kg roast bean (yield 82%) dengan nomor batch roast baru  
  `12-produksi-sangrai.png`
- **Gambar 13.** Produksi tahap 3, Giling (opsional): roast bean digiling menjadi kopi bubuk dengan susut 1%  
  `13-produksi-giling.png`
- **Gambar 14.** Produksi tahap 4, Kemas: 50 bungkus roast bean Arabika 200 g menjadi batch produk jadi baru  
  `14-produksi-kemas.png`
- **Gambar 15.** Kartu stok Roast Bean Arabika 200 g: setiap mutasi (produksi, penjualan, penyesuaian) dengan nomor batch, masuk, keluar, dan saldo  
  `15-produksi-kartu-stok.png`
- **Gambar 16.** Stock opname per batch: selisih stok fisik dan sistem dicatat dengan alasan wajib dan masuk ke kartu stok  
  `16-produksi-stock-opname.png`
- **Gambar 17.** Dashboard peran Kasir: akses hanya ke Penjualan dan Stok & Batch  
  `17-kasir-dashboard.png`
- **Gambar 18.** Menu Penjualan (POS): kasir memilih Roast Bean Arabika 200 g sebanyak 12 bungkus  
  `18-kasir-penjualan-keranjang.png`
- **Gambar 19.** Detail transaksi: stok dipotong otomatis dari batch tertua lebih dulu (FIFO); setiap batch yang terpotong ditampilkan beserta jumlahnya  
  `19-kasir-penjualan-fifo.png`
- **Gambar 20.** Menu Stok & Batch: urutan batch FIFO dengan kolom Masuk, Terpakai, Sisa, dan riwayat mutasi per batch (termasuk nomor faktur penjualan)  
  `20-kasir-stok-batch.png`
- **Gambar 21.** Tampilan ponsel (390 px): halaman login  
  `21-m-login.png`
- **Gambar 22.** Tampilan ponsel: Dashboard Owner  
  `22-m-dashboard.png`
- **Gambar 23.** Tampilan ponsel: tabel SMA-4 dan MAPE di menu Peramalan  
  `23-m-peramalan.png`
- **Gambar 24.** Tampilan ponsel: rekomendasi kg sangrai dan pembelian green bean  
  `24-m-rekomendasi.png`
- **Gambar 25.** Tampilan ponsel: kasir mencatat penjualan, detail batch FIFO yang terpotong langsung terlihat  
  `25-m-penjualan-fifo.png`
- **Gambar 26.** Tampilan ponsel: Stok & Batch dengan kolom Terpakai dan Sisa per batch  
  `26-m-stok-batch.png`
