"""Builds ppt-draft.pptx (python-pptx) and an HTML preview of the same slide spec.

The preview (ppt-preview/slides.html) is rendered to PNG with Playwright's bundled headless Chromium
by render_ppt.mjs, which also reports any text box whose text overflows.

Usage (from docs/tugas-akhir):  python build_ppt.py [--shots]
  --shots  put the app screenshots in (after they are re-captured from the fixed app);
           without it the demo slides show placeholders.
"""
import html
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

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

# 1. Judul
S.append([R(0, 0, W, H, 'esp', radius=False), R(0, 0, 18, H, 'car', radius=False),
          T(90, 120, 1000, 30, 'TUGAS AKHIR SUPPLY CHAIN MANAGEMENT', size=15, color='car', bold=True),
          T(90, 160, 1080, 170, 'Sistem Informasi Persediaan dan Peramalan Permintaan pada Dopy Coffee Roastery, Jember', size=40, color='cream', bold=True),
          T(90, 350, 1000, 60, 'FIFO per batch · peramalan SMA-4 dengan MAPE · rekomendasi sangrai & pembelian green bean', size=18, color='cream3'),
          R(90, 440, 80, 4, 'car', radius=False),
          T(90, 462, 1000, 130, 'Kelompok 3\nRhenata Evrilia Putri · Dewi Andini Putri · Nathania Eka Yanuamalia · Ahimsa Jenar Bramsaifstyo Kusuma',
            size=16, color='cream'),
          T(90, 640, 900, 30, 'Demo: https://scm.tiyoouw.app', size=14, color='cream3')])

# 2. Latar belakang & masalah
s = header(2, 'Latar belakang', 'Pencatatan manual membuat stok dan keputusan sangrai tidak terukur')
s += [T(64, 160, 520, 300, 'Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro di Jember. Produknya green bean, roast bean, dan bubuk untuk kafe langganan dan konsumen akhir.\n\n3 jenis kopi × 3 bentuk × 3 kemasan = 27 SKU.\n\nNilai tambah terbesar rantai pasok kopi ada di pengolahan (Wibowo & Palupi, 2022), jadi penyangraian paling menuntut ketelitian.', size=17, color='esp6')]
probs = [('Kelebihan stok green bean', 'dibeli borongan tanpa hitungan permintaan'),
         ('Kekurangan stok saat ramai', 'kapasitas sangrai terbatas, jadwal untung-untungan'),
         ('Selisih stok & FIFO tidak konsisten', 'pencatatan manual tanpa prosedur baku'),
         ('Informasi tersebar', 'WhatsApp, buku, spreadsheet: tidak ada angka berapa kg disangrai/dibeli')]
for i, (a, b) in enumerate(probs):
    s += card(640, 160 + i * 122, 576, 108, f'{i + 1}. {a}', b, size=15)
S.append(s)

# 3. Tujuan
s = header(3, 'Tujuan', 'Apa yang ingin dicapai')
goals = [('Memetakan', 'alur rantai pasok pada tiga arus: produk, keuangan, informasi'),
         ('Mengidentifikasi', 'akar masalah persediaan dan informasi'),
         ('Merancang & membangun', 'sistem informasi persediaan berbasis web + peramalan SMA-4 yang sesuai skala usaha mikro'),
         ('Menilai dampak', 'pada efisiensi, biaya, dan kepuasan pelanggan')]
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
s += [T(64, 160, 360, 470, 'Supply chain management: koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok untuk meningkatkan kinerja jangka panjang seluruh rantai (Mentzer et al., 2001).\n\nTiga arus (Noviana et al., 2022):\n• Produk: pemasok → roastery → pelanggan\n• Keuangan: arah sebaliknya (pelanggan → kas → pemasok)\n• Informasi: pesanan & stok. Inilah yang putus di Dopy.', size=16, color='esp6'),
      I(440, 170, 776, 362, 'gambar/alur-rantai-pasok.png'),
      T(440, 540, 776, 40, 'Hulu: pemasok green bean & kemasan · Tengah: sortasi–sangrai–giling–kemas · Hilir: kafe & konsumen', size=13, color='muted', align='c')]
S.append(s)

