---
title: "Ringkasan Demo: Dopy SCM"
subtitle: "Contekan presentasi · Kelompok 3 · https://dopy-scm.vercel.app"
---

## 1. Sistem ini untuk apa?

Dopy Coffee Roastery (Jember) mencatat stok secara manual, FIFO tidak konsisten, dan tidak punya dasar hitungan **berapa kg yang harus disangrai dan dibeli**. Dopy SCM menyatukan semuanya: stok per batch, FIFO otomatis, ramalan permintaan mingguan (SMA-4), lalu rekomendasi kg sangrai dan kg green bean yang harus dibeli.

## 2. Peran (login satu ketuk, tanpa kata sandi)

| Peran | Yang dikerjakan |
|---|---|
| **Owner** | Semua menu: dashboard, peramalan, rekomendasi, pemasok, laporan, pengaturan |
| **Staf Produksi/Gudang** | Penerimaan green bean, sortasi, sangrai, giling, kemas, stok & stock opname |
| **Kasir** | Penjualan (POS) dengan potong stok FIFO otomatis, cek stok |

## 3. Alur utama (urutan demo)

**Penerimaan** green bean (dapat no. batch) → **Sortasi** (buang cacat ±4%) → **Sangrai** (yield 82%) → **Giling** (opsional, susut 1%) → **Kemas** 200 g / 500 g / 1 kg (no. batch baru) → **Jual** di POS: stok dipotong dari **batch tertua dulu (FIFO)**, terlihat di *Stok & Batch* (kolom Terpakai/Sisa + riwayat per batch) → **Peramalan** SMA-4 dari data penjualan mingguan → **Rekomendasi**: kg sangrai dan kg green bean yang harus dibeli minggu ini.

## 4. Rumus, satu baris masing-masing

| Rumus | Artinya |
|---|---|
| **FIFO** | Barang yang masuk/dibuat lebih dulu dijual/dipakai lebih dulu (kopi punya umur simpan). |
| **SMA-4:** F(t+1) = (D(t) + D(t−1) + D(t−2) + D(t−3)) / 4 | Ramalan minggu depan = rata-rata penjualan 4 minggu terakhir. |
| **MAPE** = rata-rata \|aktual − ramalan\| / aktual × 100% | Rata-rata meleset dalam persen. < 10% = sangat akurat (Lewis, 1982). Contoh Tabel 2: **6,0025%**. |
| **MAD** = rata-rata \|aktual − ramalan\| | Rata-rata meleset dalam kg (Tabel 2: 1,25 kg). |
| **Safety stock:** SS = z × σ × √LT | Stok cadangan kalau penjualan lebih ramai dari ramalan. |
| **z** (1,65 = 95%) | Target layanan: seberapa yakin tidak kehabisan stok. |
| **σ** (sigma) | Seberapa naik-turun permintaan mingguan (simpangan baku). |
| **Lead time (LT)** | Waktu tunggu dari keputusan sampai barang siap jual (bawaan 1 minggu). |
| **ROP** = rata-rata mingguan × LT + SS | Titik pesan ulang: stok di bawah ini → segera sangrai/beli. |
| **Sangrai** = max(0, ramalan + SS − stok) | Kg roast bean yang perlu disangrai minggu ini. |
| **Green dibutuhkan** = roast ÷ yield ÷ (1 − sortasi) | Roast 16,8 kg ÷ 0,82 ÷ 0,96 ≈ 21,3 kg green mentah. |
| **Green dibeli** = max(0, kebutuhan − stok green) | Yang benar-benar harus dibeli ke pemasok. |

## 5. Pertanyaan dosen yang mungkin muncul

**Kenapa SMA-4, bukan metode lain?** Sesuai proposal: sederhana, bisa dihitung pemilik tanpa software khusus, dan permintaan kopi relatif stabil. MAPE 6% sudah "sangat akurat".

**Lalu kenapa ada WMA-4 dan SES di menu Peramalan?** Hanya pembanding (dilipat, label "pembanding saja") untuk membuktikan SMA-4 sudah tepat. Proposal §6.3: metode adaptif dipakai bila MAPE bulanan > 10%. Ramalan yang dipakai sistem tetap SMA-4.

**Bagaimana FIFO dijamin?** Setiap potong stok (sangrai, giling, kemas, jual) mengurutkan batch dari tanggal tertua. Struk transaksi menampilkan batch yang dipotong; menu Stok & Batch menampilkan Terpakai/Sisa dan riwayat per batch. Ada unit test dan e2e test untuk ini.

**Kalau stok fisik beda dengan sistem?** Stock opname per batch dengan alasan wajib, tercatat di kartu stok.

**Dari mana data penjualannya?** Data contoh 16 minggu; 8 minggu terakhir Roast Arabika 200 g sama persis dengan Tabel 2 proposal.

**Datanya disimpan di mana? Kenapa tiap HP beda?** Demo menyimpan data di peramban masing-masing (IndexedDB), jadi tiap penguji punya data sendiri. Lapisan penyimpanan (`DataRepository`) sudah dipisah supaya bisa diganti database cloud.

**Kodenya di mana, pakai apa?** Repositori GitHub: **https://github.com/tiyouw/dopy-scm** (publik). Stack: **React 18 + TypeScript + Vite + Tailwind CSS**, grafik Recharts, PWA (bisa dipasang di HP), di-deploy di **Vercel**. Logika di `src/domain/` (forecast.ts, inventory.ts, recommend.ts, ops.ts), halaman di `src/pages/`.

**Bagaimana mengujinya?** 17 unit test (Vitest), termasuk Tabel 2 → MAPE 6,0025%, dan 4 skenario e2e (Playwright) di layar laptop dan HP.

**Pengembangan berikutnya?** Database cloud + login sungguhan, portal pesan mandiri untuk kafe B2B, pemilihan metode ramalan otomatis per SKU.
