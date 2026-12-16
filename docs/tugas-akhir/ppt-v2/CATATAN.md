# PPT v2: redesign arah B "Kartu & Ikon"

Sumber materi: `sumber.pptx` (salinan read-only `PPT-SCM.pptx` dari Drive, 17 slide, diunduh 16 Des 2026).
Isinya diinventaris per slide di `isi-per-slide.md`; gambar aslinya ada di `sumber-media/`.

## Hasil

| File | Isi |
|---|---|
| `ppt-redesign.pptx` | 20 slide 16:9, semua teks, tabel, dan grafik bisa diedit (bukan gambar) |
| `ppt-redesign.pdf` | ekspor PDF dari versi Google Slides (font Plus Jakarta Sans tertanam) |
| `png/slide-NN.png` | render per slide (Chromium bawaan Playwright) |
| `arah/` | 3 arah desain awal (A/B/C) yang dipilih owner |

Di Drive, folder **SCM Dopy - Tugas Akhir Kelompok 3 / PPT** ada tiga file baru. `PPT-SCM.pptx` yang lama nggak diubah.
- `PPT-SCM redesign.pptx`
- `PPT-SCM redesign.pdf`
- `PPT-SCM redesign (Google Slides)`: versi Slides asli, font sudah diset ke Plus Jakarta Sans

Perubahan susunan dibanding sumber:
- 17 slide jadi 20, karena tiga slide dipecah supaya body tetap minimal 18 pt:
  - slide 8 (rumus) jadi slide 8–9
  - slide 14 (Tabel 3) jadi slide 15–16
  - slide 17 (rujukan) jadi slide 19–20
- Materinya sama persis, nggak ada yang ditambah atau dibuang. Satu-satunya tambahan visual adalah grafik aktual vs ramalan di slide 14, yang datanya diambil dari Tabel 2 itu sendiri.

## Font: Plus Jakarta Sans

- **Google Slides (dipakai untuk presentasi):** buka `PPT-SCM redesign (Google Slides)`. Font-nya sudah benar.
  Kalau `.pptx` diimpor ulang ke Slides, Slides akan mengganti fontnya jadi Arial. Jalankan
  `build/gslides_fonts.py ID` untuk mengembalikannya, atau pilih semua teks lalu set fontnya ke Plus Jakarta Sans.
- **PowerPoint:** font ini nggak ikut tertanam di `.pptx`. Cara aman:
  1. Pasang dulu Plus Jakarta Sans di laptop presentasi (gratis, Google Fonts, file `PlusJakartaSans-*.ttf`),
     lalu tutup dan buka lagi PowerPoint.
  2. Atau presentasikan dari `ppt-redesign.pdf`, karena font-nya sudah tertanam dan tampilannya pasti sama.
  3. Jangan pakai "Replace Fonts" ke Calibri atau Arial tanpa mengecek. Lebar huruf yang berbeda bisa mengubah letak
     baris di kartu yang padat (slide 5, 6, 17).
- Jarak baris ditulis sebagai kelipatan (bukan "exactly"). Alasannya, Slides membaca jarak baris "exactly" sekitar
  20% lebih renggang.

## Cara membangun ulang

Dari root repo (Chromium bawaan Playwright, bukan msedge):

```sh
python docs/tugas-akhir/ppt-v2/build/gen_html.py           # build/slides.html (sumber tata letak)
CHROMIUM_PATH=... node docs/tugas-akhir/ppt-v2/build/export_layout.mjs   # ukur, cek luber/tabrakan/ukuran/kontras, png/
python docs/tugas-akhir/ppt-v2/build/build_pptx.py         # ppt-redesign.pptx
python docs/tugas-akhir/ppt-v2/check_isi.py                # cek kelengkapan isi terhadap isi-per-slide.md
```

`export_layout.mjs` menolak hasil kalau ada teks yang luber, teks yang saling tumpang-tindih, teks yang menabrak
footer, body di bawah 24 px (18 pt), caption di bawah 16 px (12 pt), atau kontras di bawah 4,5:1.

## Hasil cek kelengkapan (`check_isi.py`, 16 Des 2026)

- **Teks sumber:** 313 butir. 305 ada persis. 8 lewat urutan kata, yaitu teks yang dipecah ke kartu atau label:
  kata kunci, empat masalah bernomor di slide 2, dan tiga arus di slide 4. Nggak ada yang hilang.
- **Angka:** semua angka sumber ada di slide yang sesuai.
- **Rujukan:** 31/31 ada persis.
- **Teks baru di luar sumber:** 0. Penanda pemecahan "(1/2)/(2/2)" dan label kartu (MENU, YANG DIKERJAKAN,
  KATA KUNCI:, DEMO:, TIGA ARUS [12]:) diizinkan sebagai penataan.
- **Gambar `sumber-media/`:** 9/9 dipakai.
- **Ukuran huruf:** terkecil 12 pt, hanya di label, header tabel, footer, nomor slide, dan caption gambar. Body minimal 18 pt.
