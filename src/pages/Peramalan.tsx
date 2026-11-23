import { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { targetPred, weeklyKg, type Target } from '../domain/analytics';
import { addDays, fmtShort, lastWeeks } from '../domain/dates';
import { compareMethods, lewisCategory, ses, sma, wma, type Method } from '../domain/forecast';
import { allSkus } from '../domain/inventory';
import { FORMS, type Form } from '../domain/types';
import { mutate, useDB } from '../data/store';
import { Badge, Card, cx, downloadCsv, Field, fmtNum, inputCls, PageHeader, Table, Tabs } from '../ui/kit';
import { formName, label } from '../ui/names';

export function useForecast(target: Target, weeksN: number, alpha: number) {
  const db = useDB();
  return useMemo(() => {
    const weeks = lastWeeks(weeksN);
    const series = weeklyKg(db, weeks, targetPred(target));
    const cmp = compareMethods(series, alpha);
    return { weeks, series, cmp };
  }, [db, target, weeksN, alpha]);
}

export default function Peramalan() {
  const db = useDB();
  const [mode, setMode] = useState<'sku' | 'form'>('sku');
  const [sku, setSku] = useState('S|arabika|roast|p200');
  const [form, setForm] = useState<Form>('roast');
  const [typeId, setTypeId] = useState<string>('all');
  const [weeksN, setWeeksN] = useState(8);
  const alpha = db.settings.sesAlpha;
  const target: Target = useMemo(() => (mode === 'sku' ? { kind: 'sku', key: sku } : { kind: 'form', form, typeId }), [mode, sku, form, typeId]);
  const { weeks, series, cmp } = useForecast(target, weeksN, alpha);
  const sma4 = cmp.res['SMA-4'];
  const lewis = lewisCategory(sma4.mape);
  const title = mode === 'sku' ? label(db, sku) : `${formName(db, form)} ${typeId === 'all' ? '(semua jenis)' : db.settings.coffeeTypes.find((t) => t.id === typeId)?.name}`;

  const chart = useMemo(() => {
    const s = sma(series), w = wma(series), e = ses(series, alpha);
    return [...series, null].map((a, i) => ({
      name: i < series.length ? `M${i + 1}` : `M${i + 1}*`,
      Aktual: a,
      'SMA-4': s[i],
      'WMA-4': w[i],
      SES: i === 0 ? null : e[i],
    }));
  }, [series, alpha]);

  const rows = sma4.rows.slice(4);
  const errs = rows.map((r) => r.errorPct ?? 0);

  return (
    <div>
      <PageHeader
        title="Peramalan Permintaan"
        subtitle="Simple Moving Average 4 minggu (SMA-4) sesuai proposal, dievaluasi dengan MAPE dan kriteria Lewis (1982), dibandingkan dengan WMA-4 dan Single Exponential Smoothing."
        actions={<button className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm font-bold" onClick={() => downloadCsv(`peramalan-${title}.csv`, [['Minggu', 'Mulai', 'Aktual (kg)', 'Ramalan SMA-4 (kg)', 'Selisih absolut (kg)', 'Error (%)'], ...sma4.rows.map((r, i) => [r.period, weeks[i], r.actual, r.forecast ?? '', r.absError ?? '', r.errorPct ?? '']), [series.length + 1, addDays(weeks[weeks.length - 1], 7), '', sma4.next ?? '', '', ''], ['MAPE', '', '', '', '', sma4.mape ?? '']])}>Ekspor CSV</button>}
      />
      <Card className="mb-4">
        <div className="grid gap-3 md:grid-cols-4">
          <Field label="Ramal per">
            <Tabs value={mode} onChange={setMode} items={[{ id: 'sku', label: 'SKU' }, { id: 'form', label: 'Bentuk' }]} />
          </Field>
          {mode === 'sku' ? (
            <Field label="SKU">
              <select className={inputCls} value={sku} onChange={(e) => setSku(e.target.value)} name="sku">
                {allSkus(db.settings).map((s) => <option key={s.key} value={s.key}>{label(db, s.key)}</option>)}
              </select>
            </Field>
          ) : (
            <>
              <Field label="Bentuk">
                <select className={inputCls} value={form} onChange={(e) => setForm(e.target.value as Form)}>{FORMS.map((f) => <option key={f} value={f}>{formName(db, f)}</option>)}</select>
              </Field>
              <Field label="Jenis">
                <select className={inputCls} value={typeId} onChange={(e) => setTypeId(e.target.value)}>
                  <option value="all">Semua jenis</option>
                  {db.settings.coffeeTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
            </>
          )}
          <Field label="Periode data">
            <select className={inputCls} value={weeksN} onChange={(e) => setWeeksN(Number(e.target.value))} name="weeks">
              <option value={8}>8 minggu terakhir</option>
              <option value={12}>12 minggu terakhir</option>
              <option value={16}>16 minggu terakhir</option>
            </select>
          </Field>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title={`Tabel SMA-4: ${title} (kg)`} className="lg:col-span-3" pad={false}>
          <Table>
            <thead><tr><th>Minggu</th><th className="text-right">Aktual (kg)</th><th className="text-right">Ramalan SMA-4 (kg)</th><th className="text-right">Selisih absolut (kg)</th><th className="text-right">Error (%)</th></tr></thead>
            <tbody data-testid="sma-table">
              <tr>
                <td>1-4</td>
                <td className="text-right">{series.slice(0, 4).map((x) => fmtNum(x, x % 1 ? 1 : 0)).join(', ')}</td>
                <td className="text-right">-</td><td className="text-right">-</td><td className="text-right">-</td>
              </tr>
              {rows.map((r) => (
                <tr key={r.period}>
                  <td>{r.period} <span className="text-xs text-espresso-600">({fmtShort(weeks[r.period - 1])})</span></td>
                  <td className="text-right">{fmtNum(r.actual, r.actual % 1 ? 2 : 0)}</td>
                  <td className="text-right">{fmtNum(r.forecast ?? 0)}</td>
                  <td className="text-right">{fmtNum(r.absError ?? 0)}</td>
                  <td className="text-right">{fmtNum(r.errorPct ?? 0)}</td>
                </tr>
              ))}
              <tr className="bg-caramel-100/60 font-bold">
                <td>{series.length + 1} <span className="text-xs font-normal">(minggu ini)</span></td>
                <td className="text-right">?</td>
                <td className="text-right" data-testid="next-forecast">{fmtNum(sma4.next ?? 0)}</td>
                <td className="text-right">-</td><td className="text-right">-</td>
              </tr>
            </tbody>
          </Table>
          <div className="space-y-1 border-t border-cream-200 p-4 text-sm">
            <div className="font-mono text-xs">F(t+1) = [D(t) + D(t−1) + D(t−2) + D(t−3)] / 4</div>
            <div className="font-mono text-xs">F(5) = ({series.slice(0, 4).map((x) => fmtNum(x, x % 1 ? 1 : 0)).join(' + ')}) / 4 = {fmtNum(sma4.rows[4]?.forecast ?? 0)} kg</div>
            <div className="font-mono text-xs">MAPE = (1/{sma4.n}) × ({errs.map((e) => fmtNum(e)).join(' + ')}) = <b data-testid="mape">{fmtNum(sma4.mape ?? 0, 4)}%</b></div>
            <div className="flex flex-wrap items-center gap-2 pt-1">Kategori Lewis (1982): <Badge tone={lewis.tone}>{lewis.label}</Badge></div>
            <p className="pt-1 text-xs text-espresso-600">Error (%) per minggu dibulatkan 2 desimal sebelum dirata-rata, sama seperti perhitungan di proposal. Lewis: &lt;10% sangat akurat, 10–20% baik, 20–50% cukup, &gt;50% tidak akurat.</p>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card title="Perbandingan metode (MAPE)">
            <div className="space-y-2" data-testid="method-compare">
              {(Object.keys(cmp.res) as Method[]).map((m) => {
                const r = cmp.res[m];
                const best = cmp.best === m;
                return (
                  <div key={m} className={cx('flex items-center justify-between rounded-xl border p-3', best ? 'border-leaf bg-leaf-100' : 'border-cream-300')}>
                    <div>
                      <div className="font-extrabold">{m}{m === 'SES' ? ` (α = ${fmtNum(alpha, 2)})` : ''} {best && <Badge tone="good">Terbaik</Badge>}</div>
                      <div className="text-xs text-espresso-600">Ramalan minggu ini: {fmtNum(r.next ?? 0)} kg</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold tabular-nums">{fmtNum(r.mape ?? 0, 2)}%</div>
                      <div className="text-[11px] text-espresso-600">{lewisCategory(r.mape).label.split(' (')[0]}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4">
              <Field label={`Alpha SES: ${fmtNum(alpha, 2)}`}>
                <input type="range" min="0.05" max="0.95" step="0.05" value={alpha} className="w-full accent-caramel" aria-label="Alpha SES" onChange={(e) => { const v = Number(e.target.value); mutate((d) => { d.settings.sesAlpha = v; }); }} />
              </Field>
              <p className="mt-2 text-xs text-espresso-600">WMA-4 memakai bobot 1, 2, 3, 4 (minggu terbaru terberat). SES: F(t+1) = α·D(t) + (1−α)·F(t), F(1) = D(1). Semua metode dievaluasi pada minggu 5 s.d. {series.length}.</p>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Aktual vs ramalan (kg/minggu)" className="mt-4">
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={chart} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ece3d7" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
              <Tooltip formatter={(v: number) => (v == null ? '-' : `${fmtNum(v)} kg`)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="Aktual" stroke="#2b1d16" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
              <Line type="monotone" dataKey="SMA-4" stroke="#b8672e" strokeWidth={2} strokeDasharray="6 3" isAnimationActive={false} connectNulls />
              <Line type="monotone" dataKey="WMA-4" stroke="#4f7a45" strokeWidth={1.5} strokeDasharray="2 3" isAnimationActive={false} connectNulls />
              <Line type="monotone" dataKey="SES" stroke="#8a6f5f" strokeWidth={1.5} isAnimationActive={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-espresso-600">M{series.length + 1}* = minggu ini (belum ada aktual, hanya ramalan).</p>
      </Card>
    </div>
  );
}
