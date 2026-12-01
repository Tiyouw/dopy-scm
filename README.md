# Dopy SCM — Sistem Informasi Persediaan & Peramalan Permintaan

Aplikasi demo untuk tugas Supply Chain Management (Kelompok 3) dengan studi kasus **Dopy Coffee Roastery, Jember**.

- **URL live:** https://scm.tiyoouw.app (alamat lama https://dopy-scm.vercel.app tetap jalan)
- **Kode:** https://github.com/tiyouw/dopy-scm
- Bisa dipasang sebagai aplikasi (PWA): buka di Chrome/Safari, lalu pilih *Add to Home Screen* / *Instal aplikasi*.
- Semua data adalah **data contoh** yang tersimpan di peramban masing-masing (IndexedDB). Setiap penguji punya data sendiri. Tombol **Reset data demo** membuat ulang data awal.

## Akun demo (satu ketuk, tanpa kata sandi)

| Peran | Akses |
|---|---|
| **Owner** | Semua menu: Dashboard, Penjualan, Penerimaan, Produksi, Stok & Batch, Peramalan, Rekomendasi, Pemasok, Laporan, Pengaturan |
| **Staf Produksi/Gudang** | Dashboard, Penerimaan, Produksi, Stok & Batch (termasuk opname), Rekomendasi (lihat), Pemasok |
| **Kasir** | Dashboard, Penjualan (POS), Stok & Batch (lihat) |

Ganti peran dari menu samping (desktop) atau **Menu → Ganti peran** (ponsel).

## Skenario uji untuk tim

Kerjakan berurutan sebagai **Owner** (kecuali disebut lain). Centang bila hasilnya sesuai.

1. **Masuk.** Buka https://scm.tiyoouw.app → ketuk **Owner**. Dashboard tampil dengan kartu stok Green bean / Roast bean / Bubuk, grafik, peringatan, dan rekomendasi sangrai.
2. **Cek Tabel 2 proposal.** Menu **Peramalan** → SKU *Roast bean Arabika 200 g*, periode *8 minggu terakhir*. Tabel harus berisi aktual 20, 18, 21, 19, 22, 20, 19, 21; ramalan 19,50 · 20,00 · 20,50 · 20,00; minggu 9 = **20,50**; **MAPE = 6,0025%** dengan kategori *Sangat akurat*.
3. **Perbandingan akurasi.** Di halaman yang sama, buka bagian lipat **Perbandingan akurasi (MAPE/MAD)**. SMA-4 bertanda *Dipakai*; WMA-4 dan SES hanya pembanding. Geser **Alpha SES**: MAPE SES berubah dan label *MAPE terkecil* pindah ke metode dengan MAPE terendah.
4. **Penerimaan.** Menu **Penerimaan** → pemasok *KT Argopuro Arabika*, 30 kg, Rp95.000/kg, no. batch `UJI-001` → **Simpan**. Baris baru muncul di riwayat dengan status sortasi *Belum*.
5. **Sortasi.** Menu **Produksi → 1. Sortasi** → pilih batch `UJI-001`, biarkan berat cacat kosong (otomatis 4% = 1,2 kg) → **Simpan**. Hasil: green bersih 28,80 kg.
6. **Sangrai.** **2. Sangrai** → Arabika, 20 kg. Pratinjau menunjukkan hasil 16,40 kg (yield 82%) dan batch green yang dipotong **dari yang tertua** → **Simpan**. Catat nomor batch `RB-ARA-…`.
7. **Giling (opsional).** **3. Giling** → Arabika 5 kg → hasil 4,95 kg bubuk (susut 1%).
8. **Kemas.** **4. Kemas** → Roast bean, Arabika, 200 g, 50 pcs → **Simpan**. Catat nomor batch `PR-ARA200-…`.
9. **Kemas green langsung.** **4. Kemas** → Green bean, Robusta, 1 kg, 3 pcs → berhasil tanpa sangrai.
10. **Jual FIFO.** Ganti peran ke **Kasir** → **Penjualan** → *Konsumen akhir* → filter *Roast bean* → ketuk *Arabika 200 g* lalu ubah jumlah sampai lebih besar dari stok batch lama → **Simpan transaksi**. Kartu hasil menunjukkan batch yang dipotong: batch lama habis lebih dulu, baru batch `PR-ARA200-…` yang baru.
11. **Jual B2B.** Pilih *Kafe langganan (B2B)* → *Kafe Tegal Boto* → beli Roast bean Arabika 1 kg × 2 → harga sudah diskon 5%.
12. **Stok & Batch.** Dari kartu transaksi, ketuk **Lihat sisa batch di Stok & Batch** (atau buka menunya: halaman langsung menampilkan item yang terakhir berubah). Kolom *Terpakai* dan *Sisa* batch tertua sudah turun, baris berwarna = dipotong hari ini; ketuk baris untuk riwayat batch (no. INV). Bila menu ini sedang terbuka di tab lain, angkanya ikut berubah tanpa reload. Tab **Kartu stok** menampilkan mutasi masuk/keluar dan saldo.
13. **Stock opname.** Tab **Stock opname** → pilih batch → isi jumlah fisik lebih kecil 1 → alasan *Kemasan rusak/bocor* → **Simpan**. Kartu stok mencatat mutasi *Stock opname*.
14. **Rekomendasi.** Menu **Rekomendasi** → lihat 11 langkah perhitungan (ramalan → safety stock → ROP → kg sangrai → green dibutuhkan → green dibeli). Tiap langkah dan parameter punya penjelasan singkat dan tombol **apa ini?** (arti, rumus, contoh angka). Ubah **z** menjadi 2,33 → angka safety stock dan kg sangrai naik.
15. **Pemasok.** Menu **Pemasok** → tiap pemasok punya % biji cacat, % tepat waktu, dan tren harga.
16. **Laporan.** Menu **Laporan** → unduh salah satu **CSV**, lalu **Cetak / Simpan PDF**.
17. **Pengaturan.** Ubah *Rendemen sangrai* menjadi 80% → buka Produksi → Sangrai: pratinjau hasil memakai 80%.
18. **Reset.** **Pengaturan → Reset data demo** → konfirmasi. Transaksi uji hilang dan data contoh kembali.
19. **Ponsel & PWA.** Buka di ponsel: navigasi bawah, tabel bisa digeser, dan aplikasi bisa dipasang ke layar utama.

