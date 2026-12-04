import { useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import type { DB, Supplier } from '../domain/types';
import { mutate, useDB, useRole } from '../data/store';
import { attempt, Badge, Btn, Card, Field, fmtDate, fmtKg, fmtNum, fmtRp, inputCls, PageHeader, SettingInput } from '../ui/kit';
import { typeName } from '../ui/names';

export function supplierPerf(db: DB, s: Supplier) {
  const rs = db.receipts.filter((r) => r.supplierId === s.id).sort((a, b) => (a.date < b.date ? -1 : 1));
  const sorted = rs.filter((r) => r.defectKg != null);
  const defectPct = sorted.length ? (sorted.reduce((a, r) => a + (r.defectKg ?? 0), 0) / sorted.reduce((a, r) => a + r.qty, 0)) * 100 : null;
  const onTime = rs.length ? (rs.filter((r) => r.date <= r.expectedDate).length / rs.length) * 100 : null;
  const prices = rs.map((r) => ({ date: r.date, price: r.unitPrice }));
  const trend = prices.length >= 2 ? ((prices[prices.length - 1].price - prices[0].price) / prices[0].price) * 100 : null;
  const qty = rs.reduce((a, r) => a + r.qty, 0);
  const spend = rs.reduce((a, r) => a + r.qty * r.unitPrice, 0);
  return { rs, defectPct, onTime, prices, trend, qty, spend };
}

export default function Pemasok() {
  const db = useDB();
  const role = useRole();
  return (
    <div>
      <PageHeader title="Pemasok" subtitle="Daftar pemasok dan kinerja sederhana: persentase biji cacat, tren harga, dan ketepatan waktu kirim." />
      <div className="grid gap-4 md:grid-cols-2">
        {db.suppliers.map((s) => {
          const p = supplierPerf(db, s);
          return (
            <Card key={s.id} title={s.name} actions={<Badge tone={s.kind === 'green' ? 'green' : 'default'}>{s.kind === 'green' ? `Green bean ${s.typeId ? typeName(db, s.typeId) : ''}` : 'Kemasan'}</Badge>}>
              <div className="text-xs text-espresso-600">{s.city} · {s.phone} · lead time {s.leadTimeDays} hari</div>
              {role === 'owner' && s.kind === 'green' && (
                <div className="mt-2 max-w-[220px]">
                  <SettingInput label="Lead time kirim" suffix="hari" setting="supplierLeadDays" value={s.leadTimeDays} name={`lead-${s.id}`} onSave={(v) => mutate((d) => { d.suppliers.find((x) => x.id === s.id)!.leadTimeDays = v; })} hint="Dipakai Rekomendasi untuk batas tanggal beli." />
                </div>
              )}
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-cream p-2">
                  <div className="text-[11px] font-semibold text-espresso-600">Biji cacat</div>
                  <div className="font-extrabold">{p.defectPct == null ? '-' : `${fmtNum(p.defectPct, 1)}%`}</div>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <div className="text-[11px] font-semibold text-espresso-600">Tepat waktu</div>
                  <div className="font-extrabold">{p.onTime == null ? '-' : `${fmtNum(p.onTime, 0)}%`}</div>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <div className="text-[11px] font-semibold text-espresso-600">Tren harga</div>
                  <div className={`font-extrabold ${p.trend != null && p.trend > 0 ? 'text-berry' : 'text-leaf'}`}>{p.trend == null ? '-' : `${p.trend > 0 ? '+' : ''}${fmtNum(p.trend, 1)}%`}</div>
                </div>
              </div>
              {p.prices.length > 1 && (
                <div className="mt-3 h-20">
                  <ResponsiveContainer>
                    <LineChart data={p.prices}>
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip formatter={(v: number) => fmtRp(v)} labelFormatter={(_, pl) => (pl?.[0] ? fmtDate(pl[0].payload.date) : '')} />
                      <Line dataKey="price" stroke="#b8672e" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="mt-2 flex justify-between text-xs text-espresso-600">
                <span>{p.rs.length} penerimaan · {s.kind === 'green' ? fmtKg(p.qty, 0) : `${fmtNum(p.qty, 0)} pcs`}</span>
                <span>Total {fmtRp(p.spend)}</span>
              </div>
            </Card>
          );
        })}
      </div>
      {role === 'owner' && <AddSupplier />}
    </div>
  );
}

function AddSupplier() {
  const db = useDB();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'green' | 'packaging'>('green');
  const [typeId, setTypeId] = useState(db.settings.coffeeTypes[0].id);
  const [city, setCity] = useState('Jember');
  const [lead, setLead] = useState('5');
  return (
    <Card title="Tambah pemasok" className="mt-4">
      <form className="grid gap-3 md:grid-cols-5" onSubmit={(e) => {
        e.preventDefault();
        attempt(() => mutate((d) => {
          if (!name.trim()) throw new Error('Nama pemasok wajib diisi');
          d.suppliers.push({ id: `sup-${Date.now()}`, name: name.trim(), kind, typeId: kind === 'green' ? typeId : undefined, city, phone: '-', leadTimeDays: Number(lead) || 5 });
        }), 'Pemasok ditambahkan') && setName('');
      }}>
        <Field label="Nama"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Jenis pasokan">
          <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as 'green' | 'packaging')}><option value="green">Green bean</option><option value="packaging">Kemasan</option></select>
        </Field>
        {kind === 'green' ? (
          <Field label="Jenis kopi"><select className={inputCls} value={typeId} onChange={(e) => setTypeId(e.target.value)}>{db.settings.coffeeTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        ) : <div />}
        <Field label="Kota"><input className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} /></Field>
        <Field label="Lead time (hari)"><input className={inputCls} type="number" value={lead} onChange={(e) => setLead(e.target.value)} /></Field>
        <Btn type="submit" className="md:col-span-5 md:w-fit">Tambah</Btn>
      </form>
    </Card>
  );
}
