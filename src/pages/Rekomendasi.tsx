import { useMemo, useState } from 'react';
import { recommendationFor } from '../domain/analytics';
import { fmtDate, fmtShort, today } from '../domain/dates';
import { mutate, useDB, useRole } from '../data/store';
import { Badge, Card, cx, fmtKg, fmtNum, Glossary, PageHeader, SettingInput, Tabs } from '../ui/kit';

/** One line of the calculation: what it is, the formula, the numbers, the result. Readable without extra clicks. */
function Step({ n, title, hint, formula, calc, result, strong }: { n: number; title: string; hint: string; formula: string; calc: string; result: string; strong?: boolean }) {
  return (
    <li className={cx('rounded-xl border p-3', strong ? 'border-caramel bg-caramel-100/50' : 'border-cream-300 bg-white')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-cream">{n}</span>
          <div className="min-w-0">
            <div className="font-bold">{title}</div>
            <div className="text-xs text-espresso-700" data-testid="step-hint">{hint}</div>
            <div className="mt-1 font-mono text-xs text-espresso-600">{formula}</div>
            <div className="mt-0.5 break-words font-mono text-xs">{calc}</div>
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
  const ref = today();
  const [typeId, setTypeId] = useState(s.coffeeTypes[0].id);
  const rec = useMemo(() => recommendationFor(db, typeId, ref), [db, typeId, ref]);
  const all = useMemo(() => s.coffeeTypes.map((t) => ({ t, rec: recommendationFor(db, t.id, ref) })), [db, s.coffeeTypes, ref]);
  const { input: i, result: r } = rec;
  const n = (x: number, d = 2) => fmtNum(x, d);
  const last4 = (h: number[]) => h.slice(-4).map((x) => n(x, 1)).join(' + ');
  const lt = s.leadTimeWeeks;
  const ltSupDays = i.supplierLeadTimeDays ?? lt * 7;
  const sortasiKeep = n(1 - s.sortasiDefect, 2);
  const buyText = rec.buyBy == null ? 'belum ada permintaan' : rec.buyBy === ref ? 'hari ini' : fmtDate(rec.buyBy);

  return (
    <div>
      <PageHeader title="Rekomendasi Sangrai & Pembelian" subtitle="Mengubah ramalan SMA-4 menjadi jumlah roast bean yang perlu disangrai dan green bean yang perlu dibeli minggu ini, lengkap dengan safety stock, reorder point, dan batas tanggal beli." />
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
              <div className="text-xs text-white/90" data-testid="buy-by">{r.greenToBuyKg > 0 ? 'stok green kurang, ' : 'cukup untuk minggu ini, '}pesan berikutnya paling lambat <b>{buyText}</b></div>
            </div>
          </div>

          <Card title="Perhitungan langkah demi langkah">
            <p className="mb-3 text-xs text-espresso-600">Semua angka dalam kg. <b>Setara roast</b> = bubuk dihitung balik ke kg roast bean yang dibutuhkan untuk membuatnya.</p>
            <ol className="space-y-2 text-sm" data-testid="rec-steps">
              <Step n={1} title="Ramalan roast bean minggu ini (SMA-4)" hint="Rata-rata penjualan roast bean 4 minggu terakhir." formula="F_roast = rata-rata 4 minggu terakhir" calc={`(${last4(rec.roastHist)}) / 4`} result={fmtKg(i.forecastRoastKg)} />
              <Step n={2} title="Ramalan bubuk, setara roast" hint="Bubuk dibuat dari roast bean; susut giling membuat roast yang dibutuhkan sedikit lebih banyak." formula="F_bubuk ÷ (1 − susut giling)" calc={`(${last4(rec.groundHist)}) / 4 = ${n(i.forecastGroundKg)} ÷ ${n(1 - s.grindLoss, 2)}`} result={fmtKg(i.forecastGroundKg / (1 - s.grindLoss))} />
              <Step n={3} title="Sudah terjual minggu ini (setara roast)" hint="Penjualan Senin sampai sekarang. Stoknya sudah berkurang, jadi tidak dihitung lagi." formula="roast terjual + bubuk terjual ÷ (1 − susut giling)" calc={`${n(i.soldRoastKg ?? 0)} + ${n(i.soldGroundKg ?? 0)} ÷ ${n(1 - s.grindLoss, 2)}`} result={fmtKg(r.soldRoastEq)} />
              <Step n={4} title="Sisa kebutuhan minggu ini (D)" hint="Ramalan seminggu dikurangi yang sudah terjual, per bentuk, tidak pernah minus." formula="D = maks(0, F_roast − terjual roast) + maks(0, F_bubuk − terjual bubuk) ÷ (1 − susut)" calc={`${n(r.forecastRoastEq)} ramalan − ${n(r.soldRoastEq)} terjual`} result={fmtKg(r.demandRoastEq)} />
              <Step n={5} title="Safety stock roast (SS)" hint="Cadangan kalau penjualan lebih ramai dari ramalan." formula="SS = z × σ × √(lead time sangrai)" calc={`${n(s.z, 2)} × ${n(r.sigma)} × √${n(lt, 1)}`} result={fmtKg(r.safetyStock)} />
              <Step n={6} title="Reorder point roast (ROP)" hint="Kalau stok roast turun sampai angka ini, saatnya sangrai." formula="ROP = rata-rata mingguan × lead time sangrai + SS" calc={`${n(r.avgWeekly)} × ${n(lt, 1)} + ${n(r.safetyStock)}`} result={fmtKg(r.reorderPoint)} />
              <Step n={7} title="Stok roast saat ini (setara roast)" hint="Sisa batch roast dan bubuk yang belum kedaluwarsa (curah + kemasan)." formula="roast + bubuk ÷ (1 − susut giling)" calc={`${n(i.roastStockKg)} + ${n(i.groundStockKg)} ÷ ${n(1 - s.grindLoss, 2)}`} result={fmtKg(r.stockRoastEq)} />
              <Step n={8} title="Roast bean yang perlu disangrai" hint="Jawaban utama. Minus berarti stok cukup (0)." formula="maks(0, D + SS − stok roast)" calc={`${n(r.demandRoastEq)} + ${n(r.safetyStock)} − ${n(r.stockRoastEq)}`} result={fmtKg(r.roastKg)} strong />
              <Step n={9} title="Green bean mentah untuk sangrai" hint="Berat green sebelum sortasi yang menghasilkan roast tadi." formula="roast ÷ yield ÷ (1 − sortasi)" calc={`${n(r.roastKg)} ÷ ${n(s.roastYield, 2)} ÷ ${sortasiKeep}`} result={fmtKg(r.greenNeededKg)} />
              <Step n={10} title="Green bean untuk SKU green bean" hint="Sisa ramalan green yang dijual mentah minggu ini, ditambah porsi cacat sortasi." formula="maks(0, F_green − terjual green) ÷ (1 − sortasi)" calc={`maks(0, ${n(i.forecastGreenKg)} − ${n(i.soldGreenKg ?? 0)}) ÷ ${sortasiKeep}`} result={fmtKg(r.greenDirectKg)} />
              <Step n={11} title="Stok green bean (setara mentah)" hint="Yang sudah disortasi dihitung balik ke berat sebelum sortasi." formula="belum sortasi + sudah sortasi ÷ (1 − sortasi)" calc={`${n(i.greenUnsortedKg)} + ${n(i.greenSortedKg)} ÷ ${sortasiKeep}`} result={fmtKg(r.greenStockEqKg)} />
              <Step n={12} title="Safety stock green bean" hint={`Cadangan green selama menunggu kiriman pemasok (${ltSupDays} hari).`} formula="SS_green = z × σ_green × √(lead time pemasok ÷ 7)" calc={`${n(s.z, 2)} × ${n(r.greenSigma)} × √(${ltSupDays} ÷ 7)`} result={fmtKg(r.greenSafetyStock)} />
              <Step n={13} title="Green bean yang perlu dibeli" hint="Jawaban kedua. Minus berarti tidak perlu beli sekarang." formula="maks(0, untuk sangrai + SKU green + SS_green − stok green)" calc={`${n(r.greenNeededKg)} + ${n(r.greenDirectKg)} + ${n(r.greenSafetyStock)} − ${n(r.greenStockEqKg)}`} result={fmtKg(r.greenToBuyKg)} strong />
              <Step n={14} title="Beli paling lambat" hint="Pesan ke pemasok paling lambat saat sisa green setelah dipakai minggu ini turun ke ROP green." formula="ROP_green = rata-rata green mingguan × lead time pemasok ÷ 7 + SS_green; hari = (sisa − ROP_green) ÷ pemakaian per hari" calc={`ROP_green ${n(r.greenAvgWeekly)} × ${ltSupDays}/7 + ${n(r.greenSafetyStock)} = ${n(r.greenReorderPoint)}; sisa ${n(r.greenAfterUseKg)}`} result={buyText} strong />
            </ol>
            <p className="mt-3 text-xs text-espresso-600">σ dihitung dari {rec.weeks.length} minggu penjualan ({fmtShort(rec.weeks[0])} – {fmtShort(rec.weeks[rec.weeks.length - 1])}).</p>
          </Card>

          <Glossary
            items={[
              { term: 'Setara roast', text: 'Bubuk diubah ke kg roast bean yang dibutuhkan untuk membuatnya: bubuk ÷ (1 − susut giling). Dengan begitu roast dan bubuk bisa dijumlah.' },
              { term: 'Safety stock (SS)', text: 'Stok cadangan supaya tidak kehabisan kalau penjualan lebih ramai dari ramalan. Makin naik-turun penjualan dan makin tinggi z, makin besar cadangannya.' },
              { term: 'z (tingkat layanan)', text: 'Seberapa yakin stok tidak habis. 1,28 = 90%, 1,65 = 95%, 2,05 = 98%, 2,33 = 99% minggu tanpa kehabisan.' },
              { term: 'σ (sigma)', text: 'Seberapa naik-turun penjualan mingguan, dalam kg. Penjualan 28, 30, 32 kg → rata-rata 30, σ = 2 kg. Penjualan stabil → σ kecil.' },
              { term: 'Lead time', text: `Lama menunggu sampai barang siap. Lead time sangrai (${n(lt, 1)} minggu) dipakai untuk roast; lead time pemasok (dari menu Pemasok, ${rec.supplier?.name ?? 'pemasok'} ${ltSupDays} hari) dipakai untuk green bean.` },
              { term: 'Reorder point (ROP)', text: 'Batas stok untuk mulai sangrai atau memesan: pemakaian selama lead time + safety stock.' },
              { term: 'Yield sangrai', text: `Berat roast yang keluar dari 1 kg green: ${n(s.roastYield * 100, 0)}% (air menguap saat disangrai).` },
              { term: 'Sortasi & susut giling', text: `Sortasi membuang ${n(s.sortasiDefect * 100, 0)}% biji cacat sebelum disangrai; giling kehilangan ${n(s.grindLoss * 100, 0)}% berat.` },
            ]}
          />
        </div>

        <div className="space-y-4">
          <Card title="Parameter">
            <div className="space-y-3" data-testid="rec-params">
              <SettingInput label="z (tingkat layanan)" setting="z" step="0.01" name="z" value={s.z} disabled={role !== 'owner'} onSave={(v) => mutate((d) => { d.settings.z = v; })} hint="0,5–3. 1,65 = 95% minggu tanpa kehabisan." />
              <SettingInput label="Lead time sangrai" suffix="minggu" setting="leadTimeWeeks" step="0.5" name="lt" value={lt} disabled={role !== 'owner'} onSave={(v) => mutate((d) => { d.settings.leadTimeWeeks = v; })} hint="Dari keputusan sangrai sampai siap jual." />
              <div className="rounded-xl bg-cream p-3 text-xs" data-testid="param-supplier-lt">
                <b>Lead time pemasok: {ltSupDays} hari</b> ({rec.supplier?.name ?? 'belum ada pemasok'}). Diambil dari menu Pemasok, dipakai untuk safety stock dan batas tanggal beli green bean.
              </div>
              <div className="rounded-xl bg-cream p-3 text-xs" data-testid="param-yield">
                Yield sangrai <b>{n(s.roastYield * 100, 0)}%</b> · sortasi <b>{n(s.sortasiDefect * 100, 0)}%</b> · susut giling <b>{n(s.grindLoss * 100, 0)}%</b>. Ubah di menu Pengaturan.
              </div>
            </div>
          </Card>
          <Card title="Status stok">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Roast (setara)</span><b>{fmtKg(r.stockRoastEq, 1)} / ROP {fmtNum(r.reorderPoint, 1)}</b></div>
              <div>{r.stockRoastEq < r.reorderPoint ? <Badge tone="bad">Roast di bawah ROP, jadwalkan sangrai</Badge> : <Badge tone="good">Roast di atas ROP</Badge>}</div>
              <div className="flex justify-between pt-2"><span>Green (setara mentah)</span><b>{fmtKg(r.greenStockEqKg, 1)} / ROP {fmtNum(r.greenReorderPoint, 1)}</b></div>
              <div>{r.greenToBuyKg > 0 || r.buyInDays === 0 ? <Badge tone="bad">Pesan green bean hari ini</Badge> : <Badge tone="good">Pesan paling lambat {buyText}</Badge>}</div>
            </div>
          </Card>
          <Card title="Semua jenis">
            <ul className="space-y-2 text-sm">
              {all.map(({ t, rec: x }) => (
                <li key={t.id}>
                  <div className="flex justify-between"><span className="font-semibold">{t.name}</span><span className="tabular-nums">sangrai {n(x.result.roastKg, 1)} · beli {n(x.result.greenToBuyKg, 1)} kg</span></div>
                  <div className="text-right text-xs text-espresso-600">beli paling lambat {x.buyBy == null ? '-' : x.buyBy === ref ? 'hari ini' : fmtDate(x.buyBy)}</div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
