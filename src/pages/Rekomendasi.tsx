import { useMemo, useState } from 'react';
import { recommendationFor } from '../domain/analytics';
import { fmtShort } from '../domain/dates';
import { mutate, useDB, useRole } from '../data/store';
import { Badge, Card, cx, Field, fmtKg, fmtNum, inputCls, PageHeader, Tabs } from '../ui/kit';

function Step({ n, title, formula, calc, result, strong }: { n: number; title: string; formula: string; calc: string; result: string; strong?: boolean }) {
  return (
    <li className={cx('rounded-xl border p-3', strong ? 'border-caramel bg-caramel-100/50' : 'border-cream-300 bg-white')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-cream">{n}</span>
          <div>
            <div className="font-bold">{title}</div>
            <div className="font-mono text-xs text-espresso-600">{formula}</div>
            <div className="mt-1 font-mono text-xs">{calc}</div>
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
              <Step n={1} title="Ramalan roast bean minggu ini (SMA-4)" formula="F = rata-rata 4 minggu terakhir" calc={`(${last4(rec.roastHist)}) / 4`} result={fmtKg(i.forecastRoastKg)} />
              <Step n={2} title="Ramalan bubuk → setara roast bean" formula="F_bubuk ÷ (1 − susut giling)" calc={`(${last4(rec.groundHist)}) / 4 = ${n(i.forecastGroundKg)} ÷ (1 − ${n(s.grindLoss, 2)})`} result={fmtKg(i.forecastGroundKg / (1 - s.grindLoss))} />
              <Step n={3} title="Total kebutuhan roast (setara)" formula="D = F_roast + F_bubuk ÷ (1 − susut)" calc={`${n(i.forecastRoastKg)} + ${n(i.forecastGroundKg / (1 - s.grindLoss))}`} result={fmtKg(r.demandRoastEq)} />
              <Step n={4} title="Safety stock" formula="SS = z × σ(permintaan mingguan) × √LT" calc={`${n(s.z, 2)} × ${n(r.sigma)} × √${n(lt, 1)}`} result={fmtKg(r.safetyStock)} />
              <Step n={5} title="Reorder point" formula="ROP = rata-rata mingguan × LT + SS" calc={`${n(r.avgWeekly)} × ${n(lt, 1)} + ${n(r.safetyStock)}`} result={fmtKg(r.reorderPoint)} />
              <Step n={6} title="Stok roast saat ini (setara)" formula="roast (curah+kemasan) + bubuk ÷ (1 − susut)" calc={`${n(i.roastStockKg)} + ${n(i.groundStockKg)} ÷ ${n(1 - s.grindLoss, 2)}`} result={fmtKg(r.stockRoastEq)} />
              <Step n={7} title="Roast bean yang perlu disangrai" formula="max(0, D + SS − stok)" calc={`${n(r.demandRoastEq)} + ${n(r.safetyStock)} − ${n(r.stockRoastEq)}`} result={fmtKg(r.roastKg)} strong />
              <Step n={8} title="Green bean mentah dibutuhkan" formula="roast ÷ yield ÷ (1 − sortasi)" calc={`${n(r.roastKg)} ÷ ${n(s.roastYield, 2)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenNeededKg)} />
              <Step n={9} title="Green bean untuk SKU green bean" formula="F_green ÷ (1 − sortasi)" calc={`${n(i.forecastGreenKg)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenDirectKg)} />
              <Step n={10} title="Stok green bean (setara mentah)" formula="belum sortasi + sudah sortasi ÷ (1 − sortasi)" calc={`${n(i.greenUnsortedKg)} + ${n(i.greenSortedKg)} ÷ ${n(1 - s.sortasiDefect, 2)}`} result={fmtKg(r.greenStockEqKg)} />
              <Step n={11} title="Green bean yang perlu dibeli" formula="max(0, kebutuhan + SKU green − stok green)" calc={`${n(r.greenNeededKg)} + ${n(r.greenDirectKg)} − ${n(r.greenStockEqKg)}`} result={fmtKg(r.greenToBuyKg)} strong />
            </ol>
            <p className="mt-3 text-xs text-espresso-600">σ dihitung dari {rec.weeks.length} minggu permintaan setara roast ({fmtShort(rec.weeks[0])} – {fmtShort(rec.weeks[rec.weeks.length - 1])}), simpangan baku sampel. Stok roast di bawah ROP berarti perlu sangrai segera.</p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Parameter">
            <div className="space-y-3">
              <Field label="z (tingkat layanan)" hint="1,28 = 90% · 1,65 = 95% · 2,05 = 98% · 2,33 = 99%">
                <input className={inputCls} type="number" step="0.01" min="0" value={s.z} disabled={role !== 'owner'} name="z" onChange={(e) => { const v = Number(e.target.value); if (v >= 0) mutate((d) => { d.settings.z = v; }); }} />
              </Field>
              <Field label="Lead time (minggu)" hint="Waktu tunggu dari keputusan sampai produk siap jual.">
                <input className={inputCls} type="number" step="0.5" min="0.5" value={s.leadTimeWeeks} disabled={role !== 'owner'} name="lt" onChange={(e) => { const v = Number(e.target.value); if (v > 0) mutate((d) => { d.settings.leadTimeWeeks = v; }); }} />
              </Field>
              <div className="rounded-xl bg-cream p-3 text-xs">
                Yield {n(s.roastYield * 100, 0)}% · sortasi {n(s.sortasiDefect * 100, 0)}% · susut giling {n(s.grindLoss * 100, 0)}%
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
