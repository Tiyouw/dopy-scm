"""Builds ppt-draft.pptx (python-pptx) and an HTML preview of the same slide spec.

The preview (ppt-preview/slides.html) is rendered to PNG with Playwright's bundled headless Chromium
by render_ppt.mjs, which also reports any text box whose text overflows.

Usage (from docs/tugas-akhir):  python build_ppt.py [--shots]
  --shots  put the app screenshots in (after they are re-captured from the fixed app);
           without it the demo slides show placeholders.
"""
import html
import re
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt
from pptx.oxml.ns import qn
from pptx.oxml.xmlchemy import OxmlElement

HERE = Path(__file__).parent
SHOTS = '--shots' in sys.argv
W, H = 1280, 720  # design units = px of the preview; 1 px = 9525 EMU (13.333 x 7.5 in)
FONT = 'Calibri'

C = dict(esp='2b1d16', esp7='3d2a20', esp6='5a4033', cream='f6f1ea', cream2='ece3d7', cream3='dfd2c1',
         car='b8672e', car1='f6e6d8', leaf='4f7a45', leaf1='e3eedf', white='ffffff', muted='7a6a5f')

# ---------- slide spec helpers ----------
def T(x, y, w, h, text, size=20, color='esp', bold=False, align='l', fill=None, valign='t', pad=0, italic=False, mono=False):
    return dict(k='text', x=x, y=y, w=w, h=h, text=text, size=size, color=color, bold=bold, align=align,
                fill=fill, valign=valign, pad=pad, italic=italic, mono=mono)

def R(x, y, w, h, fill, line=None, radius=True):
    return dict(k='rect', x=x, y=y, w=w, h=h, fill=fill, line=line, radius=radius)

def I(x, y, w, h, path, placeholder=None):
    return dict(k='img', x=x, y=y, w=w, h=h, path=path, placeholder=placeholder)

def TB(x, y, w, rows, colw, size=16, rowh=40, hl=None):
    return dict(k='table', x=x, y=y, w=w, rows=rows, colw=colw, size=size, rowh=rowh, hl=hl or [])

def shot(x, y, w, h, file, label):
    """App screenshot, or a placeholder until screenshots are re-captured from the fixed app."""
    if SHOTS:
        return [R(x, y, w, h, 'white', line='cream3'), I(x + 4, y + 4, w - 8, h - 8, f'screenshots/crop/{file}')]
    return [R(x, y, w, h, 'cream2', line='cream3'),
            T(x, y + h / 2 - 40, w, 80, f'[Tangkapan layar: {label}]\nscreenshots/{file}\n(diambil ulang dari versi yang sudah diperbaiki)',
              size=13, color='muted', align='c', italic=True)]

def header(n, kicker, title):
    return [R(0, 0, W, 720, 'cream', radius=False),
            T(64, 40, 900, 26, kicker.upper(), size=13, color='car', bold=True),
            T(64, 66, 1150, 60, title, size=32, color='esp', bold=True),
            R(64, 132, 72, 5, 'car', radius=False),
            T(1120, 676, 100, 24, str(n), size=12, color='muted', align='r'),
            T(64, 676, 800, 24, 'Kelompok 3 · Sistem Informasi Persediaan & Peramalan · Dopy Coffee Roastery', size=11, color='muted')]

def card(x, y, w, h, title, body, accent='car', size=15, tsize=18):
    return [R(x, y, w, h, 'white', line='cream3'), R(x, y, 6, h, accent, radius=False),
            T(x + 22, y + 16, w - 40, 30, title, size=tsize, bold=True),
            T(x + 22, y + 50, w - 40, h - 60, body, size=size, color='esp6')]

S = []  # slides
# Isi slide mengikuti jurnal-perbaikan.md (versi perbaikan 6 Des 2026): sitasi bernomor [1]–[31] sesuai artikel,
# tanpa PWA/unit test/e2e, Prototype tanpa klaim uji coba bersama pemilik. {{...}} = highlight kuning (wajib dicek).

