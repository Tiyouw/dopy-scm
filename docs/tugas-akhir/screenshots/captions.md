# Daftar Gambar — Tangkapan Layar Dopy SCM

Sumber: https://scm.tiyoouw.app (data contoh/seed, tanpa data pribadi). Diambil 2026-12-04 dengan Playwright headless (Chromium bawaan), desktop 1440 px dan ponsel 390 px.

- **Gambar 1.** Halaman login: pilih peran Owner, Staf Produksi/Gudang, atau Kasir dengan satu ketukan  
  `01-login.png`
- **Gambar 2.** Dashboard Owner: ringkasan stok per bentuk produk, peringatan titik pesan ulang (ROP) dan umur simpan, serta grafik penjualan mingguan  
  `02-owner-dashboard.png`
- **Gambar 3.** Menu Peramalan: tabel SMA-4 Roast Bean Arabika 200 g sesuai Tabel 2 proposal, dengan MAPE 6,0025% (sangat akurat menurut Lewis, 1982) dan ramalan minggu ke-9 sebesar 20,50 kg  
  `03-owner-peramalan-sma4.png`
- **Gambar 4.** Menu Rekomendasi (Arabika): 14 langkah perhitungan dari ramalan SMA-4, safety stock dan reorder point roast serta green bean, sampai kg roast bean yang perlu disangrai, kg green bean yang perlu dibeli, dan tanggal beli paling lambat, dengan bagian Penjelasan istilah  
  `04-owner-rekomendasi.png`
- **Gambar 5.** Menu Pemasok: kinerja sederhana tiap pemasok green bean dan kemasan (persentase biji cacat, ketepatan waktu kirim, tren harga) beserta lead time pemasok yang dipakai untuk safety stock dan ROP green bean  
  `05-owner-pemasok.png`
- **Gambar 6.** Menu Laporan: tiga laporan (stok, penjualan, dan rekomendasi) yang dapat diekspor CSV atau dicetak/disimpan sebagai PDF  
  `06-owner-laporan.png`
- **Gambar 7.** Menu Pengaturan: parameter produksi (biji cacat sortasi 4%, rendemen sangrai 82%, susut giling 1%, umur simpan) dan persediaan (z = 1,65, lead time sangrai 1 minggu), jenis kopi, kemasan, harga jual, dan pelanggan  
  `07-owner-pengaturan.png`
- **Gambar 8.** Dashboard peran Staf Produksi/Gudang: menu dibatasi sesuai tugas (penerimaan, produksi, stok, rekomendasi, pemasok)  
  `08-produksi-dashboard.png`
- **Gambar 9.** Menu Penerimaan: green bean 30 kg dari KT Argopuro Arabika dicatat dengan nomor batch otomatis (GB-ARA-261204-029) dan tanggal terima  
  `09-produksi-penerimaan.png`
- **Gambar 10.** Produksi tahap 1, Sortasi: biji cacat 1,2 kg dibuang dan sisa green bean bersih tercatat per batch  
  `10-produksi-sortasi.png`
- **Gambar 11.** Produksi tahap 2, Sangrai: 20 kg green bean (dipotong FIFO) menghasilkan 16,40 kg roast bean (yield 82%) dengan nomor batch roast baru  
  `11-produksi-sangrai.png`
- **Gambar 12.** Produksi tahap 3, Giling (opsional): roast bean digiling menjadi kopi bubuk dengan susut 1%  
  `12-produksi-giling.png`
- **Gambar 13.** Produksi tahap 4, Kemas: 50 bungkus roast bean Arabika 200 g menjadi batch produk jadi baru  
  `13-produksi-kemas.png`
- **Gambar 14.** Kartu stok Roast Bean Arabika 200 g: setiap mutasi (produksi, penjualan, penyesuaian) dengan nomor batch, masuk, keluar, dan saldo  
  `14-produksi-kartu-stok.png`
- **Gambar 15.** Stock opname per batch: selisih stok fisik dan sistem dicatat dengan alasan wajib dan masuk ke kartu stok  
  `15-produksi-stock-opname.png`
- **Gambar 16.** Dashboard peran Kasir: akses hanya ke Penjualan dan Stok & Batch  
  `16-kasir-dashboard.png`
- **Gambar 17.** Menu Penjualan (POS): kasir memilih Bubuk Liberika 200 g sebanyak 4 bungkus  
  `17-kasir-penjualan-keranjang.png`
- **Gambar 18.** Detail transaksi Bubuk Liberika 200 g 4 bungkus: stok dipotong otomatis dari batch tertua yang belum kedaluwarsa lebih dulu (FIFO); setiap batch yang terpotong ditampilkan beserta jumlahnya  
  `18-kasir-penjualan-fifo.png`
- **Gambar 19.** Menu Stok & Batch: urutan batch FIFO dengan kolom Masuk, Terpakai, Sisa, dan riwayat mutasi per batch (termasuk nomor faktur penjualan)  
  `19-kasir-stok-batch.png`
- **Gambar 20.** Tampilan ponsel (390 px): halaman login  
  `20-m-login.png`
- **Gambar 21.** Tampilan ponsel: Dashboard Owner  
  `21-m-dashboard.png`
- **Gambar 22.** Tampilan ponsel: tabel SMA-4 dan MAPE di menu Peramalan  
  `22-m-peramalan.png`
- **Gambar 23.** Tampilan ponsel: rekomendasi kg sangrai dan pembelian green bean  
  `23-m-rekomendasi.png`
- **Gambar 24.** Tampilan ponsel: kasir mencatat penjualan, detail batch FIFO yang terpotong langsung terlihat  
  `24-m-penjualan-fifo.png`
- **Gambar 25.** Tampilan ponsel: Stok & Batch dengan kolom Terpakai dan Sisa per batch  
  `25-m-stok-batch.png`

## Pemakaian di jurnal (nomor Gambar di jurnal-draft.docx)

- Gambar 1: `../gambar/alur-rantai-pasok.png` (diagram) · Gambar 2: `../gambar/alur-sistem.png` (diagram)
- Gambar 3: `02-owner-dashboard.png` · Gambar 4: `11-produksi-sangrai.png` · Gambar 5: `18-kasir-penjualan-fifo.png`
- Gambar 6: `19-kasir-stok-batch.png` · Gambar 7: `03-owner-peramalan-sma4.png` · Gambar 8: `04-owner-rekomendasi.png`
- Gambar 9: `24-m-penjualan-fifo.png`

Potongan selayar (1440×900) untuk slide ada di `crop/` (dibuat oleh `crop.mjs`).
