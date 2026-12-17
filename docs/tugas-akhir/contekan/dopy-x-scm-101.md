---
title: "Dopy Coffee x SCM 101"
subtitle: "Satu lembar pegangan presentasi Kelompok 3 · fakta dari PRD.md, SISTEM-LENGKAP.md, laporan-draft.md, jurnal-perbaikan.md, bahan-tanya-jawab.md"
---

## 1. Profil singkat
- **Dopy Coffee Roastery:** usaha **penyangraian kopi skala mikro** di Kel. Kebonsari, Kec. Sumbersari, **Jember**. Pemilik: Pradopo Kresnayana.
- **Produk:**
  - **3 jenis**: arabika, robusta, liberika;
  - **3 bentuk**: green bean, roast bean, bubuk;
  - **3 kemasan**: 200 g, 500 g, 1 kg;
  - total **27 SKU**.
- Dijual **langsung**, tanpa distributor. Produk **diambil sendiri**, tanpa pengantaran.

## 2. Peta rantai pasok
| Hulu | Tengah (Dopy) | Hilir |
|---|---|---|
| 3 pemasok green bean (arabika, robusta, liberika) + 1 pemasok kemasan | Gudang → **sortasi** (biji cacat 4%) → **sangrai** (rendemen 82%) → **giling** (susut 1%) → **kemas** | **Kafe langganan (B2B)** dan **konsumen akhir** |

- **Material:** pemasok → gudang → produksi → kemas → pelanggan.
- **Keuangan:** kebalikannya, pelanggan → kas → pemasok.
- **Informasi:** pesanan, stok, ramalan, rekomendasi. Dulu **putus** (WA, buku, spreadsheet); sekarang satu aplikasi.

## 3. Segmen pelanggan: sistem melayani keduanya
- **Kafe langganan (B2B):** membeli rutin tiap minggu. Di aplikasi ada diskon 5% untuk kemasan ≥ 500 g {{cek: aturan riil Dopy atau aturan demo}}.
- **Konsumen akhir:** datang ke toko.
- **Di aplikasi:**
  - kasir memilih segmen di POS;
  - dashboard memisahkan penjualan per segmen;
  - **ramalan memakai total penjualan kedua segmen**.

## 4. Masalah (dari wawancara pemilik)
1. **Green bean berlebih**: dibeli borongan tanpa hitungan.
2. **Stok kurang saat ramai**: kapasitas sangrai terbatas (bottleneck).
3. **Pencatatan manual**: stok selisih, FIFO tidak konsisten.
4. **Informasi tersebar** (silo): tidak ada jawaban "berapa kg sangrai & beli".

## 5. Konsep SCM yang dipakai
| Konsep | Di Dopy SCM | Rumus singkat |
|---|---|---|
| **Batch + FIFO** | Tiap kiriman/hasil produksi = batch. Tiap pemakaian memotong batch **tertua** yang belum kedaluwarsa (green 12 bln, roast 8 mgg, bubuk 4 mgg) | urut (tanggal, seq) |
| **SMA-4** | Ramalan mingguan per SKU dari 4 minggu terakhir | F(t+1) = (Dt + Dt−1 + Dt−2 + Dt−3) / 4 |
| **MAPE** | Akurasi ramalan, kriteria Lewis: < 10% sangat akurat | (1/n) Σ \|A − F\| / A × 100% |
| **Safety stock** | Cadangan dari naik-turunnya penjualan (σ) | SS = z × σ × √LT; z = 1,65 (≈95%) |
| **ROP** | Kapan sangrai/beli; dashboard menandai SKU di bawah ROP | ROP = d̄ × LT + SS; green: ḡ × LTp/7 + SSg |
| **Rekomendasi sangrai** | kg roast minggu ini | R = maks(0, D + SS − S) |
| **Rekomendasi beli** | kg green + tanggal beli paling lambat | G = R ÷ 0,82 ÷ 0,96; B = maks(0, G + Gs + SSg − Sg) |
| **Arus informasi / bullwhip** | Rantai Dopy pendek; bullwhip **tidak diukur**. Pembelian kini berbasis data penjualan, tidak borongan tebakan | – |

**Contoh angka** (deret Tabel 2, {{cek: data asli catatan pemilik atau ilustrasi}}): F(9) = 20,50 kg, MAPE = 6,0025%, SS = 2,16 kg, ROP = 22,16 kg, sangrai 17,66 kg, beli green 15,18 kg. **Data penjualan 16 minggu di demo = data contoh, bukan data riil.**

## 6. Pertanyaan dosen yang mungkin
1. **Kenapa SMA-4?** Permintaan kopi Dopy relatif stabil dan rumusnya bisa dihitung ulang pemilik. Pada deret Tabel 2, MAPE-nya 6% (sangat akurat).
2. **Beda safety stock dan ROP?** Safety stock = cadangan untuk ketidakpastian permintaan. ROP = batas stok saat harus sangrai/beli lagi, yaitu permintaan selama lead time + safety stock.
3. **Kenapa dibagi 0,82 dan 0,96?** 1 kg green jadi 0,82 kg roast (air menguap), dan ±4% biji cacat dibuang saat sortasi. Jadi green yang dibeli harus lebih banyak.
4. **Fokusnya B2B?** Tidak. Sistem melayani **kafe langganan dan konsumen akhir**; kasir memilih segmen, dan ramalan memakai penjualan keduanya.
5. **Ada bullwhip di Dopy?** Tidak diukur, karena rantainya pendek dan tanpa distributor. Tapi gejala serupa (beli borongan tanpa data) ditekan dengan rekomendasi berbasis data penjualan.
6. **Kenapa tidak pakai EOQ?** Biaya pesan dan biaya simpan Dopy belum dicatat. Sistem memakai model probabilistik (SS + ROP) yang mengikuti ramalan mingguan.
7. **Sudah diuji ke pemilik?** **Belum.** Hasil sistem baru dicocokkan dengan hitungan manual (F5–F9, MAPE, Tabel 3). Uji coba bersama pemilik dan data riil masuk saran pengembangan.
8. **Datanya disimpan di mana?** Di peramban tiap pengguna (demo). Basis data awan dengan login adalah rencana berikutnya.

*Aplikasi: https://scm.tiyoouw.app · Kelompok 3 · versi 17 Des 2026*