# 1. Judul
S.append([R(0, 0, W, H, 'esp', radius=False), R(0, 0, 18, H, 'car', radius=False),
          T(90, 84, 1000, 30, 'TUGAS AKHIR SUPPLY CHAIN MANAGEMENT · KELOMPOK 3', size=15, color='car', bold=True),
          T(90, 122, 1100, 160, 'Sistem Informasi Persediaan Berbasis Web dengan Metode FIFO dan Peramalan Simple Moving Average untuk Usaha Penyangraian Kopi Skala Mikro', size=36, color='cream', bold=True),
          T(90, 292, 1100, 30, 'Studi kasus: Dopy Coffee Roastery, Kabupaten Jember', size=19, color='cream3'),
          T(90, 330, 1100, 30, 'Kata kunci: sistem informasi persediaan; FIFO; simple moving average; MAPE; rantai pasok kopi', size=15, color='cream3', italic=True),
          R(90, 392, 80, 4, 'car', radius=False),
          T(90, 414, 1100, 60, 'Rhenata Evrilia Putri*¹ · Dewi Andini Putri¹ · Nathania Eka Yanuamalia¹ · Ahimsa Jenar Bramsaifstyo Kusuma¹',
            size=18, color='cream', bold=True),
          T(90, 480, 1100, 28, '¹{{cek: Program Studi, Fakultas, Universitas}}', size=15, color='cream3'),
          T(90, 514, 1100, 28, '*Korespondensi: {{cek: e-mail penulis korespondensi (bertanda *)}}', size=15, color='cream3'),
          T(90, 640, 900, 30, 'Demo: https://scm.tiyoouw.app', size=14, color='cream3')])

# 2. Latar belakang & masalah
s = header(2, 'Latar belakang', 'Pencatatan manual membuat stok dan keputusan sangrai tidak terukur')
s += [T(64, 160, 520, 470, 'Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro di Kabupaten Jember. Produknya green bean, roast bean, dan kopi bubuk untuk kafe langganan dan konsumen akhir.\n\n3 jenis kopi × 3 bentuk × 3 kemasan = 27 SKU.\n\nNilai tambah terbesar rantai pasok kopi ada di pengolahan: 54,40% pada kopi arabika di Jember [7], jadi penyangraian paling menuntut ketelitian.\n\nAkurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia [8].', size=17, color='esp6')]
probs = [('Kelebihan stok green bean', 'dibeli borongan tanpa hitungan permintaan'),
         ('Kekurangan stok saat ramai', 'kapasitas sangrai terbatas'),
         ('Selisih stok & FIFO tidak konsisten', 'pencatatan manual tanpa prosedur baku'),
         ('Informasi tersebar', 'WhatsApp, buku, spreadsheet: tidak ada angka berapa kg disangrai/dibeli')]
for i, (a, b) in enumerate(probs):
    s += card(640, 160 + i * 122, 576, 108, f'{i + 1}. {a}', b, size=15)
S.append(s)

# 3. Tujuan
s = header(3, 'Tujuan', 'Merancang dan membangun sistem informasi persediaan berbasis web')
goals = [('Pencatatan per batch', 'penerimaan, sortasi, sangrai, giling, kemas, dan jual tercatat per batch dengan FIFO otomatis'),
         ('Peramalan SMA-4', 'meramalkan permintaan mingguan dengan simple moving average 4 minggu, akurasinya diukur dengan MAPE'),
         ('Rekomendasi', 'mengubah ramalan menjadi kg roast yang disangrai dan kg green bean yang dibeli (safety stock & ROP)'),
         ('Skala usaha mikro', 'sederhana, bisa dibuka dari ponsel, dan hitungannya bisa diperiksa ulang pemilik')]