Laporkan temuan dengan nomor langkah, peran, dan tangkapan layar.

## Naskah demo 5 menit

| Waktu | Yang ditunjukkan | Kalimat kunci |
|---|---|---|
| 0:00–0:30 | Halaman login | "Masalah Dopy: stok dicatat manual, FIFO tidak konsisten, tidak ada dasar berapa kg harus disangrai dan dibeli. Ini satu tempat untuk semuanya. Ada tiga peran." Ketuk **Owner**. |
| 0:30–1:15 | Dashboard | Stok per bentuk (green, roast, bubuk), grafik penjualan 16 minggu (kafe vs konsumen akhir), peringatan di bawah ROP dan batch hampir kedaluwarsa, serta rekomendasi sangrai minggu ini. |
| 1:15–2:15 | Penerimaan → Produksi | Terima 30 kg Arabika → Sortasi (cacat 4%) → Sangrai 20 kg: "hasil 16,4 kg karena yield 82%, dan sistem memotong green bean batch tertua lebih dulu" → Kemas 50 × 200 g dengan nomor batch otomatis. |
| 2:15–3:00 | Penjualan (peran Kasir) | Jual roast Arabika 200 g melebihi stok batch lama. "Lihat: batch lama dipotong habis dulu, baru batch baru. Ini FIFO otomatis." |
| 3:00–4:00 | Peramalan | Tabel SMA-4 persis Tabel 2 proposal: F5 = 19,50 … F9 = 20,50, MAPE 6,0025%, MAD 1,25 kg, kategori Lewis *sangat akurat*. Buka *Perbandingan akurasi*: "WMA-4 dan SES hanya pembanding untuk membuktikan SMA-4 sudah tepat." |
| 4:00–4:40 | Rekomendasi | "Ramalan + safety stock − stok = kg sangrai; ÷ yield ÷ (1 − sortasi) = green dibutuhkan; dikurangi stok green = green yang harus dibeli." Ubah z → angka berubah. |
| 4:40–5:00 | Laporan + penutup | Ekspor CSV / cetak PDF. "Pengembangan lanjut sesuai proposal 6.3: portal self-order B2B, peramalan adaptif, dan database cloud." |

