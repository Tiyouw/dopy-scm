import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FORMS, type DB } from '../domain/types';
import { mutate, useDB } from '../data/store';
import { attempt, Btn, Card, Field, inputCls, PageHeader, toast } from '../ui/kit';
import { ResetButton } from '../ui/Layout';
import { formName } from '../ui/names';
import { packLabel } from '../domain/inventory';

function Num({ label, value, onChange, step = '1', suffix, hint }: { label: string; value: number; onChange: (v: number) => void; step?: string; suffix?: string; hint?: string }) {
  return (
    <Field label={suffix ? `${label} (${suffix})` : label} hint={hint}>
      <input className={inputCls} type="number" step={step} min="0" defaultValue={value} onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= 0 && v !== value) { onChange(v); toast('Pengaturan disimpan'); } }} />
    </Field>
  );
}

const set = (fn: (d: DB) => void) => attempt(() => mutate(fn));
const pct = (x: number) => Math.round(x * 10000) / 100;

export default function Pengaturan() {
  const db = useDB();
  const s = db.settings;
  const [newType, setNewType] = useState('');
  const [newPack, setNewPack] = useState('');
  const [newCust, setNewCust] = useState('');
  const [newSeg, setNewSeg] = useState<'b2b' | 'retail'>('b2b');
  const used = (pred: (l: DB['lots'][number]) => boolean) => db.lots.some(pred);

  return (
    <div>
      <PageHeader title="Pengaturan" subtitle="Semua parameter domain dapat diubah. Perubahan langsung dipakai oleh produksi, peramalan, dan rekomendasi." actions={<ResetButton className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-espresso" />} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Parameter produksi">
          <div className="grid grid-cols-2 gap-3" key={JSON.stringify(s).length}>
            <Num label="Biji cacat sortasi" suffix="%" step="0.1" value={pct(s.sortasiDefect)} onChange={(v) => set((d) => { d.settings.sortasiDefect = v / 100; })} />
            <Num label="Rendemen sangrai" suffix="%" step="0.1" value={pct(s.roastYield)} onChange={(v) => set((d) => { if (v <= 0 || v > 100) throw new Error('Yield harus 0–100%'); d.settings.roastYield = v / 100; })} />
            <Num label="Susut giling" suffix="%" step="0.1" value={pct(s.grindLoss)} onChange={(v) => set((d) => { d.settings.grindLoss = v / 100; })} />
            <Num label="Peringatan kedaluwarsa" suffix="hari" value={s.nearExpiryDays} onChange={(v) => set((d) => { d.settings.nearExpiryDays = v; })} />
            <Num label="Umur simpan green bean" suffix="bulan" value={s.shelfLife.greenMonths} onChange={(v) => set((d) => { d.settings.shelfLife.greenMonths = v; })} />
            <Num label="Umur simpan roast bean" suffix="minggu" value={s.shelfLife.roastWeeks} onChange={(v) => set((d) => { d.settings.shelfLife.roastWeeks = v; })} />
            <Num label="Umur simpan bubuk" suffix="minggu" value={s.shelfLife.groundWeeks} onChange={(v) => set((d) => { d.settings.shelfLife.groundWeeks = v; })} />
          </div>
        </Card>
        <Card title="Parameter peramalan & persediaan">
          <div className="grid grid-cols-2 gap-3" key={`${s.z}-${s.leadTimeWeeks}-${s.sesAlpha}`}>
            <Num label="z (tingkat layanan)" step="0.01" value={s.z} onChange={(v) => set((d) => { d.settings.z = v; })} hint="1,65 ≈ 95%" />
            <Num label="Lead time" suffix="minggu" step="0.5" value={s.leadTimeWeeks} onChange={(v) => set((d) => { if (v <= 0) throw new Error('Lead time harus > 0'); d.settings.leadTimeWeeks = v; })} />
            <Num label="Alpha SES" step="0.05" value={s.sesAlpha} onChange={(v) => set((d) => { if (v <= 0 || v >= 1) throw new Error('Alpha harus antara 0 dan 1'); d.settings.sesAlpha = v; })} />
          </div>
        </Card>

        <Card title="Jenis kopi">
          <ul className="space-y-2">
            {s.coffeeTypes.map((t, i) => (
              <li key={t.id} className="flex items-center gap-2">
                <input className={inputCls} defaultValue={t.name} aria-label="Nama jenis" onBlur={(e) => e.target.value.trim() && set((d) => { d.settings.coffeeTypes[i].name = e.target.value.trim(); })} />
                <input className={`${inputCls} w-24`} defaultValue={t.code} aria-label="Kode" maxLength={4} onBlur={(e) => e.target.value.trim() && set((d) => { d.settings.coffeeTypes[i].code = e.target.value.trim().toUpperCase(); })} />
                <button className="p-2 text-berry disabled:opacity-30" aria-label="Hapus jenis" disabled={used((l) => l.typeId === t.id)} title="Hanya bisa dihapus bila belum punya batch" onClick={() => set((d) => { d.settings.coffeeTypes.splice(i, 1); })}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const name = newType.trim(); if (!name) return; set((d) => { const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); if (d.settings.coffeeTypes.some((t) => t.id === id)) throw new Error('Jenis sudah ada'); d.settings.coffeeTypes.push({ id, name, code: name.slice(0, 3).toUpperCase() }); d.settings.pricePerKg[id] = { green: 100000, roast: 200000, ground: 210000 }; }); setNewType(''); }}>
            <input className={inputCls} placeholder="Jenis baru, mis. Excelsa" value={newType} onChange={(e) => setNewType(e.target.value)} />
            <Btn type="submit" variant="soft">Tambah</Btn>
          </form>
          <p className="mt-2 text-xs text-espresso-600">SKU = jenis × bentuk × kemasan ({s.coffeeTypes.length} × {FORMS.length} × {s.packs.length} = {s.coffeeTypes.length * FORMS.length * s.packs.length} SKU).</p>
        </Card>

        <Card title="Bentuk produk & kemasan">
          <div className="grid grid-cols-3 gap-2">
            {FORMS.map((f) => (
              <Field key={f} label={f === 'green' ? 'Bentuk 1' : f === 'roast' ? 'Bentuk 2' : 'Bentuk 3'}>
                <input className={inputCls} defaultValue={formName(db, f)} onBlur={(e) => e.target.value.trim() && set((d) => { d.settings.formLabels[f] = e.target.value.trim(); })} />
              </Field>
            ))}
          </div>
          <div className="mt-4 text-xs font-bold text-espresso-700">Ukuran kemasan</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {s.packs.map((p, i) => (
              <span key={p.id} className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1.5 text-sm font-bold">
                {packLabel(p.grams)}
                <button aria-label="Hapus kemasan" className="text-berry disabled:opacity-30" disabled={used((l) => l.packId === p.id)} onClick={() => set((d) => { d.settings.packs.splice(i, 1); })}><Trash2 size={13} /></button>
              </span>
            ))}
          </div>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const g = Math.round(Number(newPack)); if (!(g > 0)) return; set((d) => { if (d.settings.packs.some((p) => p.grams === g)) throw new Error('Ukuran sudah ada'); d.settings.packs.push({ id: `p${g}`, grams: g }); }); setNewPack(''); }}>
            <input className={inputCls} type="number" placeholder="Gram, mis. 250" value={newPack} onChange={(e) => setNewPack(e.target.value)} />
            <Btn type="submit" variant="soft">Tambah</Btn>
          </form>
        </Card>

        <Card title="Harga jual per kg (Rp)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-xs text-espresso-600"><th className="py-1 text-left">Jenis</th>{FORMS.map((f) => <th key={f} className="py-1 text-left">{formName(db, f)}</th>)}</tr></thead>
              <tbody>
                {s.coffeeTypes.map((t) => (
                  <tr key={t.id}>
                    <td className="py-1 pr-2 font-semibold">{t.name}</td>
                    {FORMS.map((f) => (
                      <td key={f} className="py-1 pr-2"><input className={`${inputCls} min-w-[100px]`} type="number" defaultValue={s.pricePerKg[t.id]?.[f] ?? 0} onBlur={(e) => { const v = Number(e.target.value); if (v >= 0) set((d) => { d.settings.pricePerKg[t.id] = { ...(d.settings.pricePerKg[t.id] ?? { green: 0, roast: 0, ground: 0 }), [f]: v }; }); }} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-espresso-600">Harga kemasan = harga/kg × berat, +10% untuk 200 g, +4% untuk 500 g. Kafe B2B diskon 5% untuk kemasan ≥ 500 g.</p>
        </Card>

        <Card title="Pelanggan">
          <ul className="divide-y divide-cream-200 text-sm">
            {db.customers.map((c, i) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <span><b>{c.name}</b> <span className="text-xs text-espresso-600">· {c.segment === 'b2b' ? 'Kafe langganan (B2B)' : 'Konsumen akhir'}</span></span>
                <button aria-label="Hapus pelanggan" className="p-1 text-berry disabled:opacity-30" disabled={c.id === 'c-umum' || db.sales.some((s) => s.customerId === c.id)} onClick={() => set((d) => { d.customers.splice(i, 1); })}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
          <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!newCust.trim()) return; set((d) => { d.customers.push({ id: `c-${Date.now()}`, name: newCust.trim(), segment: newSeg }); }); setNewCust(''); }}>
            <input className={`${inputCls} flex-1`} placeholder="Nama pelanggan" value={newCust} onChange={(e) => setNewCust(e.target.value)} />
            <select className={`${inputCls} w-auto`} value={newSeg} onChange={(e) => setNewSeg(e.target.value as 'b2b' | 'retail')}><option value="b2b">Kafe (B2B)</option><option value="retail">Konsumen akhir</option></select>
            <Btn type="submit" variant="soft">Tambah</Btn>
          </form>
        </Card>
      </div>
    </div>
  );
}
