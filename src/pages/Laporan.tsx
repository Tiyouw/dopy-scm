import { Download, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formStockKg, recommendationFor, skuStatuses, weeklyKg } from '../domain/analytics';
import { addDays, fmtDate, lastWeeks, today } from '../domain/dates';
import { compareMethods, lewisCategory } from '../domain/forecast';
import { allSkus, parseKey } from '../domain/inventory';
import { FORMS } from '../domain/types';
import { useDB } from '../data/store';
import { Btn, Card, downloadCsv, Field, fmtKg, fmtNum, fmtRp, inputCls, PageHeader, Table } from '../ui/kit';
import { formName, label } from '../ui/names';

function Section({ title, onCsv, children }: { title: string; onCsv: () => void; children: React.ReactNode }) {
  return (
    <Card
      title={title}
      className="mb-4 break-inside-avoid print:border-0 print:shadow-none"
      actions={<button className="flex items-center gap-1 text-xs font-bold text-caramel print:hidden" onClick={onCsv}><Download size={14} /> CSV</button>}
      pad={false}
    >
      {children}
    </Card>
  );
}

export default function Laporan() {
  const db = useDB();
  const ref = today();
  const [from, setFrom] = useState(addDays(ref, -28));
  const [to, setTo] = useState(ref);

  const stock = useMemo(() => skuStatuses(db, ref), [db, ref]);
  const sales = useMemo(() => {
    const ss = db.sales.filter((s) => s.at.slice(0, 10) >= from && s.at.slice(0, 10) <= to);
    const bySku = new Map<string, { qty: number; kg: number; rev: number }>();
    for (const s of ss)
      for (const l of s.lines) {
        const g = db.settings.packs.find((p) => p.id === parseKey(l.skuKey).packId)?.grams ?? 0;
        const x = bySku.get(l.skuKey) ?? { qty: 0, kg: 0, rev: 0 };
        x.qty += l.qty; x.kg += (l.qty * g) / 1000; x.rev += l.qty * l.price;
        bySku.set(l.skuKey, x);
      }
    const seg = { b2b: ss.filter((s) => s.segment === 'b2b').reduce((a, s) => a + s.total, 0), retail: ss.filter((s) => s.segment === 'retail').reduce((a, s) => a + s.total, 0) };
    return { count: ss.length, rows: [...bySku.entries()].sort((a, b) => b[1].rev - a[1].rev), seg };
  }, [db, from, to]);
  const forecast = useMemo(() => {
    const weeks = lastWeeks(8, ref);
    return allSkus(db.settings).map((s) => {
      const series = weeklyKg(db, weeks, (k) => k === s.key);
      const c = compareMethods(series, db.settings.sesAlpha);
      return { key: s.key, next: c.res['SMA-4'].next ?? 0, mape: c.res['SMA-4'].mape, best: c.best, bestMape: c.res[c.best].mape };
    });
  }, [db, ref]);
  const recs = useMemo(() => db.settings.coffeeTypes.map((t) => ({ t, r: recommendationFor(db, t.id, ref).result })), [db, ref]);

  return (
    <div>
      <PageHeader
        title="Laporan"
        subtitle="Laporan stok, penjualan, peramalan, dan rekomendasi. Ekspor CSV per bagian atau cetak/simpan sebagai PDF."
        actions={<Btn onClick={() => window.print()} className="print:hidden" data-testid="print"><Printer size={16} /> Cetak / Simpan PDF</Btn>}
      />
      <div className="mb-4 hidden print:block">
        <div className="text-lg font-extrabold">Dopy Coffee Roastery — Laporan Persediaan & Peramalan</div>
        <div className="text-sm">Dicetak {fmtDate(ref)} · Penjualan periode {fmtDate(from)} s.d. {fmtDate(to)}</div>
      </div>

      <Section title="1. Laporan stok" onCsv={() => downloadCsv(`laporan-stok-${ref}.csv`, [['SKU', 'Stok (pcs)', 'Stok (kg)', 'Rata2 permintaan/minggu (kg)', 'Safety stock (kg)', 'ROP (kg)', 'Status'], ...stock.map((s) => [label(db, s.key), s.stockPcs, s.stockKg, +s.avgKg.toFixed(3), +s.ss.toFixed(3), +s.rop.toFixed(3), s.below ? 'Di bawah ROP' : 'Aman'])])}>
        <div className="grid grid-cols-3 gap-2 p-3 text-sm">
          {FORMS.map((f) => { const x = formStockKg(db, f); return <div key={f} className="rounded-xl bg-cream p-2"><div className="text-xs">{formName(db, f)}</div><b>{fmtKg(x.total, 1)}</b></div>; })}
        </div>
        <Table>
          <thead><tr><th>SKU</th><th className="text-right">Stok (pcs)</th><th className="text-right">Stok (kg)</th><th className="text-right">ROP (kg)</th><th>Status</th></tr></thead>
          <tbody>{stock.map((s) => <tr key={s.key}><td>{label(db, s.key)}</td><td className="text-right">{s.stockPcs}</td><td className="text-right">{fmtNum(s.stockKg, 1)}</td><td className="text-right">{fmtNum(s.rop, 1)}</td><td className={s.below ? 'font-bold text-berry' : ''}>{s.below ? 'Di bawah ROP' : 'Aman'}</td></tr>)}</tbody>
        </Table>
      </Section>

      <Section title="2. Laporan penjualan" onCsv={() => downloadCsv(`laporan-penjualan-${from}-${to}.csv`, [['SKU', 'Qty (pcs)', 'Kg', 'Pendapatan (Rp)'], ...sales.rows.map(([k, v]) => [label(db, k), v.qty, +v.kg.toFixed(2), v.rev])])}>
        <div className="grid gap-3 p-3 print:hidden sm:grid-cols-2">
          <Field label="Dari"><input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Sampai"><input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
        <div className="grid grid-cols-3 gap-2 px-3 pb-3 text-sm">
          <div className="rounded-xl bg-cream p-2"><div className="text-xs">Transaksi</div><b>{sales.count}</b></div>
          <div className="rounded-xl bg-cream p-2"><div className="text-xs">Kafe (B2B)</div><b>{fmtRp(sales.seg.b2b)}</b></div>
          <div className="rounded-xl bg-cream p-2"><div className="text-xs">Konsumen akhir</div><b>{fmtRp(sales.seg.retail)}</b></div>
        </div>
        <Table>
          <thead><tr><th>SKU</th><th className="text-right">Qty</th><th className="text-right">Kg</th><th className="text-right">Pendapatan</th></tr></thead>
          <tbody>{sales.rows.map(([k, v]) => <tr key={k}><td>{label(db, k)}</td><td className="text-right">{v.qty}</td><td className="text-right">{fmtNum(v.kg, 1)}</td><td className="text-right">{fmtRp(v.rev)}</td></tr>)}</tbody>
        </Table>
      </Section>

      <Section title="3. Laporan peramalan (SMA-4, 8 minggu)" onCsv={() => downloadCsv(`laporan-peramalan-${ref}.csv`, [['SKU', 'Ramalan minggu ini (kg)', 'MAPE SMA-4 (%)', 'Kategori Lewis', 'Metode terbaik', 'MAPE terbaik (%)'], ...forecast.map((f) => [label(db, f.key), +f.next.toFixed(2), f.mape == null ? '' : +f.mape.toFixed(4), lewisCategory(f.mape).label, f.best, f.bestMape == null ? '' : +f.bestMape.toFixed(4)])])}>
        <Table>
          <thead><tr><th>SKU</th><th className="text-right">Ramalan (kg)</th><th className="text-right">MAPE SMA-4</th><th>Lewis</th><th>Terbaik</th></tr></thead>
          <tbody>{forecast.map((f) => <tr key={f.key}><td>{label(db, f.key)}</td><td className="text-right">{fmtNum(f.next)}</td><td className="text-right">{f.mape == null ? '-' : `${fmtNum(f.mape)}%`}</td><td>{lewisCategory(f.mape).label.split(' (')[0]}</td><td>{f.best} ({f.bestMape == null ? '-' : fmtNum(f.bestMape)}%)</td></tr>)}</tbody>
        </Table>
      </Section>

      <Section title="4. Laporan rekomendasi sangrai & pembelian" onCsv={() => downloadCsv(`laporan-rekomendasi-${ref}.csv`, [['Jenis', 'Kebutuhan roast (kg)', 'Safety stock (kg)', 'ROP (kg)', 'Stok roast setara (kg)', 'Sangrai (kg)', 'Green dibutuhkan (kg)', 'Stok green (kg)', 'Beli green (kg)'], ...recs.map(({ t, r }) => [t.name, ...[r.demandRoastEq, r.safetyStock, r.reorderPoint, r.stockRoastEq, r.roastKg, r.greenNeededKg + r.greenDirectKg, r.greenStockEqKg, r.greenToBuyKg].map((x) => +x.toFixed(2))])])}>
        <Table>
          <thead><tr><th>Jenis</th><th className="text-right">Kebutuhan</th><th className="text-right">SS</th><th className="text-right">ROP</th><th className="text-right">Stok</th><th className="text-right">Sangrai</th><th className="text-right">Beli green</th></tr></thead>
          <tbody>{recs.map(({ t, r }) => <tr key={t.id}><td>{t.name}</td><td className="text-right">{fmtNum(r.demandRoastEq, 1)}</td><td className="text-right">{fmtNum(r.safetyStock, 1)}</td><td className="text-right">{fmtNum(r.reorderPoint, 1)}</td><td className="text-right">{fmtNum(r.stockRoastEq, 1)}</td><td className="text-right font-bold">{fmtNum(r.roastKg, 1)}</td><td className="text-right font-bold">{fmtNum(r.greenToBuyKg, 1)}</td></tr>)}</tbody>
        </Table>
        <p className="p-3 text-xs text-espresso-600">Semua angka dalam kg. Rumus lengkap ada di menu Rekomendasi.</p>
      </Section>
    </div>
  );
}
