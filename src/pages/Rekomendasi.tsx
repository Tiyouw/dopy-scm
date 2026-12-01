import { useMemo, useState } from 'react';
import { recommendationFor } from '../domain/analytics';
import { fmtShort } from '../domain/dates';
import { mutate, useDB, useRole } from '../data/store';
import { Badge, Card, cx, Field, fmtKg, fmtNum, inputCls, PageHeader, Tabs } from '../ui/kit';

/** Plain-language "apa ini?" box: what it is, the formula, an example with numbers. */
function Info({ what, formula, example, testId }: { what: string; formula?: string; example?: string; testId?: string }) {
  return (
    <details className="group mt-1 text-xs" data-testid={testId ?? 'info'}>
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-bold text-caramel-600 [&::-webkit-details-marker]:hidden">
        <span className="grid h-4 w-4 place-items-center rounded-full border border-caramel-600 text-[10px]">i</span> apa ini?
      </summary>
      <div className="mt-1 space-y-0.5 rounded-lg bg-cream p-2 text-espresso-700">
        <div><b>Apa ini:</b> {what}</div>
        {formula && <div><b>Rumus:</b> <span className="font-mono">{formula}</span></div>}
        {example && <div><b>Contoh:</b> {example}</div>}
      </div>
    </details>
  );
}