for i, (a, b) in enumerate(goals):
    x = 64 + (i % 2) * 584
    y = 170 + (i // 2) * 200
    s += [R(x, y, 560, 176, 'white', line='cream3'),
          T(x + 28, y + 22, 60, 60, str(i + 1), size=40, color='car', bold=True),
          T(x + 100, y + 30, 430, 34, a, size=22, bold=True),
          T(x + 100, y + 72, 430, 90, b, size=17, color='esp6')]
S.append(s)

# 4. Konsep: rantai pasok & 3 arus
s = header(4, 'Konsep dasar SCM (1)', 'Rantai pasok dan tiga arusnya')
s += [T(64, 160, 360, 470, 'Supply chain management: koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai [1].\n\nTiga arus [12]:\n• Produk: pemasok → roastery → pelanggan\n• Keuangan: arah sebaliknya (pelanggan → kas → pemasok)\n• Informasi: pesanan & stok. Inilah yang putus di Dopy.', size=16, color='esp6'),
      I(440, 170, 776, 362, 'gambar/alur-rantai-pasok.png'),
      T(440, 540, 776, 40, 'Hulu: pemasok green bean & kemasan · Tengah: sortasi–sangrai–giling–kemas · Hilir: kafe & konsumen', size=13, color='muted', align='c')]
S.append(s)

# 5. Konsep: persediaan, FIFO, peramalan, SS/ROP
s = header(5, 'Konsep dasar SCM (2)', 'Persediaan, FIFO, peramalan, safety stock & ROP')
cs = [('Persediaan (inventory)', '''Barang yang disimpan untuk dipakai/dijual: green bean (bahan baku), roast bean & bubuk (barang jadi).
Terlalu banyak = modal tertahan & kopi menua.
Terlalu sedikit = pesanan tidak terpenuhi.
Di sistem: stok per batch untuk 27 SKU.'''),
      ('FIFO (first in, first out)', '''Batch yang masuk/dibuat lebih dulu dipakai/dijual lebih dulu [20], [21].
Penting karena kopi sangrai cepat turun kesegarannya.
Contoh: jual 4 bungkus → batch tertua habis dulu, sisanya dari batch berikutnya.'''),
      ('Peramalan (forecasting)', '''Memperkirakan permintaan minggu depan dari data penjualan sebelumnya.
SMA-4: F(t+1) = rata-rata 4 minggu terakhir.
Akurasi diukur dengan MAPE (< 10% = sangat akurat [26]).'''),
      ('Safety stock & ROP', '''Safety stock = stok cadangan bila penjualan lebih ramai dari ramalan [28]: SS = Z × σ × √LT.
Reorder point = titik pesan ulang: ROP = d̄ × LT + SS.
Roast pakai lead time sangrai, green bean pakai lead time pemasok.''')]
for i, (a, b) in enumerate(cs):
    x = 64 + (i % 2) * 584
    y = 160 + (i // 2) * 250
    s += card(x, y, 560, 230, a, b, accent=['car', 'leaf', 'esp6', 'car'][i], size=17, tsize=20)
S.append(s)

# 6. Metode
s = header(6, 'Metode', 'Tahapan penelitian dan metode perhitungan')
steps = ['Pengumpulan data\nwawancara pemilik +\nstudi kepustakaan', 'Perancangan\nUML: use case &\nactivity diagram',
         'Pengembangan\nmodel Prototype', 'Metode analisis\nFIFO · SMA-4 · MAPE\nsafety stock & ROP']
for i, t in enumerate(steps):
    x = 64 + i * 293
    s += [R(x, 156, 273, 108, 'esp' if i == 2 else 'white', line='cream3'),
          T(x, 162, 273, 96, t, size=15, bold=True, align='c', color='cream' if i == 2 else 'esp', valign='m')]
s += [T(64, 276, 1152, 46, 'Studi kasus rancang bangun pada Dopy Coffee Roastery. Prototype [19]: versi awal dibangun cepat dari hasil wawancara, lalu diperbaiki bertahap oleh tim pengembang sampai kebutuhan terpenuhi. Uji coba prototipe bersama pemilik belum dilakukan (tahap lanjutan).', size=15, color='esp6'),
      R(64, 336, 560, 300, 'white', line='cream3'),
      T(88, 350, 520, 30, 'Peramalan SMA-4 (mingguan)', size=20, bold=True),
      T(88, 388, 520, 40, '(1)  F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4', size=17, mono=True, color='car'),
      T(88, 436, 520, 190, 'Ramalan minggu depan = rata-rata permintaan 4 minggu terakhir [23].\nDipilih karena permintaan relatif stabil [24], [25] dan bisa dihitung ulang pemilik tanpa keahlian statistik.', size=16, color='esp6'),
      R(656, 336, 560, 300, 'white', line='cream3'),
      T(680, 350, 520, 30, 'Evaluasi akurasi: MAPE', size=20, bold=True),
      T(680, 388, 520, 40, '(2)  MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100%', size=16, mono=True, color='car'),
      T(680, 436, 520, 190, 'Rata-rata meleset dalam persen. Kriteria Lewis [26]:\n< 10% sangat akurat · 10–20% baik\n20–50% cukup · > 50% tidak akurat\nMinggu dengan aktual nol tidak dihitung [27].', size=16, color='esp6')]
S.append(s)

# 7. Perancangan UML
s = header(7, 'Perancangan sistem (UML)', 'Use case diagram dan activity diagram')
for i, (file, label, note) in enumerate((
        ('gambar/use-case-diagram.png', 'Use case diagram', 'Tiga aktor dengan hak akses berbeda: Owner, Staf Produksi/Gudang, dan Kasir.'),
        ('gambar/activity-diagram.png', 'Activity diagram', 'Alur dari penerimaan green bean sampai peramalan dan rekomendasi dari penjualan mingguan.'))):
    x = 64 + i * 584
    s += [R(x, 160, 560, 400, 'white', line='cream3'), I(x + 8, 168, 544, 384, file),
          T(x, 570, 560, 26, label, size=17, bold=True),
          T(x, 598, 560, 50, note, size=15, color='esp6')]
S.append(s)

# 8. Rumus rekomendasi (3)–(9)
s = header(8, 'Metode perhitungan', 'Safety stock, ROP, dan rekomendasi: Persamaan (3)–(9)')
s += [R(64, 160, 600, 476, 'white', line='cream3'),
      T(88, 176, 560, 30, 'Roast bean (lead time sangrai 1 minggu)', size=17, bold=True),
      T(88, 210, 560, 100, '(3)  SS = Z × σ × √LT\n(4)  ROP = d̄ × LT + SS\n(5)  R = maks(0, D + SS − S)', size=19, mono=True, color='car'),
      T(88, 326, 560, 30, 'Green bean (lead time pemasok, hari)', size=17, bold=True),
      T(88, 360, 560, 140, '(6)  G = R ÷ y ÷ (1 − s)\n(7)  SSg = Z × σg × √(LTp ÷ 7)\n(8)  ROPg = ḡ × LTp ÷ 7 + SSg\n(9)  B = maks(0, G + Gs + SSg − Sg)', size=19, mono=True, color='car'),
      T(88, 500, 560, 100, 'Tanggal beli paling lambat: saat sisa green bean setelah dipakai diperkirakan turun ke ROPg. Hasil ramalan diteruskan jadi keputusan, serupa [30].', size=15, color='esp6'),
      R(688, 160, 528, 476, 'white', line='cream3'),
      T(710, 176, 490, 30, 'Keterangan', size=17, bold=True),
      T(710, 214, 490, 412, 'Z = 1,65 (tingkat layanan 95%)\nσ, d̄ = simpangan baku & rata-rata permintaan mingguan\nLT = lead time sangrai (minggu)\n'
        'D = sisa kebutuhan roast minggu berjalan: ramalan roast + bubuk setara roast (susut giling 1%) − yang sudah terjual\n'
        'S = stok roast setara yang belum kedaluwarsa\nR = roast yang perlu disangrai\ny = rendemen sangrai 82% · s = cacat sortasi 4%\nG = green mentah untuk sangrai\n'
        'σg, ḡ = simpangan baku & rata-rata kebutuhan green mentah mingguan\nLTp = lead time pemasok (hari): arabika 5, robusta 3, liberika 7\n'
        'Gs = green untuk SKU green bean yang dijual mentah\nSg = stok green setara mentah\nB = green bean yang dibeli', size=16, color='esp6')]
S.append(s)

# 9. Peran & fitur
s = header(9, 'Sistem', 'Tiga peran, menu sesuai tugas')
s += [TB(64, 170, 1152, [['Peran', 'Menu', 'Yang dikerjakan'],
                         ['Owner', 'Semua menu', 'Dashboard, peramalan, rekomendasi, pemasok, laporan, pengaturan'],
                         ['Staf Produksi/Gudang', 'Penerimaan · Produksi · Stok & Batch · Rekomendasi · Pemasok', 'Terima green bean & kemasan, sortasi, sangrai, giling, kemas, stock opname'],
                         ['Kasir', 'Penjualan · Stok & Batch', 'POS dengan potong stok FIFO otomatis, cek stok']],
         [260, 420, 472], size=17, rowh=78),
      T(64, 520, 1152, 110, 'Laporan: 3 laporan (stok, penjualan, rekomendasi), ekspor CSV atau cetak PDF. Sistem berbasis web dan bisa dibuka dari ponsel: scm.tiyoouw.app. Versi demo belum memakai basis data bersama antarpengguna.', size=16, color='esp6')]
S.append(s)

# 10-12. Demo (two large screenshots per slide)
def demo(n, kicker, title, left, right):
    s = header(n, kicker, title)
    for i, (file, label, note) in enumerate((left, right)):
        x = 64 + i * 584
        s += shot(x, 165, 560, 350, file, label)
        s += [T(x, 525, 560, 26, label, size=17, bold=True),
              T(x, 553, 560, 100, note, size=15, color='esp6')]
    return s

S.append(demo(10, 'Demo (1)', 'Dashboard dan penjualan FIFO',
              ('02-owner-dashboard.png', 'Dashboard Owner', 'Stok per bentuk, rekomendasi per jenis, SKU di bawah ROP, batch mendekati kedaluwarsa, penjualan mingguan.'),
              ('18-kasir-penjualan-fifo.png', 'Penjualan (POS kasir)', 'Jual 4 bungkus Bubuk Liberika 200 g: −1 dari batch tertua, −3 dari batch berikutnya (FIFO).')))
S.append(demo(11, 'Demo (2)', 'Produksi dan stok per batch',
              ('11-produksi-sangrai.png', 'Produksi: Sangrai', '20 kg green bean → 16,40 kg roast (rendemen 82%); green dipotong dari batch tertua, hasilnya batch roast baru.'),
              ('19-kasir-stok-batch.png', 'Stok & Batch', 'Kolom awal, terpakai, sisa, kedaluwarsa, dan riwayat mutasi per batch. Batch kedaluwarsa dilewati FIFO.')))
S.append(demo(12, 'Demo (3)', 'Peramalan dan rekomendasi',
              ('03-owner-peramalan-sma4.png', 'Peramalan SMA-4', 'Ramalan F5–F9 sesuai Tabel 2, MAPE 6,0025% (sangat akurat), grafik aktual vs ramalan.'),
              ('04-owner-rekomendasi.png', 'Rekomendasi sangrai & beli', '14 langkah: SS/ROP roast dan green bean terpisah, tanggal beli paling lambat, bagian Penjelasan istilah.')))

# 13. Tabel 2 & MAPE
s = header(13, 'Hasil peramalan', 'Tabel 2: SMA-4 pada roast bean arabika kemasan 200 g (kg)')
s += [TB(64, 165, 700, [['Minggu', 'Aktual', 'Ramalan SMA-4', 'Selisih', 'Error (%)'],
                        ['1–4', '20; 18; 21; 19', '–', '–', '–'],
                        ['5', '22', '19,50', '2,50', '11,36'],
                        ['6', '20', '20,00', '0,00', '0,00'],
                        ['7', '19', '20,50', '1,50', '7,89'],
                        ['8', '21', '20,00', '1,00', '4,76'],
                        ['9', '?', '20,50', '–', '–']],
         [110, 190, 150, 120, 130], size=17, rowh=56, hl=[6]),
      R(800, 165, 416, 190, 'esp'),
      T(824, 180, 370, 26, 'MAPE', size=15, color='car', bold=True),
      T(824, 206, 370, 70, '6,0025%', size=50, color='cream', bold=True),
      T(824, 286, 370, 60, 'Sangat akurat (< 10%, kriteria Lewis [26])', size=16, color='cream3'),
      R(800, 375, 416, 182, 'white', line='cream3'),
      T(824, 390, 370, 160, 'F(5) = (20+18+21+19)/4 = 19,50\nF(9) = (22+20+19+21)/4 = 20,50\nMAPE = (11,36+0+7,89+4,76)/4\n= 6,0025%', size=16, mono=True, color='esp6'),
      T(64, 570, 1152, 34, 'Ramalan minggu ke-9 (20,50 kg) menjadi dasar rekomendasi sangrai. Menu Peramalan menampilkan F5–F9 dan MAPE yang sama dengan hitungan manual.', size=15, color='esp6'),
      T(64, 610, 1152, 28, 'Sumber deret Tabel 2: {{cek: Tabel 2 data asli pemilik atau ilustrasi}}', size=15, color='esp6')]
S.append(s)

# 14. Contoh rekomendasi (Tabel 3 artikel)
s = header(14, 'Hasil rekomendasi', 'Tabel 3: dari ramalan ke kg sangrai dan kg green bean')
s += [TB(64, 160, 790, [['Langkah', 'Perhitungan', 'Hasil'],
                        ['Ramalan minggu ke-9', 'F(9)', '20,50 kg'],
                        ['Simpangan baku 8 minggu', 'σ(20, 18, 21, 19, 22, 20, 19, 21)', '1,309 kg'],
                        ['Safety stock (3)', '1,65 × 1,309 × √1', '2,16 kg'],
                        ['Reorder point (4)', '20,00 × 1 + 2,16', '22,16 kg'],
                        ['Roast disangrai (5)', '20,50 + 2,16 − 5', '17,66 kg'],
                        ['Green untuk sangrai (6)', '17,66 ÷ 0,82 ÷ 0,96', '22,43 kg'],
                        ['Simpangan baku green', '1,309 ÷ 0,82 ÷ 0,96', '1,663 kg'],
                        ['Safety stock green (7)', '1,65 × 1,663 × √(7 ÷ 7)', '2,74 kg'],
                        ['Green dibeli (9)', '22,43 + 2,74 − 10', '15,18 kg']],
         [250, 380, 160], size=15, rowh=40, hl=[5, 9]),
      R(880, 160, 336, 400, 'white', line='cream3'),
      T(902, 176, 296, 30, 'Asumsi contoh', size=19, bold=True),
      T(902, 212, 296, 340, 'Hanya deret Tabel 2\nAwal minggu (belum ada penjualan)\nZ = 1,65 (layanan 95%)\nd̄ = 20,00 kg (rata-rata 8 minggu)\nLead time sangrai = 1 minggu\nLead time pemasok = 7 hari\nRendemen 82%, sortasi 4%\nStok contoh: roast 5 kg, green 10 kg', size=16, color='esp6'),
      T(64, 576, 1152, 64, 'Di aplikasi (data contoh, 4 Des 2026): sisa kebutuhan arabika 25,43 kg, perlu disangrai 12,55 kg (setara 15,94 kg green mentah); stok green 165,63 kg masih cukup, jadi beli 0 kg dan pesan berikutnya paling lambat 11 Des 2026.', size=15, color='esp6')]
S.append(s)

# 15. Kesimpulan
s = header(15, 'Kesimpulan', 'Satu tempat untuk stok, FIFO, ramalan, dan keputusan')
pts = ['Stok tercatat per batch dan dipotong otomatis saat transaksi: satu sumber data, arus informasi dari penjualan (hilir) ke pengadaan (hulu) tersambung.',
       'FIFO otomatis di setiap tahap (sangrai, giling, kemas, jual), batch kedaluwarsa dilewati, dan batch yang dipotong tampil di struk & riwayat batch.',
       'SMA-4 pada SKU acuan: ramalan minggu berikutnya 20,50 kg, MAPE 6,0025% → sangat akurat menurut kriteria Lewis [26].',
       'Ramalan langsung jadi keputusan: kg roast yang disangrai, kg green bean yang dibeli, dan tanggal beli paling lambat.']
for i, p in enumerate(pts):
    s += [T(64, 160 + i * 94, 60, 60, '✓', size=28, color='leaf', bold=True),
          T(120, 165 + i * 94, 1096, 80, p, size=18, color='esp')]
s += [R(64, 548, 1152, 100, 'car1'),
      T(88, 560, 1110, 80, 'Keterbatasan: versi demo belum memakai basis data bersama antarpengguna, prototipe belum diujicobakan bersama pemilik, dan evaluasi akurasi baru empat minggu pada satu SKU acuan.', size=16, color='esp')]
S.append(s)

# 16. Saran / roadmap
s = header(16, 'Saran', 'Pengembangan berikutnya')
rm = [('Notifikasi ponsel', 'Peringatan ke ponsel pemilik saat stok melewati safety stock & ROP, melengkapi dashboard'),
      ('Peramalan adaptif', 'Weighted moving average atau exponential smoothing [31] bila MAPE bulanan > 10%'),
      ('Portal kafe', 'Kafe langganan cek stok dan pre-order sendiri'),
      ('Kinerja pemasok', 'Catat biji cacat, harga, dan ketepatan waktu kirim'),
      ('Cloud & uji coba', 'Basis data awan + login, uji coba prototipe bersama pemilik, uji akurasi pada data operasional nyata')]
for i, (a, b) in enumerate(rm):
    x = 64 + i * 232
    s += [R(x, 190, 212, 360, 'white', line='cream3'), R(x, 190, 212, 8, 'car' if i < 4 else 'esp6', radius=False),
          T(x + 18, 216, 176, 30, f'0{i + 1}', size=26, color='car', bold=True),
          T(x + 18, 260, 176, 60, a, size=19, bold=True),
          T(x + 18, 326, 176, 210, b, size=15, color='esp6')]
S.append(s)

# 17. Daftar rujukan (nomor sama dengan artikel)
s = header(17, 'Daftar rujukan', 'Rujukan [1]–[31], nomor sama dengan artikel')
refs = ['[1] Mentzer, J. T., et al. (2001). Journal of Business Logistics, 22(2), 1–25.',
        '[2] Baihaqi, A., et al. (2022). Coffee Science, 16, 1–9.',
        '[3] Bashiri, M., et al. (2021). Sustainability, 13(2), 589.',
        '[4] Kurniawan, D., et al. (2023). J. Penelitian Pertanian Terapan, 23(3), 455–467.',
        '[5] Septarianes, S., et al. (2020). J. Teknologi Industri Pertanian, 30(2), 207–220.',
        '[6] Humanika, E., et al. (2024). Jurnal Agrimansion, 25(3), 758–768.',
        '[7] Wibowo, Y., & Palupi, C. B. (2022). Jurnal Agroteknologi, 16(1), 37–48.',
        '[8] Azis, A. M., & Irjayanti, M. (2024). Cogent Business & Management, 11(1), 2380811.',
        '[9] Tseng, M.-L., et al. (2025). Int. J. Logistics Research & Applications, 28(2), 210–240.',
        '[10] Ning, L., & Yao, D. (2023). Sustainability, 15(13), 10107.',
        '[11] Fauzi, A. A., & Sheng, M. L. (2022). J. Small Business Management, 60(6), 1288–1313.',
        '[12] Noviana, A. S., et al. (2022). Mimbar Agribisnis, 8(2), 1014–1025.',
        '[13] Agil, M., & Triase, T. (2023). JTSI, 6(3), 431–442.',
        '[14] Aprila, M., et al. (2024). GreenTech, 1(1), 116–131.',
        '[15] Taufiq, M. B., et al. (2025). Sistemasi, 14(6), 2724–2737.',
        '[16] Djawa, R. F., & Palandeng, I. D. (2024). Jurnal EMBA, 12(1), 672–685.',
        '[17] Andani, I. S. D., et al. (2022). JASIE, 4(2), 70–77.',
        '[18] Wati, F. R., et al. (2024). JATI, 7(5), 3053–3058.',
        '[19] Stiawan, F., & Rahmanto, Y. (2025). Sistemasi, 14(6), 2630–2643.',
        '[20] Fernandes, A. L., & Arifin, N. Y. (2020). JR: J. Responsive Teknik Informatika, 4(2), 1–11.',
        '[21] Susilawati, D., & Farlina, Y. (2021). JUSTIKA, 1(2), 39–44.',
        '[22] Samsul, S. W., et al. (2023). Indonesian J. of Data and Science, 4(2), 113–123.',
        '[23] Muttaqin, W. M. I., et al. (2022). Edumatic, 6(2), 242–251.',
        '[24] Anshori, M., & Widyaningrum, D. (2022). Jurnal Serambi Engineering, 7(4).',
        '[25] Marlina, W. A., & Amri, A. O. (2024). Jurnal Riset Teknik Industri, 4(2), 115–128.',
        '[26] Lewis, C. D. (1982). Industrial and Business Forecasting Methods. Butterworth Scientific.',
        '[27] Hyndman, R. J., & Koehler, A. B. (2006). Int. J. of Forecasting, 22(4), 679–688.',
        '[28] Brahmantyo, R. A., et al. (2023). Jurnal Sains dan Informatika, 9(1), 89–99.',
        '[29] Afrizal, N., et al. (2025). Scientific Journal of Informatics, 12(2), 339–348.',
        '[30] Suhendra, C. A., et al. (2021). MATRIK, 20(2), 343–354.',
        '[31] Gardner, E. S., Jr. (2006). Int. J. of Forecasting, 22(4), 637–666.']
s += [T(64, 156, 568, 510, '\n'.join(refs[:16]), size=15, color='esp6'),
      T(648, 156, 568, 510, '\n'.join(refs[16:]), size=15, color='esp6')]
S.append(s)


# ---------- pptx ----------
def png_size(path):
    import struct
    with open(path, 'rb') as f:
        head = f.read(24)
    return struct.unpack('>II', head[16:24])

def emu(v):
    return Emu(int(v * 9525))

def rgb(k):
    return RGBColor.from_string(C.get(k, k))

prs = Presentation()
prs.slide_width, prs.slide_height = emu(W), emu(H)
blank_layout = prs.slide_layouts[6]
for spec in S:
    sl = prs.slides.add_slide(blank_layout)
    for e in spec:
        if e['k'] == 'rect':
            shp = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if e['radius'] else MSO_SHAPE.RECTANGLE,
                                      emu(e['x']), emu(e['y']), emu(e['w']), emu(e['h']))
            if e['radius']:
                shp.adjustments[0] = min(0.08, 14 / max(1, min(e['w'], e['h'])))
            shp.fill.solid(); shp.fill.fore_color.rgb = rgb(e['fill'])
            if e['line']:
                shp.line.color.rgb = rgb(e['line']); shp.line.width = Pt(0.75)
            else:
                shp.line.fill.background()
            shp.shadow.inherit = False
        elif e['k'] == 'text':
            tb = sl.shapes.add_textbox(emu(e['x']), emu(e['y']), emu(e['w']), emu(e['h']))
            tf = tb.text_frame; tf.word_wrap = True
            tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
            tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE}[e['valign']]
            for i, line in enumerate(e['text'].split('\n')):
                p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
                p.alignment = {'l': PP_ALIGN.LEFT, 'c': PP_ALIGN.CENTER, 'r': PP_ALIGN.RIGHT}[e['align']]
                p.line_spacing = 1.12
                for part in re.split(r'(\{\{.+?\}\})', line):
                    if not part:
                        continue
                    cek = part.startswith('{{')
                    r = p.add_run(); r.text = part
                    f = r.font; f.size = Pt(e['size'] * 0.75); f.bold = e['bold']; f.italic = e['italic']
                    f.name = 'Consolas' if e['mono'] else FONT; f.color.rgb = rgb('esp' if cek else e['color'])
                    if cek:  # yellow highlight, same as {{cek}} in the article
                        hl = OxmlElement('a:highlight'); clr = OxmlElement('a:srgbClr'); clr.set('val', 'FFFF00'); hl.append(clr)
                        r._r.get_or_add_rPr().find(qn('a:latin')).addprevious(hl)
        elif e['k'] == 'img':
            iw, ih = png_size(HERE / e['path'])  # fit inside the box, keep aspect ratio, centered
            sc = min(e['w'] / iw, e['h'] / ih)
            pw, ph = iw * sc, ih * sc
            sl.shapes.add_picture(str(HERE / e['path']), emu(e['x'] + (e['w'] - pw) / 2), emu(e['y'] + (e['h'] - ph) / 2), emu(pw), emu(ph))
        elif e['k'] == 'table':
            rows = e['rows']; nrow, ncol = len(rows), len(rows[0])
            gt = sl.shapes.add_table(nrow, ncol, emu(e['x']), emu(e['y']), emu(e['w']), emu(e['rowh'] * nrow)).table
            for ci, cw in enumerate(e['colw']):
                gt.columns[ci].width = emu(cw)
            for ri in range(nrow):
                gt.rows[ri].height = emu(e['rowh'])
                for ci in range(ncol):
                    cell = gt.cell(ri, ci)
                    cell.fill.solid()
                    cell.fill.fore_color.rgb = rgb('esp' if ri == 0 else ('car1' if ri in e['hl'] else ('white' if ri % 2 else 'cream')))
                    cell.margin_left = cell.margin_right = emu(12); cell.vertical_anchor = MSO_ANCHOR.MIDDLE
                    tf = cell.text_frame; tf.word_wrap = True
                    p = tf.paragraphs[0]; r = p.add_run(); r.text = rows[ri][ci]
                    r.font.size = Pt(e['size'] * 0.75); r.font.name = FONT
                    r.font.bold = ri == 0 or ri in e['hl']
                    r.font.color.rgb = rgb('cream' if ri == 0 else 'esp')
