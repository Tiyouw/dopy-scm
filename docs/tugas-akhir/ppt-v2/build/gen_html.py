"""Writes build/slides.html: the redesigned deck (arah B "Kartu & Ikon"), 1280x720 per slide.

The HTML is the layout source: export_layout.mjs measures every exported element in headless Chromium,
build_pptx.py turns the measurements into native, editable PowerPoint shapes.
Export classes: R = box (fill/border/radius), T = text box, I = picture, ic = Lucide icon, TB = table, CH = chart.
Text: <p> = paragraph, <br> = new paragraph, <b> = bold run, <span class="k"> = caramel run.
Font sizes: body >= 24px (18 pt), class cap = caption/label >= 16px (12 pt). 1 px = 0.75 pt.
All wording comes from ../isi-per-slide.md (sumber.pptx); check_isi.py verifies it.
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
ICONS = json.loads((HERE / 'icons.json').read_text())
FOOT = 'Kelompok 3 · Sistem Informasi Persediaan &amp; Peramalan · Dopy Coffee Roastery'


def ic(name, cls=''):
    return (f'<svg class="ic {cls}" data-i="{name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')


def ib(name, tone=''):
    return f'<div class="R ib {tone}">{ic(name)}</div>'


SL = []


def slide(n, kicker, title, body, tl=1, cls=''):
    """Content slide: kicker label, title (tl = title lines), body at the right top, footer with page number."""
    top = 140
    SL.append(f'''<section class="s {cls}" id="s{n}">
  <div class="hd"><div class="R kick"><div class="T cap">{kicker}</div></div>
  <h2 class="T title">{title}</h2></div>
  <div class="bd" style="top:{top}px;height:{676 - top}px">{body}</div>
  <div class="T cap foot">{FOOT}</div><div class="T cap pno">{n}</div>
</section>''')


# ---------------------------------------------------------------- 1. Judul
SL.append(f'''<section class="s" id="s1">
  <div class="R stripe"></div>
  <div class="t1">
    <div class="R kick"><div class="T cap">TUGAS AKHIR SUPPLY CHAIN MANAGEMENT · KELOMPOK 3</div></div>
    <h1 class="T">Sistem Informasi Persediaan Berbasis Web dengan <span class="k">Metode FIFO</span> dan <span class="k">Peramalan Simple Moving Average</span> untuk Usaha Penyangraian Kopi Skala Mikro</h1>
    <div class="T case">Studi kasus: <b>Dopy Coffee Roastery</b>, Kabupaten Jember</div>
    <div class="T cap kwl">KATA KUNCI:</div>
    <div class="kws">
      <div class="R card kw">{ib('file-text')}<div class="T">sistem informasi persediaan</div></div>
      <div class="R card kw">{ib('layers')}<div class="T">FIFO</div></div>
      <div class="R card kw">{ib('trending-up')}<div class="T">simple moving average</div></div>
      <div class="R card kw">{ib('target')}<div class="T">MAPE</div></div>
      <div class="R card kw">{ib('coffee')}<div class="T">rantai pasok kopi</div></div>
    </div>
  </div>
  <div class="R band">
    <div class="T names">Rhenata Evrilia Putri · Dewi Andini Putri · Nathania Eka Yanuamalia · Ahimsa Jenar Bramsaifstyo Kusuma</div>
    <div class="demo"><div class="T cap">DEMO:</div><div class="T url">https://scm.tiyoouw.app</div></div>
  </div>
</section>''')

# ---------------------------------------------------------------- 2. Latar belakang
probs = [('archive', 'Kelebihan stok green bean', 'dibeli borongan tanpa hitungan permintaan'),
         ('trending-down', 'Kekurangan stok saat ramai', 'kapasitas sangrai terbatas'),
         ('scale', 'Selisih stok &amp; FIFO tidak konsisten', 'pencatatan manual tanpa prosedur baku'),
         ('messages-square', 'Informasi tersebar', 'WhatsApp, buku, spreadsheet: tidak ada angka berapa kg disangrai/dibeli')]
pr = ''.join(f'''<div class="R card prob"><div class="R num"><div class="T">{i}</div></div>
  <div class="txt"><div class="T h">{a}</div><div class="T p">{b}</div></div>{ic(icn, 'side')}</div>'''
             for i, (icn, a, b) in enumerate(probs, 1))
slide(2, 'LATAR BELAKANG', 'Pencatatan manual membuat stok dan keputusan sangrai tidak terukur', f'''
<div class="g2">
  <div class="col">
    <div class="T p">Dopy Coffee Roastery adalah usaha penyangraian kopi skala mikro di Kabupaten Jember. Produknya <b>green bean, roast bean, dan kopi bubuk</b> untuk kafe langganan dan konsumen akhir.</div>
    <div class="R card stat"><div class="T big">27 SKU</div><div class="T p">3 jenis kopi × 3 bentuk × 3 kemasan = 27 SKU.</div></div>
    <div class="R card stat"><div class="T big">54,40%</div><div class="T p">Nilai tambah terbesar rantai pasok kopi ada di pengolahan: <b>54,40%</b> pada kopi arabika di Jember [7], jadi penyangraian paling menuntut ketelitian.</div></div>
    <div class="T p">Akurasi dan visibilitas data menentukan kinerja rantai pasok kopi Indonesia [8].</div>
  </div>
  <div class="col">{pr}</div>
</div>''', tl=2)

# ---------------------------------------------------------------- 3. Tujuan
goals = [('clipboard-list', 'Pencatatan per batch', 'penerimaan, sortasi, sangrai, giling, kemas, dan jual tercatat per batch dengan <b>FIFO otomatis</b>'),
         ('chart-line', 'Peramalan SMA-4', 'meramalkan permintaan mingguan dengan simple moving average 4 minggu, akurasinya diukur dengan <b>MAPE</b>'),
         ('calculator', 'Rekomendasi', 'mengubah ramalan menjadi <b>kg roast yang disangrai</b> dan <b>kg green bean yang dibeli</b> (safety stock &amp; ROP)'),
         ('smartphone', 'Skala usaha mikro', 'sederhana, bisa dibuka dari ponsel, dan hitungannya bisa diperiksa ulang pemilik')]
slide(3, 'TUJUAN', 'Merancang dan membangun sistem informasi persediaan berbasis web', '<div class="g2x2 goals">' + ''.join(
    f'''<div class="R card goal"><div class="T gn">{i}</div><div class="txt"><div class="T h2">{a}</div><div class="T p">{b}</div></div>{ib(icn)}</div>'''
    for i, (icn, a, b) in enumerate(goals, 1)) + '</div>', tl=2)

# ---------------------------------------------------------------- 4. Konsep SCM (1)
slide(4, 'KONSEP DASAR SCM (1)', 'Rantai pasok dan tiga arusnya', f'''
<div class="T p lead"><b>Supply chain management</b>: koordinasi fungsi bisnis di dalam dan antarperusahaan dalam satu rantai pasok untuk meningkatkan <b>kinerja jangka panjang</b> seluruh rantai [1].</div>
<div class="g57">
  <div class="col flows">
    <div class="T cap sub">TIGA ARUS [12]:</div>
    <div class="R card flow">{ib('package')}<div class="txt"><div class="T h">Produk</div><div class="T p">pemasok → roastery → pelanggan</div></div></div>
    <div class="R card flow">{ib('banknote', 'leaf')}<div class="txt"><div class="T h">Keuangan</div><div class="T p">arah sebaliknya (pelanggan → kas → pemasok)</div></div></div>
    <div class="R card flow dark">{ib('unplug', 'dk')}<div class="txt"><div class="T h">Informasi</div><div class="T p">pesanan &amp; stok. <b>Inilah yang putus di Dopy.</b></div></div></div>
  </div>
  <div class="col">
    <div class="R card fig"><img class="I" src="../sumber-media/s04-1.png" alt=""></div>
    <div class="T cap figcap"><b>Hulu:</b> pemasok green bean &amp; kemasan · <b>Tengah:</b> sortasi–sangrai–giling–kemas · <b>Hilir:</b> kafe &amp; konsumen</div>
  </div>
</div>''')

# ---------------------------------------------------------------- 5. Konsep SCM (2)
cs = [('warehouse', 'Persediaan (inventory)', 'Barang yang disimpan untuk dipakai/dijual: green bean (bahan baku), roast bean &amp; bubuk (barang jadi). Terlalu banyak = <b>modal tertahan &amp; kopi menua</b>. Terlalu sedikit = <b>pesanan tidak terpenuhi</b>. Di sistem: stok per batch untuk 27 SKU.'),
      ('layers', 'FIFO (first in, first out)', 'Batch yang masuk/dibuat lebih dulu <b>dipakai/dijual lebih dulu</b> [20], [21]. Penting karena kopi sangrai cepat turun kesegarannya. Contoh: jual 4 bungkus → batch tertua habis dulu, sisanya dari batch berikutnya.'),
      ('trending-up', 'Peramalan (forecasting)', 'Memperkirakan permintaan minggu depan dari data penjualan sebelumnya. <b>SMA-4: F(t+1) = rata-rata 4 minggu terakhir.</b> Akurasi diukur dengan MAPE (&lt; 10% = sangat akurat [26]).'),
      ('shield-check', 'Safety stock &amp; ROP', 'Safety stock = stok cadangan bila penjualan lebih ramai dari ramalan [28]: <b>SS = Z × σ × √LT</b>. Reorder point = titik pesan ulang: <b>ROP = d̄ × LT + SS</b>. Roast pakai lead time sangrai, green bean pakai lead time pemasok.')]
slide(5, 'KONSEP DASAR SCM (2)', 'Persediaan, FIFO, peramalan, safety stock &amp; ROP', '<div class="g2x2 tight">' + ''.join(
    f'''<div class="R card con"><div class="row">{ib(icn)}<div class="T h">{a}</div></div><div class="T p sm">{b}</div></div>'''
    for icn, a, b in cs) + '</div>')

# ---------------------------------------------------------------- 6. Metode
steps = [('messages-square', 'Pengumpulan data', 'wawancara pemilik +<br>studi kepustakaan'),
         ('workflow', 'Perancangan', 'UML: use case &amp;<br>activity diagram'),
         ('code', 'Pengembangan', 'model Prototype'),
         ('calculator', 'Metode analisis', 'FIFO · SMA-4 · MAPE<br>safety stock &amp; ROP')]
slide(6, 'METODE', 'Tahapan penelitian dan metode perhitungan', '<div class="steps">' + ''.join(
    f'''<div class="R card step{' on' if i == 2 else ''}"><div class="row">{ic(icn, 'st')}<div class="T h">{a}</div></div><div class="T p cap2">{b}</div></div>'''
    for i, (icn, a, b) in enumerate(steps)) + '''</div>
<div class="T p note">Studi kasus rancang bangun pada Dopy Coffee Roastery. <b>Prototype [19]</b>: versi awal dibangun cepat dari hasil wawancara, lalu diperbaiki bertahap oleh tim pengembang sampai kebutuhan terpenuhi. Uji coba prototipe bersama pemilik belum dilakukan (tahap lanjutan).</div>
<div class="g2 eq">
  <div class="R card fm"><div class="T h">Peramalan SMA-4 (mingguan)</div><div class="R formula"><div class="T">(1)  F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4</div></div>
    <div class="T p sm">Ramalan minggu depan = rata-rata permintaan 4 minggu terakhir [23].<br>Dipilih karena permintaan relatif stabil [24], [25] dan bisa dihitung ulang pemilik tanpa keahlian statistik.</div></div>
  <div class="R card fm"><div class="T h">Evaluasi akurasi: MAPE</div><div class="R formula"><div class="T">(2)  MAPE = (1/n) × Σ |(A(t) − F(t)) / A(t)| × 100%</div></div>
    <div class="T p sm">Rata-rata meleset dalam persen. Kriteria Lewis [26]:<br><b>&lt; 10% sangat akurat</b> · 10–20% baik<br>20–50% cukup · &gt; 50% tidak akurat<br>Minggu dengan aktual nol tidak dihitung [27].</div></div>
</div>''')

# ---------------------------------------------------------------- 7. UML
slide(7, 'PERANCANGAN SISTEM (UML)', 'Use case diagram dan activity diagram', '''
<div class="g2 eq">
  <div class="col"><div class="R card fig uml"><img class="I" src="../sumber-media/s07-2.png" alt=""></div>
    <div class="T h">Use case diagram</div><div class="T p">Tiga aktor dengan hak akses berbeda: Owner, Staf Produksi/Gudang, dan Kasir.</div></div>
  <div class="col"><div class="R card fig uml"><img class="I" src="../sumber-media/s07-3.png" alt=""></div>
    <div class="T h">Activity diagram</div><div class="T p">Alur dari penerimaan green bean sampai peramalan dan rekomendasi dari penjualan mingguan.</div></div>
</div>''')

# ---------------------------------------------------------------- 8-9. Rumus (dipecah)
slide(8, 'METODE PERHITUNGAN (1/2)', 'Safety stock, ROP, dan rekomendasi: Persamaan (3)–(9)', f'''
<div class="g2 eq">
  <div class="R card fm2"><div class="row">{ib('flame')}<div class="T h">Roast bean (lead time sangrai 1 minggu)</div></div>
    <div class="T eqs">(3)  SS = Z × σ × √LT<br>(4)  ROP = d̄ × LT + SS<br>(5)  R = maks(0, D + SS − S)</div></div>
  <div class="R card fm2"><div class="row">{ib('sprout', 'leaf')}<div class="T h">Green bean (lead time pemasok, hari)</div></div>
    <div class="T eqs">(6)  G = R ÷ y ÷ (1 − s)<br>(7)  SSg = Z × σg × √(LTp ÷ 7)<br>(8)  ROPg = ḡ × LTp ÷ 7 + SSg<br>(9)  B = maks(0, G + Gs + SSg − Sg)</div></div>
</div>
<div class="R card call">{ib('calendar-clock')}<div class="T p"><b>Tanggal beli paling lambat</b>: saat sisa green bean setelah dipakai diperkirakan turun ke ROPg. Hasil ramalan diteruskan jadi keputusan, serupa [30].</div></div>''', tl=2)

kets = [('Z', 'Z = 1,65 (tingkat layanan 95%)'), ('σ, d̄', 'σ, d̄ = simpangan baku &amp; rata-rata permintaan mingguan'),
        ('LT', 'LT = lead time sangrai (minggu)'),
        ('D', 'D = sisa kebutuhan roast minggu berjalan: ramalan roast + bubuk setara roast (susut giling 1%) − yang sudah terjual'),
        ('S', 'S = stok roast setara yang belum kedaluwarsa'), ('R', 'R = roast yang perlu disangrai'),
        ('y', 'y = rendemen sangrai 82% · s = cacat sortasi 4%'), ('G', 'G = green mentah untuk sangrai'),
        ('σg', 'σg, ḡ = simpangan baku &amp; rata-rata kebutuhan green mentah mingguan'),
        ('LTp', 'LTp = lead time pemasok (hari): arabika 5, robusta 3, liberika 7'),
        ('Gs', 'Gs = green untuk SKU green bean yang dijual mentah'), ('Sg', 'Sg = stok green setara mentah'),
        ('B', 'B = green bean yang dibeli')]


def ket(t):
    sym, rest = t.split(' = ', 1)
    return f'<b class="k">{sym}</b> = {rest}'


slide(9, 'METODE PERHITUNGAN (2/2)', 'Safety stock, ROP, dan rekomendasi: Persamaan (3)–(9)', f'''
<div class="T cap sub">KETERANGAN</div>
<div class="g2 eq kets">
  <div class="R card"><div class="T p sm2">{'<br>'.join(ket(t) for _, t in kets[:6])}</div></div>
  <div class="R card"><div class="T p sm2">{'<br>'.join(ket(t) for _, t in kets[6:])}</div></div>
</div>''', tl=2)

# ---------------------------------------------------------------- 10. Sistem / peran
roles = [('briefcase', 'Owner', 'Semua menu', 'Dashboard, peramalan, rekomendasi, pemasok, laporan, pengaturan'),
         ('warehouse', 'Staf Produksi/Gudang', 'Penerimaan · Produksi · Stok &amp; Batch · Rekomendasi · Pemasok', 'Terima green bean &amp; kemasan, sortasi, sangrai, giling, kemas, stock opname'),
         ('receipt', 'Kasir', 'Penjualan · Stok &amp; Batch', 'POS dengan potong stok FIFO otomatis, cek stok')]
slide(10, 'SISTEM', 'Tiga peran, menu sesuai tugas', '<div class="g3">' + ''.join(
    f'''<div class="R card role"><div class="row">{ib(icn)}<div class="T h2">{r}</div></div>
  <div class="T cap lbl">MENU</div><div class="T p sm">{m}</div>
  <div class="T cap lbl">YANG DIKERJAKAN</div><div class="T p sm">{d}</div></div>''' for icn, r, m, d in roles) + '''</div>
<div class="R card call wide"><div class="T p"><b>Laporan:</b> 3 laporan (stok, penjualan, rekomendasi), ekspor CSV atau cetak PDF. Sistem berbasis web dan bisa dibuka dari ponsel: <b>scm.tiyoouw.app</b>. Versi demo belum memakai basis data bersama antarpengguna.</div></div>''')
# Peran/Menu/Yang dikerjakan were the table header in the source; kept as labels.

# ---------------------------------------------------------------- 11-13. Demo
def demo(n, kicker, title, a, b):
    body = '<div class="g2 eq">' + ''.join(
        f'''<div class="col"><div class="R browser"><div class="dots"><i class="R d1"></i><i class="R d2"></i><i class="R d3"></i></div><img class="I" src="../sumber-media/{f}" alt=""></div>
  <div class="T h">{h}</div><div class="T p">{p}</div></div>''' for f, h, p in (a, b)) + '</div>'
    slide(n, kicker, title, body)


demo(11, 'DEMO (1)', 'Dashboard dan penjualan FIFO',
     ('s10-4.png', 'Dashboard Owner', 'Stok per bentuk, rekomendasi per jenis, SKU di bawah ROP, batch mendekati kedaluwarsa, penjualan mingguan.'),
     ('s10-5.png', 'Penjualan (POS kasir)', 'Jual 4 bungkus Bubuk Liberika 200 g: <b>−1 dari batch tertua, −3 dari batch berikutnya</b> (FIFO).'))
demo(12, 'DEMO (2)', 'Produksi dan stok per batch',
     ('s11-6.png', 'Produksi: Sangrai', '20 kg green bean → <b>16,40 kg roast</b> (rendemen 82%); green dipotong dari batch tertua, hasilnya batch roast baru.'),
     ('s11-7.png', 'Stok &amp; Batch', 'Kolom awal, terpakai, sisa, kedaluwarsa, dan riwayat mutasi per batch. Batch kedaluwarsa dilewati FIFO.'))
demo(13, 'DEMO (3)', 'Peramalan dan rekomendasi',
     ('s12-8.png', 'Peramalan SMA-4', 'Ramalan F5–F9 sesuai Tabel 2, <b>MAPE 6,0025%</b> (sangat akurat), grafik aktual vs ramalan.'),
     ('s12-9.png', 'Rekomendasi sangrai &amp; beli', '14 langkah: SS/ROP roast dan green bean terpisah, tanggal beli paling lambat, bagian Penjelasan istilah.'))

# ---------------------------------------------------------------- 14. Hasil peramalan
t2 = [['Minggu', 'Aktual', 'Ramalan SMA-4', 'Selisih', 'Error (%)'], ['1–4', '20; 18; 21; 19', '–', '–', '–'],
      ['5', '22', '19,50', '2,50', '11,36'], ['6', '20', '20,00', '0,00', '0,00'], ['7', '19', '20,50', '1,50', '7,89'],
      ['8', '21', '20,00', '1,00', '4,76'], ['9', '?', '20,50', '–', '–']]


def table(rows, cls, hl=()):
    h = ''.join(f'<th class="cap">{c}</th>' for c in rows[0])
    b = ''.join(f'<tr class="{"hl" if i in hl else ""}">' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for i, r in enumerate(rows[1:], 1))
    return f'<table class="TB {cls}"><tr>{h}</tr>{b}</table>'


chart = json.dumps({'cats': [str(i) for i in range(1, 10)], 'series': [
    {'name': 'Aktual', 'values': [20, 18, 21, 19, 22, 20, 19, 21, None], 'color': '2b1d16', 'dash': False},
    {'name': 'Ramalan SMA-4', 'values': [None, None, None, None, 19.5, 20, 20.5, 20, 20.5], 'color': 'b8672e', 'dash': True}],
    'min': 17, 'max': 23})
slide(14, 'HASIL PERAMALAN', 'Tabel 2: SMA-4 pada roast bean arabika kemasan 200 g (kg)', f'''
<div class="g75">
  <div class="col">
    <div class="R card tcard">{table(t2, 't2', hl=(6,))}</div>
    <div class="T p calc">F(5) = (20+18+21+19)/4 = <b>19,50</b><br>F(9) = (22+20+19+21)/4 = <b>20,50</b><br>MAPE = (11,36+0+7,89+4,76)/4 <b>= 6,0025%</b></div>
    <div class="T p sm">Ramalan minggu ke-9 (<b>20,50 kg</b>) menjadi dasar rekomendasi sangrai. Menu Peramalan menampilkan F5–F9 dan MAPE yang sama dengan hitungan manual.</div>
  </div>
  <div class="col">
    <div class="R kpi"><div class="T cap">MAPE</div><div class="T v">6,0025%</div><div class="T kc">Sangat akurat (&lt; 10%, kriteria Lewis [26])</div></div>
    <div class="R card chartc"><div class="CH" data-chart='{chart}'></div></div>
  </div>
</div>''', tl=2)

# ---------------------------------------------------------------- 15-16. Hasil rekomendasi (dipecah)
t3 = [['Langkah', 'Perhitungan', 'Hasil'], ['Ramalan minggu ke-9', 'F(9)', '20,50 kg'],
      ['Simpangan baku 8 minggu', 'σ(20, 18, 21, 19, 22, 20, 19, 21)', '1,309 kg'], ['Safety stock (3)', '1,65 × 1,309 × √1', '2,16 kg'],
      ['Reorder point (4)', '20,00 × 1 + 2,16', '22,16 kg'], ['Roast disangrai (5)', '20,50 + 2,16 − 5', '17,66 kg'],
      ['Green untuk sangrai (6)', '17,66 ÷ 0,82 ÷ 0,96', '22,43 kg'], ['Simpangan baku green', '1,309 ÷ 0,82 ÷ 0,96', '1,663 kg'],
      ['Safety stock green (7)', '1,65 × 1,663 × √(7 ÷ 7)', '2,74 kg'], ['Green dibeli (9)', '22,43 + 2,74 − 10', '15,18 kg']]
slide(15, 'HASIL REKOMENDASI (1/2)', 'Tabel 3: dari ramalan ke kg sangrai dan kg green bean', f'''
<div class="R card tcard full">{table(t3, 't3', hl=(5, 9))}</div>''', tl=2)

asum = ['Hanya deret Tabel 2', 'Awal minggu (belum ada penjualan)', 'Z = 1,65 (layanan 95%)', 'd̄ = 20,00 kg (rata-rata 8 minggu)',
        'Lead time sangrai = 1 minggu', 'Lead time pemasok = 7 hari', 'Rendemen 82%, sortasi 4%', 'Stok contoh: roast 5 kg, green 10 kg']
slide(16, 'HASIL REKOMENDASI (2/2)', 'Tabel 3: dari ramalan ke kg sangrai dan kg green bean', f'''
<div class="T h">Asumsi contoh</div>
<div class="g4">{''.join(f'<div class="R card as"><div class="T p sm">{a}</div></div>' for a in asum)}</div>
<div class="R card call app">{ib('smartphone')}<div class="T p">Di aplikasi (data contoh, 4 Des 2026): sisa kebutuhan arabika 25,43 kg, perlu disangrai <b>12,55 kg</b> (setara 15,94 kg green mentah); stok green 165,63 kg masih cukup, jadi <b>beli 0 kg</b> dan pesan berikutnya <b>paling lambat 11 Des 2026</b>.</div></div>''', tl=2)

# ---------------------------------------------------------------- 17. Kesimpulan
ks = ['Stok tercatat per batch dan dipotong otomatis saat transaksi: <b>satu sumber data</b>, arus informasi dari penjualan (hilir) ke pengadaan (hulu) tersambung.',
      '<b>FIFO otomatis</b> di setiap tahap (sangrai, giling, kemas, jual), batch kedaluwarsa dilewati, dan batch yang dipotong tampil di struk &amp; riwayat batch.',
      'SMA-4 pada SKU acuan: ramalan minggu berikutnya <b>20,50 kg</b>, <b>MAPE 6,0025%</b> → sangat akurat menurut kriteria Lewis [26].',
      'Ramalan langsung jadi keputusan: <b>kg roast yang disangrai, kg green bean yang dibeli</b>, dan tanggal beli paling lambat.']
slide(17, 'KESIMPULAN', 'Satu tempat untuk stok, FIFO, ramalan, dan keputusan', '<div class="g2x2 kes">' + ''.join(
    f'<div class="R card ke"><div class="R ok"><div class="T">✓</div></div><div class="T p sm">{k}</div></div>' for k in ks) + '''</div>
<div class="R card warnc"><div class="T p sm"><b>Keterbatasan:</b> versi demo belum memakai basis data bersama antarpengguna, prototipe belum diujicobakan bersama pemilik, dan evaluasi akurasi baru empat minggu pada satu SKU acuan.</div></div>''')

# ---------------------------------------------------------------- 18. Saran
sar = [('bell', 'Notifikasi ponsel', 'Peringatan ke ponsel pemilik saat stok melewati safety stock &amp; ROP, melengkapi dashboard'),
       ('sliders-horizontal', 'Peramalan adaptif', 'Weighted moving average atau exponential smoothing [31] bila MAPE bulanan &gt; 10%'),
       ('store', 'Portal kafe', 'Kafe langganan cek stok dan pre-order sendiri'),
       ('truck', 'Kinerja pemasok', 'Catat biji cacat, harga, dan ketepatan waktu kirim'),
       ('cloud', 'Cloud &amp; uji coba', 'Basis data awan + login, uji coba prototipe bersama pemilik, uji akurasi pada data operasional nyata')]
slide(18, 'SARAN', 'Pengembangan berikutnya', '<div class="rows">' + ''.join(
    f'''<div class="R card sr"><div class="T sn">0{i}</div>{ib(icn)}<div class="T h">{a}</div><div class="T p sm">{b}</div></div>'''
    for i, (icn, a, b) in enumerate(sar, 1)) + '</div>')

# ---------------------------------------------------------------- 19-20. Rujukan (dipecah)
refs = ['[1] Mentzer, J. T., et al. (2001). Journal of Business Logistics, 22(2), 1–25.',
        '[2] Baihaqi, A., et al. (2022). Coffee Science, 16, 1–9.',
        '[3] Bashiri, M., et al. (2021). Sustainability, 13(2), 589.',
        '[4] Kurniawan, D., et al. (2023). J. Penelitian Pertanian Terapan, 23(3), 455–467.',
        '[5] Septarianes, S., et al. (2020). J. Teknologi Industri Pertanian, 30(2), 207–220.',
        '[6] Humanika, E., et al. (2024). Jurnal Agrimansion, 25(3), 758–768.',
        '[7] Wibowo, Y., &amp; Palupi, C. B. (2022). Jurnal Agroteknologi, 16(1), 37–48.',
        '[8] Azis, A. M., &amp; Irjayanti, M. (2024). Cogent Business &amp; Management, 11(1), 2380811.',
        '[9] Tseng, M.-L., et al. (2025). Int. J. Logistics Research &amp; Applications, 28(2), 210–240.',
        '[10] Ning, L., &amp; Yao, D. (2023). Sustainability, 15(13), 10107.',
        '[11] Fauzi, A. A., &amp; Sheng, M. L. (2022). J. Small Business Management, 60(6), 1288–1313.',
        '[12] Noviana, A. S., et al. (2022). Mimbar Agribisnis, 8(2), 1014–1025.',
        '[13] Agil, M., &amp; Triase, T. (2023). JTSI, 6(3), 431–442.',
        '[14] Aprila, M., et al. (2024). GreenTech, 1(1), 116–131.',
        '[15] Taufiq, M. B., et al. (2025). Sistemasi, 14(6), 2724–2737.',
        '[16] Djawa, R. F., &amp; Palandeng, I. D. (2024). Jurnal EMBA, 12(1), 672–685.',
        '[17] Andani, I. S. D., et al. (2022). JASIE, 4(2), 70–77.',
        '[18] Wati, F. R., et al. (2024). JATI, 7(5), 3053–3058.',
        '[19] Stiawan, F., &amp; Rahmanto, Y. (2025). Sistemasi, 14(6), 2630–2643.',
        '[20] Fernandes, A. L., &amp; Arifin, N. Y. (2020). JR: J. Responsive Teknik Informatika, 4(2), 1–11.',
        '[21] Susilawati, D., &amp; Farlina, Y. (2021). JUSTIKA, 1(2), 39–44.',
        '[22] Samsul, S. W., et al. (2023). Indonesian J. of Data and Science, 4(2), 113–123.',
        '[23] Muttaqin, W. M. I., et al. (2022). Edumatic, 6(2), 242–251.',
        '[24] Anshori, M., &amp; Widyaningrum, D. (2022). Jurnal Serambi Engineering, 7(4).',
        '[25] Marlina, W. A., &amp; Amri, A. O. (2024). Jurnal Riset Teknik Industri, 4(2), 115–128.',
        '[26] Lewis, C. D. (1982). Industrial and Business Forecasting Methods. Butterworth Scientific.',
        '[27] Hyndman, R. J., &amp; Koehler, A. B. (2006). Int. J. of Forecasting, 22(4), 679–688.',
        '[28] Brahmantyo, R. A., et al. (2023). Jurnal Sains dan Informatika, 9(1), 89–99.',
        '[29] Afrizal, N., et al. (2025). Scientific Journal of Informatics, 12(2), 339–348.',
        '[30] Suhendra, C. A., et al. (2021). MATRIK, 20(2), 343–354.',
        '[31] Gardner, E. S., Jr. (2006). Int. J. of Forecasting, 22(4), 637–666.']


def reflist(rs):
    return '<br>'.join(f'<span class="k">{r.split("] ", 1)[0]}]</span> {r.split("] ", 1)[1]}' for r in rs)


slide(19, 'DAFTAR RUJUKAN (1/2)', 'Rujukan [1]–[31], nomor sama dengan artikel', f'<div class="T p refs">{reflist(refs[:16])}</div>')
slide(20, 'DAFTAR RUJUKAN (2/2)', 'Rujukan [1]–[31], nomor sama dengan artikel', f'<div class="T p refs">{reflist(refs[16:])}</div>')

CSS = (HERE / 'slides.css').read_text(encoding='utf-8')
(HERE / 'slides.html').write_text(f'''<!doctype html><html lang="id"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{chr(10).join(SL)}
</body></html>''', encoding='utf-8')
print(f'slides.html: {len(SL)} slides')