function Step({ n, title, formula, calc, result, strong, hint, info }: { n: number; title: string; formula: string; calc: string; result: string; strong?: boolean; hint: string; info: { what: string; example: string } }) {
  return (
    <li className={cx('rounded-xl border p-3', strong ? 'border-caramel bg-caramel-100/50' : 'border-cream-300 bg-white')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-cream">{n}</span>
          <div>
            <div className="font-bold">{title}</div>
            <div className="text-xs text-espresso-700" data-testid="step-hint">{hint}</div>
            <div className="mt-1 font-mono text-xs text-espresso-600">{formula}</div>
            <div className="mt-1 font-mono text-xs">{calc}</div>
            <Info what={info.what} formula={formula} example={info.example} />
          </div>
        </div>
        <div className={cx('whitespace-nowrap text-right font-extrabold tabular-nums', strong && 'text-lg text-caramel-600')}>{result}</div>
      </div>
    </li>
  );
}

export default function Rekomendasi() {
  const db = useDB();
  const role = useRole();
  const s = db.settings;
  const [typeId, setTypeId] = useState(s.coffeeTypes[0].id);
  const rec = useMemo(() => recommendationFor(db, typeId), [db, typeId]);
  const { input: i, result: r } = rec;
  const n = (x: number, d = 2) => fmtNum(x, d);
  const last4 = (h: number[]) => h.slice(-4).map((x) => n(x, 1)).join(' + ');
  const lt = s.leadTimeWeeks;

  return (
    <div>
      <PageHeader title="Rekomendasi Sangrai & Pembelian" subtitle="Mengubah ramalan SMA-4 menjadi jumlah roast bean yang perlu disangrai dan green bean yang perlu dibeli minggu ini, lengkap dengan safety stock dan reorder point." />
      <Tabs value={typeId} onChange={setTypeId} items={s.coffeeTypes.map((t) => ({ id: t.id, label: t.name }))} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-espresso p-4 text-cream" data-testid="rec-roast">
              <div className="text-xs font-semibold uppercase tracking-wide text-cream/70">Sangrai minggu ini</div>
              <div className="mt-1 text-3xl font-extrabold tabular-nums">{fmtKg(r.roastKg, 1)}</div>
              <div className="text-xs text-cream/70">roast bean ≈ {fmtKg(r.roastKg / s.roastYield, 1)} green bersih</div>
            </div>
            <div className={cx('rounded-2xl p-4', r.greenToBuyKg > 0 ? 'bg-berry text-white' : 'bg-leaf text-white')} data-testid="rec-buy">
              <div className="text-xs font-semibold uppercase tracking-wide text-white/80">Beli green bean</div>
              <div className="mt-1 text-3xl font-extrabold tabular-nums">{fmtKg(r.greenToBuyKg, 1)}</div>
              <div className="text-xs text-white/80">{r.greenToBuyKg > 0 ? 'stok green tidak cukup' : 'stok green mencukupi'}</div>
            </div>
          </div>

          <Card title="Perhitungan langkah demi langkah">
            <ol className="space-y-2 text-sm" data-testid="rec-steps">
              <Step n={1} title="Ramalan roast bean minggu ini (SMA-4)" hint="Perkiraan berapa kg roast bean (kemasan + curah) yang akan laku minggu ini." info={{ what: "Rata-rata penjualan 4 minggu terakhir, dipakai sebagai tebakan minggu ini.", example: "Terjual 19, 21, 20, 22 kg → (19+21+20+22)/4 = 20,5 kg." }} formula="F = rata-rata 4 minggu terakhir" calc={`(${last4(rec.roastHist)}) / 4`} result={fmtKg(i.forecastRoastKg)} />
              <Step n={2} title="Ramalan bubuk → setara roast bean" hint="Bubuk dibuat dari roast bean, jadi ramalan bubuk diubah ke kg roast yang harus disangrai." info={{ what: "Giling menyusutkan berat sedikit (susut giling), jadi butuh roast sedikit lebih banyak dari bubuk yang dijual.", example: "Ramalan bubuk 9,9 kg, susut 1% → 9,9 ÷ 0,99 = 10 kg roast." }} formula="F_bubuk ÷ (1 − susut giling)" calc={`(${last4(rec.groundHist)}) / 4 = ${n(i.forecastGroundKg)} ÷ (1 − ${n(s.grindLoss, 2)})`} result={fmtKg(i.forecastGroundKg / (1 - s.grindLoss))} />
              <Step n={3} title="Total kebutuhan roast (setara)" hint="Total roast bean yang dibutuhkan minggu ini (D = demand)." info={{ what: "Kebutuhan roast untuk dijual langsung + untuk digiling jadi bubuk, dikurangi yang sudah terjual sejak Senin (stoknya sudah berkurang).", example: "20,5 + 10 − 12 terjual = 18,5 kg." }} formula="D = sisa ramalan roast + sisa ramalan bubuk ÷ (1 − susut)" calc={`${n(r.forecastRoastEq)} − sudah terjual Senin s.d. hari ini ${n(r.soldRoastEq)}`} result={fmtKg(r.demandRoastEq)} />
              <Step n={4} title="Safety stock" hint="Stok cadangan (SS) supaya tidak kehabisan kalau penjualan lebih ramai dari ramalan." info={{ what: "Makin naik-turun penjualan (σ) dan makin tinggi target layanan (z), makin besar cadangannya.", example: "z 1,65 × σ 2 kg × √1 minggu = 3,3 kg cadangan." }} formula="SS = z × σ(permintaan mingguan) × √LT" calc={`${n(s.z, 2)} × ${n(r.sigma)} × √${n(lt, 1)}`} result={fmtKg(r.safetyStock)} />
              <Step n={5} title="Reorder point" hint="Titik pesan ulang (ROP): kalau stok sudah turun sampai angka ini, saatnya sangrai/beli lagi." info={{ what: "Pemakaian selama menunggu (lead time) ditambah cadangan.", example: "Rata-rata 30 kg/minggu × 1 minggu + SS 3,3 = 33,3 kg." }} formula="ROP = rata-rata mingguan × LT + SS" calc={`${n(r.avgWeekly)} × ${n(lt, 1)} + ${n(r.safetyStock)}`} result={fmtKg(r.reorderPoint)} />
              <Step n={6} title="Stok roast saat ini (setara)" hint="Stok roast yang masih ada sekarang, termasuk bubuk yang dihitung balik ke roast." info={{ what: "Diambil langsung dari sisa batch di menu Stok & Batch.", example: "Roast 12 kg + bubuk 4,95 kg ÷ 0,99 = 17 kg." }} formula="roast (curah+kemasan) + bubuk ÷ (1 − susut)" calc={`${n(i.roastStockKg)} + ${n(i.groundStockKg)} ÷ ${n(1 - s.grindLoss, 2)}`} result={fmtKg(r.stockRoastEq)} />
              <Step n={7} title="Roast bean yang perlu disangrai" hint="Jawaban utama: berapa kg roast bean yang perlu disangrai minggu ini." info={{ what: "Kebutuhan + cadangan − stok yang sudah ada. Kalau hasilnya minus, berarti cukup (0).", example: "30,5 + 3,3 − 17 = 16,8 kg disangrai." }} formula="max(0, D + SS − stok)" calc={`${n(r.demandRoastEq)} + ${n(r.safetyStock)} − ${n(r.stockRoastEq)}`} result={fmtKg(r.roastKg)} strong />
              <Step n={8} title="Green bean mentah dibutuhkan" hint="Berapa kg green bean mentah yang harus masuk proses untuk menghasilkan roast tadi." info={{ what: "Sangrai menyusutkan berat (yield) dan sortasi membuang biji cacat.", example: "16,8 ÷ 0,82 ÷ 0,96 = 21,3 kg green mentah." }} formula="roast ÷ yield ÷ (1 − sortasi)" calc={`${n(r.roastKg)} ÷ ${n(s.roastYield, 2)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenNeededKg)} />
              <Step n={9} title="Green bean untuk SKU green bean" hint="Green bean yang dijual mentah (SKU green) juga memakai stok green." info={{ what: "Ramalan penjualan green ditambah porsi yang terbuang di sortasi.", example: "Ramalan 4,8 kg ÷ 0,96 = 5 kg." }} formula="F_green ÷ (1 − sortasi)" calc={`${n(i.forecastGreenKg)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenDirectKg)} />
              <Step n={10} title="Stok green bean (setara mentah)" hint="Green bean yang masih ada di gudang, disamakan ke berat sebelum sortasi." info={{ what: "Yang sudah disortasi dihitung balik ke berat mentah supaya bisa dibandingkan.", example: "Belum sortasi 10 kg + sudah sortasi 9,6 ÷ 0,96 = 20 kg." }} formula="belum sortasi + sudah sortasi ÷ (1 − sortasi)" calc={`${n(i.greenUnsortedKg)} + ${n(i.greenSortedKg)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenStockEqKg)} />
              <Step n={11} title="Green bean yang perlu dibeli" hint="Jawaban kedua: berapa kg green bean yang perlu dibeli ke pemasok." info={{ what: "Kebutuhan green (untuk sangrai + dijual mentah) − stok green yang ada; minus berarti tidak perlu beli.", example: "21,3 + 5 − 20 = 6,3 kg dibeli." }} formula="max(0, kebutuhan + SKU green − stok green)" calc={`${n(r.greenNeededKg)} + ${n(r.greenDirectKg)} − ${n(r.greenStockEqKg)}`} result={fmtKg(r.greenToBuyKg)} strong />
            </ol>
            <p className="mt-3 text-xs text-espresso-600">σ dihitung dari {rec.weeks.length} minggu permintaan setara roast ({fmtShort(rec.weeks[0])} – {fmtShort(rec.weeks[rec.weeks.length - 1])}), simpangan baku sampel. Stok roast di bawah ROP berarti perlu sangrai segera.</p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Parameter">
            <div className="space-y-3">
              <Field label="z (tingkat layanan)" hint={<>Seberapa yakin kita tidak kehabisan stok. 1,28 = 90% · 1,65 = 95% · 2,05 = 98% · 2,33 = 99%.<Info testId="info-z" what="Angka dari tabel distribusi normal untuk target layanan. z 1,65 artinya 95 dari 100 minggu stok cukup walaupun penjualan lebih ramai dari ramalan." formula="SS = z × σ × √LT" example="Naikkan z dari 1,65 ke 2,33 (99%) → safety stock naik ±40%: risiko kehabisan turun, tapi stok yang disimpan lebih banyak." /></>}>
                <input className={inputCls} type="number" step="0.01" min="0" value={s.z} disabled={role !== 'owner'} name="z" onChange={(e) => { const v = Number(e.target.value); if (v >= 0) mutate((d) => { d.settings.z = v; }); }} />
              </Field>
              <Field label="Lead time (minggu)" hint={<>Waktu tunggu dari keputusan sangrai/beli sampai produk siap jual.<Info testId="info-lt" what="Selama menunggu, penjualan tetap jalan, jadi stok harus cukup untuk masa tunggu ini." formula="ROP = rata-rata mingguan × LT + SS" example="LT 1 minggu, jual 30 kg/minggu → perlu 30 kg + SS sebelum stok baru datang. LT 2 minggu → 60 kg + SS." /></>}>
                <input className={inputCls} type="number" step="0.5" min="0.5" value={s.leadTimeWeeks} disabled={role !== 'owner'} name="lt" onChange={(e) => { const v = Number(e.target.value); if (v > 0) mutate((d) => { d.settings.leadTimeWeeks = v; }); }} />
              </Field>
              <div className="space-y-2 rounded-xl bg-cream p-3 text-xs" data-testid="param-yield">
                <div><b>Yield sangrai {n(s.roastYield * 100, 0)}%</b>: 1 kg green jadi {n(s.roastYield, 2)} kg roast (air menguap saat disangrai).<Info testId="info-yield" what="Rendemen sangrai: perbandingan berat roast yang keluar dengan green yang masuk." formula="roast = green × yield" example={`10 kg green × ${n(s.roastYield, 2)} = ${n(10 * s.roastYield, 1)} kg roast.`} /></div>
                <div><b>Sortasi {n(s.sortasiDefect * 100, 0)}%</b>: bagian green bean cacat yang dibuang sebelum disangrai.<Info testId="info-sortasi" what="Persentase biji cacat (pecah, berlubang, hitam) yang disisihkan saat sortasi." formula="green bersih = green mentah × (1 − sortasi)" example={`50 kg mentah × ${n(1 - s.sortasiDefect, 2)} = ${n(50 * (1 - s.sortasiDefect), 1)} kg bersih.`} /></div>
                <div><b>Susut giling {n(s.grindLoss * 100, 0)}%</b>: berat yang hilang saat roast digiling jadi bubuk.<Info testId="info-giling" what="Serbuk yang menempel di mesin atau terbang saat penggilingan." formula="bubuk = roast × (1 − susut)" example={`10 kg roast × ${n(1 - s.grindLoss, 2)} = ${n(10 * (1 - s.grindLoss), 1)} kg bubuk.`} /></div>
                <div><b>σ (sigma)</b>: seberapa naik-turun permintaan mingguan, dalam kg.<Info testId="info-sigma" what="Simpangan baku (standar deviasi) permintaan mingguan. Penjualan stabil → σ kecil; sering melonjak → σ besar." formula="σ = √( Σ(Dᵢ − rata-rata)² / (n − 1) )" example="Penjualan 28, 30, 32 kg → rata-rata 30, σ = 2 kg." /></div>
              </div>
            </div>
          </Card>
          <Card title="Status stok roast">
            <div className="text-sm">
              <div className="flex justify-between"><span>Stok setara</span><b>{fmtKg(r.stockRoastEq, 1)}</b></div>
              <div className="flex justify-between"><span>ROP</span><b>{fmtKg(r.reorderPoint, 1)}</b></div>
              <div className="mt-2">{r.stockRoastEq < r.reorderPoint ? <Badge tone="bad">Di bawah ROP — jadwalkan sangrai</Badge> : <Badge tone="good">Di atas ROP</Badge>}</div>
            </div>
          </Card>
          <Card title="Semua jenis">
            <ul className="space-y-2 text-sm">
              {s.coffeeTypes.map((t) => {
                const x = recommendationFor(db, t.id).result;
                return (
                  <li key={t.id} className="flex justify-between">
                    <span className="font-semibold">{t.name}</span>
                    <span className="tabular-nums">sangrai {n(x.roastKg, 1)} · beli {n(x.greenToBuyKg, 1)} kg</span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