prs.save(str(HERE / 'ppt-draft.pptx'))

# ---------- HTML preview (same spec) ----------
def mark(s):
    return re.sub(r'(\{\{.+?\}\})', r'<mark style="background:#ffff00;color:#2b1d16">\1</mark>', s)

def css_color(k):
    return '#' + C.get(k, k)

out = ['<!doctype html><html><head><meta charset="utf-8"><style>',
       f'body{{margin:0;background:#888}} .s{{position:relative;width:{W}px;height:{H}px;overflow:hidden;margin:0 0 20px;background:#fff;font-family:{FONT},sans-serif}}',
       '.e{position:absolute;box-sizing:border-box} .t{white-space:pre-wrap;line-height:1.12;overflow:hidden}',
       'table{border-collapse:collapse;position:absolute} td{padding:0 12px;box-sizing:border-box}',
       '</style></head><body>']
for n, spec in enumerate(S, 1):
    out.append(f'<div class="s" id="s{n}">')
    for e in spec:
        pos = f"left:{e['x']}px;top:{e['y']}px;width:{e['w']}px;"
        if e['k'] == 'rect':
            bd = f"border:1px solid {css_color(e['line'])};" if e['line'] else ''
            rad = 'border-radius:10px;' if e['radius'] else ''
            out.append(f'<div class="e" style="{pos}height:{e["h"]}px;background:{css_color(e["fill"])};{bd}{rad}"></div>')
        elif e['k'] == 'text':
            fam = 'Consolas,monospace' if e['mono'] else f'{FONT},sans-serif'
            al = {'l': 'left', 'c': 'center', 'r': 'right'}[e['align']]
            va = 'display:flex;flex-direction:column;justify-content:center;' if e['valign'] == 'm' else ''
            out.append(f'<div class="e t" data-chk="1" style="{pos}height:{e["h"]}px;font-size:{e["size"]}px;color:{css_color(e["color"])};'
                       f'font-weight:{700 if e["bold"] else 400};font-style:{"italic" if e["italic"] else "normal"};text-align:{al};font-family:{fam};{va}">'
                       f'{mark(html.escape(e["text"]))}</div>')
        elif e['k'] == 'img':
            out.append(f'<img class="e" src="../{e["path"]}" style="{pos}height:{e["h"]}px;object-fit:contain">')
        elif e['k'] == 'table':
            out.append(f'<table style="left:{e["x"]}px;top:{e["y"]}px;width:{e["w"]}px;font-size:{e["size"]}px">')
            for ri, row in enumerate(e['rows']):
                bg = css_color('esp' if ri == 0 else ('car1' if ri in e['hl'] else ('white' if ri % 2 else 'cream')))
                fg = css_color('cream' if ri == 0 else 'esp')
                fw = 700 if (ri == 0 or ri in e['hl']) else 400
                out.append(f'<tr style="height:{e["rowh"]}px;background:{bg};color:{fg};font-weight:{fw}">' +
                           ''.join(f'<td style="width:{cw}px">{html.escape(v)}</td>' for v, cw in zip(row, e['colw'])) + '</tr>')
            out.append('</table>')
    out.append('</div>')
out.append('</body></html>')
(HERE / 'ppt-preview').mkdir(exist_ok=True)
(HERE / 'ppt-preview' / 'slides.html').write_text('\n'.join(out), encoding='utf-8')
print(f'saved ppt-draft.pptx and ppt-preview/slides.html: {len(S)} slides, screenshots={"inserted" if SHOTS else "placeholders"}')