## Teknologi

- Vite + React 18 + TypeScript + Tailwind CSS, Recharts, vite-plugin-pwa.
- Penyimpanan: IndexedDB di balik antarmuka `DataRepository` (`src/data/repository.ts`). Lapisan ini dapat diganti implementasi cloud tanpa mengubah halaman.
- Logika domain murni di `src/domain/` (peramalan, FIFO, konversi rendemen, rekomendasi, operasi, data contoh).

## Menjalankan secara lokal

Butuh Node.js 18+ dan npm. Tidak ada variabel lingkungan atau kunci API yang diperlukan.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit test (Vitest)
npx playwright install chromium
npm run e2e          # Playwright e2e (Chromium bawaan Playwright, 1440 px & 390 px)
npm run build        # hasil build statis di dist/
```

Deploy: proyek Vite statis biasa (Vercel membaca `vercel.json`; build `npm run build`, output `dist`).

## Struktur folder

```
src/domain/   logika murni: forecast.ts (SMA/WMA/SES, MAPE, MAD), inventory.ts (FIFO, rendemen),
              recommend.ts (safety stock, ROP, kg sangrai/beli), ops.ts (penerimaan, produksi, jual, opname), seed.ts
src/data/     penyimpanan IndexedDB (repository.ts) dan state + sinkron antar-tab (store.ts)
src/pages/    satu file per menu
e2e/          tes Playwright
docs/         PRD dan ringkasan demo
scripts/      pembuat PDF/screenshot dokumen
```

## Pengujian

- **Unit test (Vitest, 17 tes):** SMA-4 dari data Tabel 2 menghasilkan F5..F9 = 19,50; 20,00; 20,50; 20,00; 20,50 dan MAPE = 6,0025%. MAD Tabel 2 = 1,25 kg. Juga diuji WMA-4, SES, kategori Lewis, alokasi FIFO, potong batch tertua saat kasir menjual beserta riwayat per batch, konversi rendemen, rumus rekomendasi/safety stock/ROP, alur operasi, dan rekonsiliasi data contoh.
- **E2E (Playwright, 4 skenario × 2 viewport):** terima → sortasi → sangrai → kemas → jual FIFO → peramalan → rekomendasi (termasuk penjelasan parameter); batas akses peran; reset data demo; penjualan kasir langsung terlihat di Stok & Batch, juga di tab lain tanpa reload. Tes juga memeriksa tidak ada error di console.

## Dokumen

- `docs/RINGKASAN-DEMO.md`, `docs/RINGKASAN-DEMO.pdf`: contekan presentasi 2 halaman (alur, peran, rumus, pertanyaan dosen).
- `docs/PRD.md`, `docs/PRD.docx`, `docs/PRD.pdf`: Product Requirements Document.
- `docs/screenshots/`: tangkapan layar aplikasi yang sudah di-deploy.

## Penyederhanaan demo

- Data disimpan per peramban (tanpa server/akun). Tab-tab di peramban yang sama saling sinkron, tetapi data tidak tersinkron antarperangkat (HP dan laptop punya data sendiri-sendiri).
- Login tanpa kata sandi, hanya pemilihan peran.
- Stok kemasan (pouch) tidak dilacak per pcs. Pemasok kemasan hanya dicatat penerimaannya untuk evaluasi kinerja.
- Rekomendasi sangrai dihitung per jenis kopi dari permintaan setara roast bean (roast + bubuk). Rekomendasi per SKU kemasan tidak dibuat.
- Harga jual per kg diatur di Pengaturan. Harga kemasan dihitung otomatis dengan premi ukuran kecil.