# 5. Konsep: persediaan, FIFO, peramalan, SS/ROP
s = header(5, 'Konsep dasar SCM (2)', 'Persediaan, FIFO, peramalan, safety stock & ROP')
cs = [('Persediaan (inventory)', '''Barang yang disimpan untuk dipakai/dijual: green bean (bahan baku), roast bean & bubuk (barang jadi).
Terlalu banyak = modal tertahan & kopi menua.
Terlalu sedikit = pesanan tidak terpenuhi.
Di sistem: stok per batch untuk 27 SKU.'''),
      ('FIFO (first in, first out)', '''Batch yang masuk/dibuat lebih dulu dipakai/dijual lebih dulu.
Penting karena kopi sangrai cepat turun kesegarannya.
Contoh: jual 12 bungkus → batch tertua habis dulu, sisanya dari batch berikutnya.'''),
      ('Peramalan (forecasting)', '''Memperkirakan permintaan minggu depan dari data penjualan sebelumnya.
SMA-4: F(t+1) = rata-rata 4 minggu terakhir.
Akurasi diukur dengan MAPE (< 10% = sangat akurat).'''),
      ('Safety stock & ROP', '''Safety stock = stok cadangan bila penjualan lebih ramai dari ramalan: SS = z × σ × √LT.
Reorder point = titik pesan ulang: ROP = rata-rata × LT + SS.
Roast pakai lead time sangrai, green bean pakai lead time pemasok.''')]
for i, (a, b) in enumerate(cs):
    x = 64 + (i % 2) * 584
    y = 160 + (i // 2) * 250
    s += card(x, y, 560, 230, a, b, accent=['car', 'leaf', 'esp6', 'car'][i], size=17, tsize=20)
S.append(s)

# 6. Metode
s = header(6, 'Metode', 'Tahapan pengembangan dan metode perhitungan')
steps = ['Analisis kebutuhan\n(kajian SCM → PRD)', 'Perancangan\nmodel data & rumus', 'Implementasi\nweb / PWA', 'Pengujian\n43 unit + 34 e2e', 'Penerapan\nVercel']
for i, t in enumerate(steps):
    x = 64 + i * 232
    s += [R(x, 160, 212, 100, 'esp' if i == 2 else 'white', line='cream3'),
          T(x, 172, 212, 80, t, size=15, bold=True, align='c', color='cream' if i == 2 else 'esp', valign='m')]
s += [R(64, 290, 560, 340, 'white', line='cream3'),
      T(88, 306, 520, 30, 'Peramalan SMA-4 (mingguan)', size=20, bold=True),
      T(88, 346, 520, 40, 'F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4', size=18, mono=True, color='car'),
      T(88, 396, 520, 220, 'Ramalan minggu depan = rata-rata penjualan 4 minggu terakhir.\nDipilih karena permintaan kopi relatif stabil dan bisa dihitung pemilik tanpa software khusus.', size=16, color='esp6'),
      R(656, 290, 560, 340, 'white', line='cream3'),
      T(680, 306, 520, 30, 'Evaluasi akurasi: MAPE', size=20, bold=True),
      T(680, 346, 520, 40, 'MAPE = (1/n) Σ |A − F| / A × 100%', size=18, mono=True, color='car'),
      T(680, 396, 520, 220, 'Rata-rata meleset dalam persen.\nKriteria Lewis (1982):\n< 10% sangat akurat · 10–20% baik\n20–50% cukup · > 50% tidak akurat', size=16, color='esp6')]
S.append(s)

# 7. Alur sistem
s = header(7, 'Alur sistem', 'Dari penerimaan green bean sampai rekomendasi')
s += [I(64, 170, 1152, 403, 'gambar/alur-sistem.png'),
      T(64, 590, 1152, 60, 'Semua langkah yang memakai bahan memotong batch tertua (FIFO) dan tercatat di kartu stok. Penjualan mingguan menjadi data peramalan, dan hasil ramalan menjadi rekomendasi.', size=16, color='esp6', align='c')]
S.append(s)

# 8. Peran & fitur
s = header(8, 'Sistem', 'Tiga peran, menu sesuai tugas')
s += [TB(64, 170, 1152, [['Peran', 'Menu', 'Yang dikerjakan'],
                         ['Owner', 'Semua menu', 'Dashboard, peramalan, rekomendasi, pemasok, laporan, pengaturan'],
                         ['Staf Produksi/Gudang', 'Penerimaan · Produksi · Stok & Batch · Rekomendasi · Pemasok', 'Terima green bean & kemasan, sortasi, sangrai, giling, kemas, stock opname'],
                         ['Kasir', 'Penjualan · Stok & Batch', 'POS dengan potong stok FIFO otomatis, cek stok']],
         [260, 420, 472], size=17, rowh=78),
      T(64, 520, 1152, 110, 'Laporan: 3 laporan (stok, penjualan, rekomendasi), ekspor CSV atau PDF. Teknologi: React + TypeScript + Vite + Tailwind, PWA yang bisa dipasang di HP (Biørn-Hansen et al., 2017), data demo di IndexedDB peramban, tes otomatis di GitHub Actions, di-deploy di Vercel: scm.tiyoouw.app.', size=16, color='esp6')]
S.append(s)

# 9-11. Demo (two large screenshots per slide)
def demo(n, kicker, title, left, right):
    s = header(n, kicker, title)
    for i, (file, label, note) in enumerate((left, right)):
        x = 64 + i * 584
        s += shot(x, 165, 560, 350, file, label)
        s += [T(x, 525, 560, 26, label, size=17, bold=True),
              T(x, 553, 560, 100, note, size=15, color='esp6')]
    return s

S.append(demo(9, 'Demo (1)', 'Dashboard dan penjualan FIFO',
              ('02-owner-dashboard.png', 'Dashboard Owner', 'Stok per bentuk, rekomendasi per jenis, SKU di bawah ROP, batch mendekati kedaluwarsa, penjualan mingguan.'),
              ('18-kasir-penjualan-fifo.png', 'Penjualan (POS kasir)', 'Jual 4 bungkus Bubuk Liberika 200 g: −1 dari batch tertua, −3 dari batch berikutnya (FIFO).')))
S.append(demo(10, 'Demo (2)', 'Produksi dan stok per batch',
              ('11-produksi-sangrai.png', 'Produksi: Sangrai', '20 kg green bean → 16,40 kg roast (yield 82%); green dipotong dari batch tertua, hasilnya batch roast baru.'),
              ('19-kasir-stok-batch.png', 'Stok & Batch', 'Kolom Sisa, Terpakai, kedaluwarsa, dan riwayat per batch. Batch kedaluwarsa dilewati FIFO.')))
S.append(demo(11, 'Demo (3)', 'Peramalan dan rekomendasi',
              ('03-owner-peramalan-sma4.png', 'Peramalan SMA-4', 'Tabel SMA-4 sesuai Tabel 2 proposal, MAPE 6,0025% (sangat akurat), grafik aktual vs ramalan.'),
              ('04-owner-rekomendasi.png', 'Rekomendasi sangrai & beli', '14 langkah: SS/ROP roast dan green bean terpisah, tanggal beli paling lambat, bagian Penjelasan istilah.')))

# 11. Tabel 2 & MAPE
s = header(12, 'Hasil peramalan', 'Tabel 2: SMA-4 pada Roast Bean Arabika 200 g')
s += [TB(64, 165, 700, [['Minggu', 'Aktual (kg)', 'Ramalan', 'Selisih', 'Error %'],
                        ['1–4', '20; 18; 21; 19', '–', '–', '–'],
                        ['5', '22', '19,50', '2,50', '11,36'],
                        ['6', '20', '20,00', '0,00', '0,00'],
                        ['7', '19', '20,50', '1,50', '7,89'],
                        ['8', '21', '20,00', '1,00', '4,76'],
                        ['9', '?', '20,50', '–', '–']],
         [110, 190, 140, 130, 130], size=17, rowh=56, hl=[6]),
      R(800, 165, 416, 190, 'esp'),
      T(824, 180, 370, 26, 'MAPE', size=15, color='car', bold=True),
      T(824, 206, 370, 70, '6,0025%', size=50, color='cream', bold=True),
      T(824, 286, 370, 60, 'Sangat akurat (< 10%, Lewis 1982)', size=16, color='cream3'),
      R(800, 375, 416, 182, 'white', line='cream3'),
      T(824, 390, 370, 160, 'F(5) = (20+18+21+19)/4 = 19,50\nF(9) = (22+20+19+21)/4 = 20,50\nMAPE = (11,36+0+7,89+4,76)/4\n= 6,0025%', size=16, mono=True, color='esp6'),
      T(64, 575, 1152, 60, 'Ramalan minggu ke-9 (20,50 kg) menjadi dasar rekomendasi sangrai. Unit test memastikan aplikasi menghasilkan angka yang persis sama.', size=15, color='esp6')]
S.append(s)

# 12. Contoh rekomendasi
s = header(13, 'Hasil rekomendasi', 'Contoh: dari ramalan ke kg sangrai dan kg green bean')
s += [TB(64, 165, 760, [['Langkah', 'Perhitungan', 'Hasil'],
                        ['Ramalan minggu 9', 'F(9)', '20,50 kg'],
                        ['Safety stock', '1,65 × 1,309 × √1', '2,16 kg'],
                        ['Reorder point', '20,00 × 1 + 2,16', '22,16 kg'],
                        ['Roast disangrai', '20,50 + 2,16 − 5 (stok)', '17,66 kg'],
                        ['Green untuk sangrai', '17,66 ÷ 0,82 ÷ 0,96', '22,43 kg'],
                        ['Safety stock green', '1,65 × 1,663 × √(7÷7)', '2,74 kg'],
                        ['Green dibeli', '22,43 + 2,74 − 10 (stok)', '15,18 kg']],
         [230, 340, 190], size=16, rowh=48, hl=[4, 7]),
      R(856, 165, 360, 380, 'white', line='cream3'),
      T(878, 180, 320, 30, 'Asumsi', size=19, bold=True),
      T(878, 216, 320, 320, 'z = 1,65 (layanan ±95%)\nσ = 1,309 kg (8 minggu)\nσ green = 1,309 ÷ 0,82 ÷ 0,96 = 1,663\nLead time sangrai = 1 minggu\nLead time pemasok = 7 hari\nYield sangrai = 82%, sortasi = 4%\nStok contoh: roast 5 kg, green 10 kg\nAwal minggu (belum ada penjualan)', size=16, color='esp6'),
      T(64, 565, 1152, 70, 'Di aplikasi: 14 langkah per jenis kopi dengan stok aktual (hanya batch belum kedaluwarsa), penjualan minggu berjalan dikurangkan, plus tanggal beli paling lambat.', size=15, color='esp6')]
S.append(s)

# 13. Kesimpulan
s = header(14, 'Kesimpulan', 'Satu tempat untuk stok, FIFO, ramalan, dan keputusan')
pts = ['Stok tercatat per batch dan terpotong otomatis saat transaksi → selisih stok berkurang, arus informasi hilir–hulu tersambung.',
       'FIFO konsisten di setiap tahap (sangrai, giling, kemas, jual), batch kedaluwarsa dilewati, dan bisa dibuktikan lewat struk & riwayat batch.',
       'SMA-4 pada Tabel 2: ramalan 20,50 kg, MAPE 6,0025% → sangat akurat.',
       'Ramalan langsung jadi keputusan: kg roast yang disangrai, kg green bean yang dibeli, dan tanggal beli paling lambat.']
for i, p in enumerate(pts):
    s += [T(64, 170 + i * 112, 60, 60, '✓', size=30, color='leaf', bold=True),
          T(124, 176 + i * 112, 1090, 96, p, size=19, color='esp')]
S.append(s)

# 14. Roadmap
s = header(15, 'Pengembangan berikutnya', 'Roadmap (proposal §6.3)')
rm = [('Notifikasi HP', 'Kirim peringatan ROP & kedaluwarsa ke HP pemilik, tidak hanya di dashboard'),
      ('Peramalan adaptif', 'WMA atau exponential smoothing bila MAPE bulanan > 10%'),
      ('Portal B2B', 'Kafe langganan cek stok dan pre-order sendiri'),
      ('Kinerja pemasok', 'Catat biji cacat, harga, dan ketepatan waktu kirim'),
      ('Cloud & login', 'Database awan, login sungguhan, uji di data operasional nyata')]
for i, (a, b) in enumerate(rm):
    x = 64 + i * 232
    s += [R(x, 200, 212, 330, 'white', line='cream3'), R(x, 200, 212, 8, 'car' if i < 4 else 'esp6', radius=False),
          T(x + 18, 226, 176, 30, f'0{i + 1}', size=26, color='car', bold=True),
          T(x + 18, 270, 176, 70, a, size=19, bold=True),
          T(x + 18, 346, 176, 170, b, size=15, color='esp6')]
S.append(s)

# 15. Referensi
s = header(16, 'Referensi', 'Rujukan utama (daftar lengkap 30 sumber di artikel)')
refs = ['Azis, A. M., & Irjayanti, M. (2024). Cogent Business & Management, 11(1), 2380811.',
        'Baihaqi, A., et al. (2022). Coffee Science, 16, 1–9.',
        'Bashiri, M., et al. (2021). Sustainability, 13(2), 589.',
        'Biørn-Hansen, A., et al. (2017). Proc. WEBIST 2017, 344–351.',
        'Hyndman, R. J., & Koehler, A. B. (2006). Int. J. of Forecasting, 22(4), 679–688.',
        'Lewis, C. D. (1982). Industrial and Business Forecasting Methods. Butterworth.',
        'Mentzer, J. T., et al. (2001). Journal of Business Logistics, 22(2), 1–25.',
        'Noviana, A. S., et al. (2022). Mimbar Agribisnis, 8(2), 1014–1025.',
        'Afrizal, N., et al. (2025). Scientific Journal of Informatics, 12(2), 339–348.',
        'Muttaqin, W. M. I., et al. (2022). Edumatic, 6(2), 242–251.',
        'Tseng, M.-L., et al. (2025). Int. J. Logistics Research & Applications, 28(2), 210–240.',
        'Wibowo, Y., & Palupi, C. B. (2022). Jurnal Agroteknologi, 16(1), 37–48.']
s += [T(64, 165, 560, 480, '\n'.join(refs[:6]), size=14, color='esp6'),
      T(656, 165, 560, 480, '\n'.join(refs[6:]), size=14, color='esp6')]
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
                r = p.add_run(); r.text = line
                f = r.font; f.size = Pt(e['size'] * 0.75); f.bold = e['bold']; f.italic = e['italic']
                f.name = 'Consolas' if e['mono'] else FONT; f.color.rgb = rgb(e['color'])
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
                       f'{html.escape(e["text"])}</div>')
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
