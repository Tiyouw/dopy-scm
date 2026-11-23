import { useState } from 'react';
import { today } from '../domain/dates';
import { receiveGreen, suggestBatchNo } from '../domain/ops';
import { mutate, useDB } from '../data/store';
import { attempt, Badge, Btn, Card, Field, fmtDate, fmtKg, fmtRp, inputCls, PageHeader, Table } from '../ui/kit';
import { supplierName, typeName } from '../ui/names';

export default function Penerimaan() {
  const db = useDB();
  const greenSups = db.suppliers.filter((s) => s.kind === 'green');
  const [supplierId, setSupplierId] = useState(greenSups[0]?.id ?? '');
  const sup = db.suppliers.find((s) => s.id === supplierId);
  const [typeId, setTypeId] = useState(sup?.typeId ?? db.settings.coffeeTypes[0].id);
  const [kg, setKg] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(today());
  const [batch, setBatch] = useState('');

  const lastPrice = [...db.receipts].reverse().find((r) => r.kind === 'green' && r.typeId === typeId)?.unitPrice;
  const suggested = suggestBatchNo(db, 'GB', typeId, date);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = attempt(
      () => mutate((d) => receiveGreen(d, { supplierId, typeId, kg: Number(kg), pricePerKg: Number(price || lastPrice || 0), date, batchNo: batch || undefined })),
      'Penerimaan green bean tersimpan',
    );
    if (r) {
      setKg('');
      setBatch('');
    }
  }

  const list = [...db.receipts].filter((r) => r.kind === 'green').reverse().slice(0, 30);

  return (
    <div>
      <PageHeader title="Penerimaan Green Bean" subtitle="Catat setiap kiriman green bean per nomor batch. Batch baru berstatus belum disortasi." />
      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Input penerimaan" className="lg:col-span-2">
          <form onSubmit={submit} className="space-y-3" data-testid="form-penerimaan">
            <Field label="Pemasok">
              <select className={inputCls} value={supplierId} onChange={(e) => { setSupplierId(e.target.value); const s = db.suppliers.find((x) => x.id === e.target.value); if (s?.typeId) setTypeId(s.typeId); }} name="supplier">
                {greenSups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Jenis kopi">
              <select className={inputCls} value={typeId} onChange={(e) => setTypeId(e.target.value)} name="type">
                {db.settings.coffeeTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Berat (kg)">
                <input className={inputCls} inputMode="decimal" type="number" step="0.1" min="0" required value={kg} onChange={(e) => setKg(e.target.value)} name="kg" placeholder="mis. 60" />
              </Field>
              <Field label="Harga/kg (Rp)" hint={lastPrice ? `Terakhir ${fmtRp(lastPrice)}` : undefined}>
                <input className={inputCls} inputMode="numeric" type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} name="price" placeholder={lastPrice ? String(lastPrice) : 'mis. 95000'} />
              </Field>
            </div>
            <Field label="Tanggal terima">
              <input className={inputCls} type="date" value={date} onChange={(e) => setDate(e.target.value)} max={today()} name="date" />
            </Field>
            <Field label="No. batch" hint="Kosongkan untuk nomor otomatis.">
              <input className={inputCls} value={batch} onChange={(e) => setBatch(e.target.value)} placeholder={suggested} name="batch" />
            </Field>
            {Number(kg) > 0 && (
              <div className="rounded-xl bg-cream p-3 text-sm">
                Total: <b>{fmtRp(Number(kg) * Number(price || lastPrice || 0))}</b> · setelah sortasi ±{fmtKg(Number(kg) * (1 - db.settings.sortasiDefect), 1)}
              </div>
            )}
            <Btn type="submit" className="w-full">Simpan penerimaan</Btn>
          </form>
        </Card>
        <Card title="Riwayat penerimaan" className="lg:col-span-3" pad={false}>
          <Table>
            <thead>
              <tr><th>Tanggal</th><th>No. batch</th><th>Pemasok</th><th>Jenis</th><th className="text-right">Kg</th><th className="text-right">Harga/kg</th><th>Sortasi</th></tr>
            </thead>
            <tbody>
              {list.map((r) => {
                const lot = db.lots.find((l) => l.id === r.lotId);
                return (
                  <tr key={r.id}>
                    <td>{fmtDate(r.date)}</td>
                    <td className="font-mono text-xs">{r.batchNo}</td>
                    <td>{supplierName(db, r.supplierId)}</td>
                    <td>{typeName(db, r.typeId!)}</td>
                    <td className="text-right">{fmtKg(r.qty, 1)}</td>
                    <td className="text-right">{fmtRp(r.unitPrice)}</td>
                    <td>{lot?.sorted ? <Badge tone="good">Sudah · cacat {fmtKg(r.defectKg ?? 0, 1)}</Badge> : <Badge tone="warn">Belum</Badge>}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
