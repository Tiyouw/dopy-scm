import { Fragment, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { daysBetween, today } from '../domain/dates';
import { allSkus, bulkKey, fifoOrder, lotKey } from '../domain/inventory';
import { batchUsage, isExpired, lastChangedItem, opname, opnameWarning, stockOf } from '../domain/ops';
import { FORMS, type DB } from '../domain/types';
import { mutate, useDB, useRole } from '../data/store';
import { attempt, Badge, Btn, Card, cx, Empty, Field, fmtDate, fmtNum, inputCls, PageHeader, Table, Tabs, downloadCsv } from '../ui/kit';
import { label, MOVE_LABEL } from '../ui/names';

type Tab = 'batch' | 'kartu' | 'opname';

function ItemSelect({ db, value, onChange }: { db: DB; value: string; onChange: (v: string) => void }) {
  return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} aria-label="Item" name="item">
      <optgroup label="SKU kemasan">
        {allSkus(db.settings).map((s) => <option key={s.key} value={s.key}>{label(db, s.key)} · {stockOf(db, s.key, undefined, today())} pcs</option>)}
      </optgroup>
      <optgroup label="Curah (kg)">
        {FORMS.flatMap((f) => db.settings.coffeeTypes.map((t) => bulkKey(f, t.id))).map((k) => <option key={k} value={k}>{label(db, k)} · {fmtNum(stockOf(db, k, undefined, today()), 1)} kg</option>)}
      </optgroup>
    </select>
  );
}

export default function Stok() {
  const db = useDB();
  const role = useRole();
  const [tab, setTab] = useState<Tab>('batch');
  const [params, setParams] = useSearchParams();
  // Open on the item in the URL, else on whatever was sold/produced last, so a fresh sale is visible right away.
  const [key, setKeyState] = useState(() => params.get('item') ?? lastChangedItem(db) ?? 'S|arabika|roast|p200');
  const urlItem = params.get('item');
  useEffect(() => {
    if (urlItem && urlItem !== key) setKeyState(urlItem);
  }, [urlItem]); // eslint-disable-line react-hooks/exhaustive-deps
  const setKey = (k: string) => {
    setKeyState(k);
    setParams({ item: k }, { replace: true });
  };
  const items: { id: Tab; label: string }[] = [{ id: 'batch', label: 'Batch FIFO' }, { id: 'kartu', label: 'Kartu stok' }];
  if (role !== 'kasir') items.push({ id: 'opname', label: 'Stock opname' });
  return (
    <div>
      <PageHeader title="Stok & Batch" subtitle="Batch per SKU dengan urutan FIFO, kartu stok (riwayat mutasi), dan penyesuaian stock opname." />
      <Tabs value={tab} onChange={setTab} items={items} />
      <div className="mb-4 max-w-xl"><ItemSelect db={db} value={key} onChange={setKey} /></div>
      {tab === 'batch' && <Batches db={db} itemKey={key} canDiscard={role !== 'kasir'} />}
      {tab === 'kartu' && <StockCard db={db} itemKey={key} />}
      {tab === 'opname' && <Opname db={db} itemKey={key} />}
    </div>
  );
}

