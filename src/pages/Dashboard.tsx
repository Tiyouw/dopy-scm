import { AlertTriangle, ArrowRight, Clock, Flame } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formStockKg, nearExpiryLots, recommendationFor, skuStatuses, thisWeek, weeklyRevenue } from '../domain/analytics';
import { fmtShort, lastWeeks, today } from '../domain/dates';
import { skuKey } from '../domain/inventory';
import { stockOf } from '../domain/ops';
import { FORMS } from '../domain/types';
import { useDB, useRole } from '../data/store';
import { Badge, Card, cx, fmtInt, fmtKg, fmtNum, fmtRp, PageHeader, Stat } from '../ui/kit';
import { FORM_COLORS, formName, label, packName, typeName } from '../ui/names';
import { ROLE_LABEL } from '../ui/Layout';

export default function Dashboard() {
  const db = useDB();
  const role = useRole()!;
  const ref = today();
  const data = useMemo(() => {
    const forms = FORMS.map((f) => ({ form: f, ...formStockKg(db, f, undefined, ref) }));
    const byType = db.settings.coffeeTypes.map((t) => {
      const row: Record<string, string | number> = { name: t.name };
      for (const f of FORMS) row[f] = Math.round(formStockKg(db, f, t.id, ref).total * 10) / 10;
      return row;
    });
    const weeks = [...lastWeeks(16, ref), thisWeek(ref).start];
    const sales = weeklyRevenue(db, weeks).map((w, i) => ({ ...w, label: i === weeks.length - 1 ? 'Minggu ini' : fmtShort(w.week), b2bJt: w.b2b / 1e6, retailJt: w.retail / 1e6 }));
    const statuses = skuStatuses(db, ref);
    const below = statuses.filter((s) => s.below).sort((a, b) => a.stockKg / (a.rop || 1) - b.stockKg / (b.rop || 1));
    const expiring = nearExpiryLots(db, ref);
    const recs = db.settings.coffeeTypes.map((t) => { const x = recommendationFor(db, t.id, ref); return { type: t, r: x.result, buyBy: x.buyBy }; });
    const wk = thisWeek(ref);
    const weekSales = db.sales.filter((s) => s.at.slice(0, 10) >= wk.start && s.at.slice(0, 10) <= wk.end);
    return { forms, byType, sales, statuses, below, expiring, recs, weekSales };
  }, [db, ref]);

  const weekTotal = data.weekSales.reduce((a, s) => a + s.total, 0);
  const lastWeek = data.sales[data.sales.length - 2];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`Halo, ${ROLE_LABEL[role]}. Posisi stok, penjualan, peringatan, dan rekomendasi sangrai minggu ini.`} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {data.forms.map((f) => (
          <Stat key={f.form} label={`Stok ${formName(db, f.form)}`} value={fmtKg(f.total, 1)} hint={`Curah ${fmtNum(f.bulk, 1)} kg · kemasan ${fmtNum(f.packed, 1)} kg`} tone={f.form} />
        ))}
        <Stat label="Penjualan minggu ini" value={fmtRp(weekTotal)} hint={`${data.weekSales.length} transaksi · minggu lalu ${fmtRp((lastWeek?.b2b ?? 0) + (lastWeek?.retail ?? 0))}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title={<span className="flex items-center gap-2"><Flame size={16} className="text-caramel" /> Rekomendasi sangrai minggu ini</span>} actions={role !== 'kasir' ? <Link to="/rekomendasi" className="flex items-center gap-1 text-xs font-bold text-caramel">Rincian <ArrowRight size={14} /></Link> : undefined} className="lg:col-span-1">
          <div className="space-y-3">
            {data.recs.map(({ type, r, buyBy }) => (
              <div key={type.id} className="rounded-xl bg-cream/70 p-3" data-testid={`rec-${type.id}`}>
                <div className="flex items-center justify-between">
                  <div className="font-extrabold">{type.name}</div>
                  <Badge tone={r.roastKg > 0 ? 'roast' : 'good'}>{r.roastKg > 0 ? 'Perlu sangrai' : 'Stok cukup'}</Badge>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-xs text-espresso-600">Sangrai</div>
                    <div className="font-extrabold tabular-nums">{fmtKg(r.roastKg, 1)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-espresso-600">Beli green bean</div>
                    <div className={cx('font-extrabold tabular-nums', r.greenToBuyKg > 0 && 'text-berry')}>{fmtKg(r.greenToBuyKg, 1)}</div>
                  </div>
                </div>
                {buyBy && <div className="mt-1 text-xs text-espresso-600">Beli green paling lambat <b>{buyBy === ref ? 'hari ini' : fmtShort(buyBy)}</b></div>}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Stok per bentuk & jenis (kg)" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.byType} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ece3d7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => fmtKg(v, 1)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {FORMS.map((f) => (
                  <Bar key={f} dataKey={f} name={formName(db, f)} fill={FORM_COLORS[f]} radius={[6, 6, 0, 0]} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title={<span className="flex items-center gap-2"><AlertTriangle size={16} className="text-berry" /> Di bawah reorder point ({data.below.length})</span>}>
          {data.below.length === 0 ? (
            <p className="text-sm text-espresso-600">Semua SKU di atas reorder point.</p>
          ) : (
            <ul className="max-h-72 divide-y divide-cream-200 overflow-y-auto text-sm" data-testid="alert-rop">
              {data.below.map((s) => (
                <li key={s.key} className="flex items-center justify-between gap-3 py-2">
                  <span className="font-semibold">{label(db, s.key)}</span>
                  <span className="whitespace-nowrap text-right tabular-nums">
                    <span className="font-bold text-berry">{fmtNum(s.stockKg, 1)}</span>
                    <span className="text-espresso-600"> / ROP {fmtNum(s.rop, 1)} kg</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={<span className="flex items-center gap-2"><Clock size={16} className="text-amber-700" /> Batch mendekati kedaluwarsa ({data.expiring.length})</span>}>
          {data.expiring.length === 0 ? (
            <p className="text-sm text-espresso-600">Tidak ada batch yang mendekati kedaluwarsa.</p>
          ) : (
            <ul className="max-h-72 divide-y divide-cream-200 overflow-y-auto text-sm" data-testid="alert-expiry">
              {data.expiring.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    <span className="block font-semibold">{l.kind === 'pack' ? `${formName(db, l.form)} ${typeName(db, l.typeId)} ${packName(db, l.packId)}` : `${formName(db, l.form)} ${typeName(db, l.typeId)} (curah)`}</span>
                    <span className="font-mono text-xs text-espresso-600">{l.batchNo}</span>
                  </span>
                  <span className="whitespace-nowrap text-right">
                    <Badge tone={l.days <= 7 ? 'bad' : 'warn'}>{l.days < 0 ? 'kedaluwarsa, perlu dibuang' : `${l.days} hari lagi`}</Badge>
                    <span className="block text-xs text-espresso-600">sisa {fmtNum(l.qtyLeft, l.unit === 'kg' ? 1 : 0)} {l.unit === 'kg' ? 'kg' : 'pcs'}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Penjualan mingguan (juta Rp)" className="mt-4">
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={data.sales} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ece3d7" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: number) => `Rp${fmtNum(v, 2)} jt`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="b2bJt" stackId="a" name="Kafe langganan (B2B)" fill="#2b1d16" isAnimationActive={false} />
              <Bar dataKey="retailJt" stackId="a" name="Konsumen akhir" fill="#b8672e" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="Stok per SKU (pcs kemasan)" className="mt-4" pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-cream/60 text-xs uppercase tracking-wide text-espresso-600">
              <tr>
                <th className="px-3 py-2 text-left">Jenis · bentuk</th>
                {db.settings.packs.map((p) => (
                  <th key={p.id} className="px-3 py-2 text-right">{packName(db, p.id)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {db.settings.coffeeTypes.flatMap((t) =>
                FORMS.map((f) => (
                  <tr key={t.id + f} className="border-t border-cream-200">
                    <td className="px-3 py-2">
                      <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: FORM_COLORS[f] }} />
                      <span className="font-semibold">{t.name}</span> · {formName(db, f)}
                    </td>
                    {db.settings.packs.map((p) => {
                      const k = skuKey(t.id, f, p.id);
                      const st = data.statuses.find((s) => s.key === k);
                      return (
                        <td key={p.id} className={cx('px-3 py-2 text-right font-bold tabular-nums', st?.below && 'text-berry')}>
                          {fmtInt(stockOf(db, k, undefined, ref))}
                        </td>
                      );
                    })}
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        <p className="px-3 py-2 text-xs text-espresso-600">Angka merah = di bawah reorder point.</p>
      </Card>
    </div>
  );
}
