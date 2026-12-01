import { useMemo, useState } from 'react';
import { recommendationFor } from '../domain/analytics';
import { today } from '../domain/dates';
import { allocateFifo, bulkKey, groundFromRoast, roastFromGreen } from '../domain/inventory';
import { activeLotsFifo, grind, pack, pouchStock, roast, sortasi, stockOf } from '../domain/ops';
import type { DB, Form, Production } from '../domain/types';
import { mutate, useDB } from '../data/store';
import { attempt, Badge, Btn, Card, Empty, Field, fmtDate, fmtKg, fmtNum, inputCls, PageHeader, Table, Tabs } from '../ui/kit';
import { formName, packName, typeName } from '../ui/names';

type Tab = 'sortasi' | 'sangrai' | 'giling' | 'kemas' | 'riwayat';

export default function Produksi() {
  const db = useDB();
  const [tab, setTab] = useState<Tab>('sortasi');
  const [last, setLast] = useState<Production | null>(null);
  return (
    <div>
      <PageHeader title="Produksi" subtitle="Sortasi → Sangrai → Giling → Kemas. Bahan dipakai otomatis FIFO (batch tertua dulu)." />
      <Tabs<Tab>
        value={tab}
        onChange={(t) => { setTab(t); setLast(null); }}
        items={[
          { id: 'sortasi', label: '1. Sortasi' },
          { id: 'sangrai', label: '2. Sangrai' },
          { id: 'giling', label: '3. Giling' },
          { id: 'kemas', label: '4. Kemas' },
          { id: 'riwayat', label: 'Riwayat' },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {tab === 'sortasi' && <Sortasi db={db} onDone={setLast} />}
          {tab === 'sangrai' && <Sangrai db={db} onDone={setLast} />}
          {tab === 'giling' && <Giling db={db} onDone={setLast} />}
          {tab === 'kemas' && <Kemas db={db} onDone={setLast} />}
          {tab === 'riwayat' && <Riwayat db={db} />}
        </div>
        {tab !== 'riwayat' && (
          <div className="lg:col-span-2">
            {last ? <ResultCard db={db} p={last} /> : <Card title="Parameter konversi"><Params db={db} /></Card>}
          </div>
        )}
      </div>
    </div>
  );
}

function Params({ db }: { db: DB }) {
  const s = db.settings;
  return (
    <ul className="space-y-2 text-sm">
      <li className="flex justify-between"><span>Biji cacat sortasi</span><b>{fmtNum(s.sortasiDefect * 100, 1)}%</b></li>
      <li className="flex justify-between"><span>Rendemen sangrai (yield)</span><b>{fmtNum(s.roastYield * 100, 1)}%</b></li>
      <li className="flex justify-between"><span>Susut giling</span><b>{fmtNum(s.grindLoss * 100, 1)}%</b></li>
      <li className="pt-2 text-xs text-espresso-600">Ubah di menu Pengaturan (Owner).</li>
    </ul>
  );
}

function ResultCard({ db, p }: { db: DB; p: Production }) {
  const unit = p.outputUnit === 'kg' ? 'kg' : 'pcs';
  return (
    <Card title="Hasil tercatat" className="border-leaf/40" >
      <div className="space-y-2 text-sm" data-testid="prod-result">
        <div className="flex justify-between"><span>Batch hasil</span><b className="font-mono">{p.outBatchNo}</b></div>
        <div className="flex justify-between"><span>Input</span><b>{fmtKg(p.inputKg)}</b></div>
        <div className="flex justify-between"><span>Output</span><b>{fmtNum(p.outputQty, unit === 'kg' ? 2 : 0)} {unit}</b></div>
        {p.step !== 'sortasi' && (
          <div>
            <div className="mb-1 mt-3 text-xs font-bold uppercase text-espresso-600">Batch bahan yang dipotong (FIFO)</div>
            <ul className="space-y-1">
              {p.cuts.map((c) => (
                <li key={c.lotId} className="flex justify-between rounded-lg bg-cream px-2 py-1"><span className="font-mono text-xs">{c.batchNo}</span><span>{fmtKg(c.qty)}</span></li>
              ))}
            </ul>
          </div>
        )}
        <div className="pt-1 text-xs text-espresso-600">{typeName(db, p.typeId)} · {fmtDate(p.date)}</div>
      </div>
    </Card>
  );
}

function FifoPreview({ db, keyName, qty, filter }: { db: DB; keyName: string; qty: number; filter?: (l: DB['lots'][number]) => boolean }) {
  const lots = activeLotsFifo(db, keyName, today()).filter((l) => !filter || filter(l));
  const { cuts, shortfall } = allocateFifo(lots, qty || 0);
  if (!qty) return null;
  return (
    <div className="rounded-xl bg-cream p-3 text-sm">
      <div className="mb-1 text-xs font-bold uppercase text-espresso-600">Pratinjau pemotongan FIFO</div>
      {cuts.map((c) => (
        <div key={c.lotId} className="flex justify-between"><span className="font-mono text-xs">{c.batchNo}</span><span>{fmtKg(c.qty)}</span></div>
      ))}
      {shortfall > 0 && <div className="mt-1 font-bold text-berry">Stok kurang {fmtKg(shortfall)}</div>}
    </div>
  );
}

function TypeSelect({ db, value, onChange }: { db: DB; value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Jenis kopi">
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} name="type">
        {db.settings.coffeeTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </Field>
  );
}

function Sortasi({ db, onDone }: { db: DB; onDone: (p: Production) => void }) {
  const lots = db.lots.filter((l) => l.form === 'green' && l.kind === 'bulk' && !l.sorted && l.qtyLeft > 0);
  const [lotId, setLotId] = useState('');
  const lot = lots.find((l) => l.id === lotId) ?? lots[0];
  const [defect, setDefect] = useState('');
  const [date, setDate] = useState(today());
  const suggested = lot ? Math.round(lot.qtyLeft * db.settings.sortasiDefect * 10) / 10 : 0;
  if (!lots.length) return <Card title="Sortasi biji cacat"><Empty>Semua batch green bean sudah disortasi. Catat penerimaan baru dulu.</Empty></Card>;
  return (
    <Card title="Sortasi biji cacat">
      <form className="space-y-3" data-testid="form-sortasi" onSubmit={(e) => {
        e.preventDefault();
        const p = attempt(() => mutate((d) => sortasi(d, { lotId: lot!.id, defectKg: Number(defect === '' ? suggested : defect), date })), 'Sortasi tersimpan');
        if (p) { onDone(p); setDefect(''); setLotId(''); }
      }}>
        <Field label="Batch green bean (belum disortasi)">
          <select className={inputCls} value={lot?.id} onChange={(e) => setLotId(e.target.value)} name="lot">
            {lots.map((l) => <option key={l.id} value={l.id}>{l.batchNo} · {typeName(db, l.typeId)} · {fmtKg(l.qtyLeft, 1)}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Berat biji cacat (kg)" hint={`Standar ${fmtNum(db.settings.sortasiDefect * 100, 1)}% = ${fmtKg(suggested, 1)}`}>
            <input className={inputCls} type="number" step="0.1" min="0" value={defect} placeholder={String(suggested)} onChange={(e) => setDefect(e.target.value)} name="defect" />
          </Field>
          <Field label="Tanggal">
            <input className={inputCls} type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        {lot && <div className="rounded-xl bg-cream p-3 text-sm">Green bean bersih: <b>{fmtKg(lot.qtyLeft - Number(defect === '' ? suggested : defect), 1)}</b> ({fmtNum((Number(defect === '' ? suggested : defect) / lot.qtyLeft) * 100, 2)}% cacat)</div>}
        <Btn type="submit" className="w-full">Simpan sortasi</Btn>
      </form>
    </Card>
  );
}

function Sangrai({ db, onDone }: { db: DB; onDone: (p: Production) => void }) {
  const [typeId, setTypeId] = useState(db.settings.coffeeTypes[0].id);
  const [kg, setKg] = useState('');
  const [date, setDate] = useState(today());
  const key = bulkKey('green', typeId);
  const avail = stockOf(db, key, (l) => !!l.sorted, today());
  const unsorted = stockOf(db, key, (l) => !l.sorted, today());
  const rec = useMemo(() => recommendationFor(db, typeId).result, [db, typeId]);
  const recGreen = Math.ceil((rec.roastKg / db.settings.roastYield) * 10) / 10;
  const g = Number(kg) || 0;
  return (
    <Card title="Sangrai (roasting)">
      <form className="space-y-3" data-testid="form-sangrai" onSubmit={(e) => {
        e.preventDefault();
        const p = attempt(() => mutate((d) => roast(d, { typeId, greenKg: g, date })), 'Sangrai tersimpan');
        if (p) { onDone(p); setKg(''); }
      }}>
        <TypeSelect db={db} value={typeId} onChange={setTypeId} />
        <Field label="Green bean disangrai (kg)" hint={`Tersedia (sudah sortasi): ${fmtKg(avail, 1)}${unsorted > 0 ? ` · belum sortasi ${fmtKg(unsorted, 1)}` : ''}`}>
          <input className={inputCls} type="number" step="0.1" min="0" value={kg} onChange={(e) => setKg(e.target.value)} name="greenKg" required />
        </Field>
        {rec.roastKg > 0 && (
          <button type="button" className="min-h-[24px] text-left text-xs font-bold text-caramel underline" onClick={() => setKg(String(recGreen))}>
            Isi dari rekomendasi: sangrai {fmtKg(rec.roastKg, 1)} roast bean = {fmtKg(recGreen, 1)} green bean bersih
          </button>
        )}
        <Field label="Tanggal sangrai">
          <input className={inputCls} type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {g > 0 && <div className="rounded-xl bg-caramel-100 p-3 text-sm">Hasil roast bean = {fmtKg(g, 1)} × {fmtNum(db.settings.roastYield * 100, 0)}% = <b>{fmtKg(roastFromGreen(g, db.settings.roastYield))}</b></div>}
        <FifoPreview db={db} keyName={key} qty={g} filter={(l) => !!l.sorted} />
        <Btn type="submit" className="w-full">Simpan sangrai</Btn>
      </form>
    </Card>
  );
}

function Giling({ db, onDone }: { db: DB; onDone: (p: Production) => void }) {
  const [typeId, setTypeId] = useState(db.settings.coffeeTypes[0].id);
  const [kg, setKg] = useState('');
  const [date, setDate] = useState(today());
  const key = bulkKey('roast', typeId);
  const g = Number(kg) || 0;
  return (
    <Card title="Giling (roast bean → bubuk)">
      <form className="space-y-3" data-testid="form-giling" onSubmit={(e) => {
        e.preventDefault();
        const p = attempt(() => mutate((d) => grind(d, { typeId, roastKg: g, date })), 'Penggilingan tersimpan');
        if (p) { onDone(p); setKg(''); }
      }}>
        <TypeSelect db={db} value={typeId} onChange={setTypeId} />
        <Field label="Roast bean digiling (kg)" hint={`Roast bean curah tersedia: ${fmtKg(stockOf(db, key, undefined, today()), 1)}`}>
          <input className={inputCls} type="number" step="0.1" min="0" value={kg} onChange={(e) => setKg(e.target.value)} name="roastKg" required />
        </Field>
        <Field label="Tanggal">
          <input className={inputCls} type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {g > 0 && <div className="rounded-xl bg-cream p-3 text-sm">Hasil bubuk = {fmtKg(g, 1)} × (1 − {fmtNum(db.settings.grindLoss * 100, 1)}%) = <b>{fmtKg(groundFromRoast(g, db.settings.grindLoss))}</b></div>}
        <FifoPreview db={db} keyName={key} qty={g} />
        <Btn type="submit" className="w-full">Simpan giling</Btn>
      </form>
    </Card>
  );
}

function Kemas({ db, onDone }: { db: DB; onDone: (p: Production) => void }) {
  const [typeId, setTypeId] = useState(db.settings.coffeeTypes[0].id);
  const [form, setForm] = useState<Form>('roast');
  const [packId, setPackId] = useState(db.settings.packs[0].id);
  const [qty, setQty] = useState('');
  const [date, setDate] = useState(today());
  const grams = db.settings.packs.find((p) => p.id === packId)?.grams ?? 0;
  const kg = ((Number(qty) || 0) * grams) / 1000;
  const key = bulkKey(form, typeId);
  const filter = form === 'green' ? (l: DB['lots'][number]) => !!l.sorted : undefined;
  return (
    <Card title="Kemas ke SKU">
      <form className="space-y-3" data-testid="form-kemas" onSubmit={(e) => {
        e.preventDefault();
        const p = attempt(() => mutate((d) => pack(d, { typeId, form, packId, qty: Number(qty), date })), 'Pengemasan tersimpan');
        if (p) { onDone(p); setQty(''); }
      }}>
        <Field label="Bentuk produk">
          <div className="grid grid-cols-3 gap-2">
            {(['green', 'roast', 'ground'] as Form[]).map((f) => (
              <button type="button" key={f} onClick={() => setForm(f)} className={`rounded-xl border px-2 py-2 text-sm font-bold ${form === f ? 'border-espresso bg-espresso text-cream' : 'border-cream-300 bg-white'}`}>{formName(db, f)}</button>
            ))}
          </div>
        </Field>
        {form === 'green' && <p className="text-xs text-espresso-600">Green bean dikemas langsung tanpa disangrai (harus sudah disortasi).</p>}
        <div className="grid grid-cols-2 gap-3">
          <TypeSelect db={db} value={typeId} onChange={setTypeId} />
          <Field label="Kemasan" hint={<span data-testid="pouch-left">Stok pouch {packName(db, packId)}: {pouchStock(db, packId)} pcs</span>}>
            <select className={inputCls} value={packId} onChange={(e) => setPackId(e.target.value)} name="pack">
              {db.settings.packs.map((p) => <option key={p.id} value={p.id}>{packName(db, p.id)}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Jumlah kemasan (pcs)" hint={`${formName(db, form)} curah: ${fmtKg(stockOf(db, key, filter, today()), 1)}`}>
            <input className={inputCls} type="number" min="1" step="1" value={qty} onChange={(e) => setQty(e.target.value)} name="qty" required />
          </Field>
          <Field label="Tanggal produksi">
            <input className={inputCls} type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        {kg > 0 && <div className="rounded-xl bg-cream p-3 text-sm">Butuh {formName(db, form).toLowerCase()} curah <b>{fmtKg(kg)}</b>. Nomor batch dan tanggal kedaluwarsa dibuat otomatis.</div>}
        <FifoPreview db={db} keyName={key} qty={kg} filter={filter} />
        <Btn type="submit" className="w-full">Simpan kemas</Btn>
      </form>
    </Card>
  );
}

const STEP: Record<string, string> = { sortasi: 'Sortasi', roast: 'Sangrai', grind: 'Giling', pack: 'Kemas' };

function Riwayat({ db }: { db: DB }) {
  const list = [...db.productions].reverse().slice(0, 60);
  return (
    <Card title="Riwayat produksi (60 terakhir)" pad={false}>
      <Table>
        <thead><tr><th>Tanggal</th><th>Tahap</th><th>Produk</th><th className="text-right">Input</th><th className="text-right">Output</th><th>Batch hasil</th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td>{fmtDate(p.date)}</td>
              <td><Badge tone={p.step === 'roast' ? 'roast' : p.step === 'sortasi' ? 'green' : 'default'}>{STEP[p.step]}</Badge></td>
              <td>{formName(db, p.form)} {typeName(db, p.typeId)} {p.packId ? packName(db, p.packId) : ''}</td>
              <td className="text-right">{fmtKg(p.inputKg, 1)}</td>
              <td className="text-right">{p.outputUnit === 'kg' ? fmtKg(p.outputQty, 2) : `${p.outputQty} pcs`}{p.defectKg ? ` (cacat ${fmtKg(p.defectKg, 1)})` : ''}</td>
              <td className="font-mono text-xs">{p.outBatchNo}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Card>
  );
}