/** true from Tailwind's sm breakpoint (640 px) up */
function useWide() {
  const q = '(min-width: 640px)';
  const [wide, setWide] = useState(() => typeof matchMedia === 'undefined' || matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

function discard(lotId: string, batchNo: string) {
  if (!confirm(`Buang batch ${batchNo}? Sisa stoknya dicatat keluar sebagai "Kedaluwarsa dibuang" (stock opname ke 0).`)) return;
  attempt(() => mutate((d) => opname(d, { lotId, actual: 0, reason: 'Kedaluwarsa dibuang', date: today(), confirmed: true })), `Batch ${batchNo} dibuang`);
}

function Batches({ db, itemKey, canDiscard }: { db: DB; itemKey: string; canDiscard: boolean }) {
  const [showEmpty, setShowEmpty] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const ref = today();
  const lots = fifoOrder(db.lots.filter((l) => lotKey(l) === itemKey && (showEmpty || l.qtyLeft > 1e-9)));
  // FIFO order counts only batches that can still be sold or used; expired ones wait to be thrown away
  const active = lots.filter((l) => l.qtyLeft > 1e-9 && !isExpired(l, ref));
  const unit = itemKey.startsWith('B') ? 'kg' : 'pcs';
  const dd = unit === 'kg' ? 2 : 0;
  const wide = useWide();
  const expiredQty = lots.filter((l) => l.qtyLeft > 1e-9 && isExpired(l, ref)).reduce((a, l) => a + l.qtyLeft, 0);
  return (
    <Card title={<>{label(db, itemKey)} — stok {fmtNum(stockOf(db, itemKey, undefined, ref), dd)} {unit}{expiredQty > 0 && <span className="ml-2 text-sm font-semibold text-berry" data-testid="expired-total">+ {fmtNum(expiredQty, dd)} {unit} kedaluwarsa</span>}</>} actions={<label className="flex min-h-[24px] cursor-pointer items-center gap-2 text-xs font-semibold"><input type="checkbox" className="h-4 w-4" checked={showEmpty} onChange={(e) => setShowEmpty(e.target.checked)} /> Tampilkan batch habis</label>} pad={false}>
      <p className="border-b border-cream-200 px-4 py-2 text-xs text-espresso-600">Setiap penjualan dan produksi memotong batch tertua yang belum kedaluwarsa dulu. Batch yang sudah lewat tanggal kedaluwarsa dilewati dan tidak dihitung sebagai stok jual. <b>Terpakai</b> = total keluar dari batch itu; ketuk baris untuk melihat riwayatnya. Baris berwarna = dipotong hari ini.</p>
      {lots.length === 0 ? <div className="p-4"><Empty>Belum ada batch.</Empty></div> : (
        <Table>
          <thead><tr><th className="hidden sm:table-cell">FIFO</th><th>No. batch</th><th className="text-right">Sisa</th><th className="text-right">Terpakai</th><th className="text-right">Awal</th><th>Tgl produksi/terima</th><th>Mutasi terakhir</th><th>Kedaluwarsa</th></tr></thead>
          <tbody data-testid="batch-table">
            {lots.map((l) => {
              const days = daysBetween(ref, l.expiry);
              const order = active.indexOf(l);
              const u = batchUsage(db, l.id);
              const last = u.log[0];
              const d = l.unit === 'kg' ? 2 : 0;
              const isOpen = open === l.id;
              const fresh = last && last.qty < 0 && last.date === ref;
              const expired = l.qtyLeft > 1e-9 && isExpired(l, ref);
              // shown in its own column on wider screens, under the batch number on phones; test ids on the visible one only
              const fifoCell = (ids: boolean) => expired ? (
                <span className="flex flex-wrap items-center gap-1" data-testid={ids ? 'batch-expired' : undefined}><Badge tone="bad">kedaluwarsa, perlu dibuang</Badge>{canDiscard && <button type="button" className="min-h-[28px] rounded-lg bg-berry px-2 py-1 text-[11px] font-bold text-white" onClick={(e) => { e.stopPropagation(); discard(l.id, l.batchNo); }} data-testid={ids ? 'discard' : undefined}>Buang</button>}</span>
              ) : order === 0 ? <Badge tone="roast">Keluar dulu</Badge> : order > 0 ? <span className="text-xs">#{order + 1}</span> : '-';
              return (
                <Fragment key={l.id}>
                  <tr className={cx(l.qtyLeft <= 1e-9 && 'opacity-50', fresh && 'bg-caramel-100/50', 'cursor-pointer')} onClick={() => setOpen(isOpen ? null : l.id)} data-testid={`batch-row-${l.batchNo}`}>
                    <td className="hidden sm:table-cell">{fifoCell(wide)}</td>
                    <td className="font-mono text-xs"><span data-testid="batch-no">{l.batchNo}</span>{l.form === 'green' && l.kind === 'bulk' && <span className="ml-1">{l.sorted ? <Badge tone="good">sortasi</Badge> : <Badge tone="warn">belum sortasi</Badge>}</span>}<div className="mt-0.5 font-sans sm:hidden">{fifoCell(!wide)}</div></td>
                    <td className="text-right font-bold" data-testid="batch-left">{fmtNum(l.qtyLeft, d)}</td>
                    <td className="text-right text-berry" data-testid="batch-used">{u.used > 0 ? `−${fmtNum(u.used, d)}` : '0'}</td>
                    <td className="text-right">{fmtNum(l.qtyIn, d)}</td>
                    <td>{fmtDate(l.date)}</td>
                    <td className="text-xs">{last ? <>{MOVE_LABEL[last.type]} <b className={last.qty < 0 ? 'text-berry' : 'text-leaf'}>{last.qty > 0 ? '+' : '−'}{fmtNum(Math.abs(last.qty), d)}</b> · {fmtDate(last.date)}{fresh && <span className="ml-1"><Badge tone="warn">hari ini</Badge></span>}</> : '-'}</td>
                    <td>{fmtDate(l.expiry)} {l.qtyLeft > 0 && <Badge tone={days < 0 ? 'bad' : days <= db.settings.nearExpiryDays ? 'warn' : 'default'}>{days < 0 ? 'lewat' : `${days} hr`}</Badge>}</td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-cream/60">
                      <td colSpan={8}>
                        <div className="py-1 text-xs" data-testid="batch-log">
                          <div className="mb-1 font-bold">Riwayat batch {l.batchNo}: masuk {fmtNum(u.qtyIn, d)} · terpakai {fmtNum(u.used, d)} (terjual {fmtNum(u.sold, d)}) · sisa {fmtNum(u.left, d)} {l.unit}</div>
                          <ul className="space-y-0.5">
                            {u.log.slice(0, 30).map((m) => (
                              <li key={m.id} className="flex gap-2"><span className="w-24 shrink-0">{fmtDate(m.date)}</span><span className="w-32 shrink-0">{MOVE_LABEL[m.type]}</span><b className={cx('w-16 shrink-0 text-right', m.qty < 0 ? 'text-berry' : 'text-leaf')}>{m.qty > 0 ? '+' : '−'}{fmtNum(Math.abs(m.qty), d)}</b><span className="font-mono text-espresso-600">{saleNo(db, m.ref)}</span></li>
                            ))}
                          </ul>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

function StockCard({ db, itemKey }: { db: DB; itemKey: string }) {
  const rows = useMemo(() => {
    const ms = db.movements.filter((m) => m.itemKey === itemKey);
    let bal = 0;
    return ms.map((m) => ({ ...m, bal: (bal = Math.round((bal + m.qty) * 1000) / 1000) })).reverse();
  }, [db, itemKey]);
  const unit = itemKey.startsWith('B') ? 'kg' : 'pcs';
  const d = unit === 'kg' ? 2 : 0;
  return (
    <Card title={`Kartu stok: ${label(db, itemKey)}`} actions={<button className="min-h-[24px] px-1 text-xs font-bold text-caramel" onClick={() => downloadCsv(`kartu-stok-${itemKey.replace(/\|/g, '-')}.csv`, [['Tanggal', 'Jenis', 'No batch', 'Masuk', 'Keluar', 'Saldo', 'Ref', 'Catatan'], ...[...rows].reverse().map((r) => [r.date, MOVE_LABEL[r.type], r.batchNo, r.qty > 0 ? r.qty : '', r.qty < 0 ? -r.qty : '', r.bal, r.ref, r.note ?? ''])])}>Ekspor CSV</button>} pad={false}>
      {rows.length === 0 ? <div className="p-4"><Empty>Belum ada mutasi.</Empty></div> : (
        <Table className="max-h-[70vh] overflow-y-auto">
          <thead><tr><th>Tanggal</th><th>Mutasi</th><th>No. batch</th><th className="text-right">Masuk</th><th className="text-right">Keluar</th><th className="text-right">Saldo ({unit})</th></tr></thead>
          <tbody data-testid="stock-card">
            {rows.slice(0, 300).map((r) => (
              <tr key={r.id}>
                <td>{fmtDate(r.date)}</td>
                <td>{MOVE_LABEL[r.type]}{r.note ? <span className="block text-xs text-espresso-600">{r.note}</span> : null}</td>
                <td className="font-mono text-xs">{r.batchNo}</td>
                <td className="text-right text-leaf">{r.qty > 0 ? fmtNum(r.qty, d) : ''}</td>
                <td className="text-right text-berry">{r.qty < 0 ? fmtNum(-r.qty, d) : ''}</td>
                <td className="text-right font-bold">{fmtNum(r.bal, d)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

function saleNo(db: DB, ref: string) {
  return db.sales.find((x) => x.id === ref)?.no ?? ref;
}

const REASONS = ['Kemasan rusak/bocor', 'Selisih hitung fisik', 'Sampel/tester', 'Hilang', 'Kedaluwarsa dibuang'];

function Opname({ db, itemKey }: { db: DB; itemKey: string }) {
  const lots = fifoOrder(db.lots.filter((l) => lotKey(l) === itemKey && l.qtyLeft > 1e-9));
  const [lotId, setLotId] = useState('');
  const lot = lots.find((l) => l.id === lotId) ?? lots[0];
  const [actual, setActual] = useState('');
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');
  const adj = [...db.adjustments].reverse().slice(0, 20);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Penyesuaian stok">
        {!lot ? <Empty>Tidak ada batch aktif untuk item ini.</Empty> : (
          <form className="space-y-3" data-testid="form-opname" onSubmit={(e) => {
            e.preventDefault();
            const warn = actual === '' ? null : opnameWarning(lot, Number(actual));
            if (warn && !confirm(`${warn}

Yakin jumlah fisiknya benar? Pilih OK untuk tetap menyimpan.`)) return;
            const r = attempt(() => mutate((d) => opname(d, { lotId: lot.id, actual: Number(actual), reason: note ? `${reason}: ${note}` : reason, date: today(), confirmed: !!warn })), 'Stock opname tersimpan');
            if (r) { setActual(''); setNote(''); }
          }}>
            <Field label="Batch">
              <select className={inputCls} value={lot.id} onChange={(e) => setLotId(e.target.value)}>
                {lots.map((l) => <option key={l.id} value={l.id}>{l.batchNo} · sisa sistem {fmtNum(l.qtyLeft, l.unit === 'kg' ? 2 : 0)} {l.unit}</option>)}
              </select>
            </Field>
            <Field label={`Jumlah fisik (${lot.unit})`}>
              <input className={inputCls} type="number" step={lot.unit === 'kg' ? '0.01' : '1'} min="0" required value={actual} onChange={(e) => setActual(e.target.value)} name="actual" />
            </Field>
            <Field label="Alasan">
              <select className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} name="reason">{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
            </Field>
            <Field label="Catatan (opsional)"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            {actual !== '' && <div className="rounded-xl bg-cream p-3 text-sm">Selisih: <b>{fmtNum(Number(actual) - lot.qtyLeft, lot.unit === 'kg' ? 2 : 0)} {lot.unit}</b>{opnameWarning(lot, Number(actual)) && <span className="mt-1 block text-xs font-semibold text-berry" data-testid="opname-warning">{opnameWarning(lot, Number(actual))} Akan diminta konfirmasi.</span>}</div>}
            <Btn type="submit" className="w-full">Simpan penyesuaian</Btn>
          </form>
        )}
      </Card>
      <Card title="Riwayat stock opname" pad={false}>
        {adj.length === 0 ? <div className="p-4"><Empty>Belum ada penyesuaian.</Empty></div> : (
          <Table>
            <thead><tr><th>Tanggal</th><th>Batch</th><th className="text-right">Sistem → Fisik</th><th>Alasan</th></tr></thead>
            <tbody>{adj.map((a) => <tr key={a.id}><td>{fmtDate(a.date)}</td><td className="font-mono text-xs">{a.batchNo}</td><td className="text-right">{fmtNum(a.before, 2)} → <b>{fmtNum(a.after, 2)}</b></td><td>{a.reason}</td></tr>)}</tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
