import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { today, toISO } from '../domain/dates';
import { allSkus, skuPrice } from '../domain/inventory';
import { sell, stockOf } from '../domain/ops';
import type { DB, Form, Sale } from '../domain/types';
import { mutate, useDB } from '../data/store';
import { attempt, Badge, Btn, Card, cx, Empty, fmtDate, fmtRp, PageHeader, Tabs } from '../ui/kit';
import { customerName, FORM_COLORS, formName, label, packName, typeName } from '../ui/names';

function nowLocal() {
  const d = new Date();
  return `${toISO(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function Penjualan() {
  const db = useDB();
  const [tab, setTab] = useState<'pos' | 'riwayat'>('pos');
  return (
    <div>
      <PageHeader title="Penjualan" subtitle="Pilih pelanggan dan produk. Stok dipotong otomatis FIFO dari batch tertua." />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'pos', label: 'Kasir (POS)' }, { id: 'riwayat', label: 'Riwayat transaksi' }]} />
      {tab === 'pos' ? <Pos db={db} /> : <History db={db} />}
    </div>
  );
}

function Pos({ db }: { db: DB }) {
  const [segment, setSegment] = useState<'b2b' | 'retail'>('retail');
  const customers = db.customers.filter((c) => c.segment === segment);
  const [customerId, setCustomerId] = useState('c-umum');
  const cust = customers.find((c) => c.id === customerId) ?? customers[0];
  const [form, setForm] = useState<Form | 'all'>('roast');
  const [typeId, setTypeId] = useState<string>('all');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [done, setDone] = useState<Sale | null>(null);

  const skus = useMemo(() => allSkus(db.settings).filter((s) => (form === 'all' || s.form === form) && (typeId === 'all' || s.typeId === typeId)), [db, form, typeId]);
  const price = (key: string) => {
    const s = allSkus(db.settings).find((x) => x.key === key)!;
    return Math.round(skuPrice(db.settings, s.typeId, s.form, s.grams) * (segment === 'b2b' && s.grams >= 500 ? 0.95 : 1));
  };
  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const total = lines.reduce((a, [k, q]) => a + price(k) * q, 0);
  const add = (k: string, d: number) => setCart((c) => {
    const q = Math.max(0, Math.min(stockOf(db, k, undefined, today()), (c[k] ?? 0) + d));
    return { ...c, [k]: q };
  });

  function pay() {
    if (!cust) return;
    const sale = attempt(() => mutate((d) => sell(d, { customerId: cust.id, at: nowLocal(), lines: lines.map(([skuKey, qty]) => ({ skuKey, qty })) })), 'Transaksi tersimpan, stok terpotong FIFO');
    if (sale) {
      setDone(sale);
      setCart({});
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="space-y-3 lg:col-span-3">
        <Card>
          <div className="grid grid-cols-2 gap-2">
            {(['retail', 'b2b'] as const).map((s) => (
              <button key={s} data-testid={`seg-${s}`} onClick={() => { setSegment(s); setCustomerId(s === 'retail' ? 'c-umum' : db.customers.find((c) => c.segment === 'b2b')?.id ?? ''); }} className={cx('rounded-xl border px-3 py-2.5 text-sm font-bold', segment === s ? 'border-espresso bg-espresso text-cream' : 'border-cream-300 bg-white')}>
                {s === 'retail' ? 'Konsumen akhir' : 'Kafe langganan (B2B)'}
              </button>
            ))}
          </div>
          <select className="mt-3 w-full rounded-xl border border-cream-300 bg-cream/40 px-3 py-2.5" value={cust?.id} onChange={(e) => setCustomerId(e.target.value)} aria-label="Pelanggan" name="customer">
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {segment === 'b2b' && <p className="mt-2 text-xs text-espresso-600">Harga B2B: diskon 5% untuk kemasan ≥ 500 g.</p>}
        </Card>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {(['all', 'green', 'roast', 'ground'] as const).map((f) => (
            <button key={f} onClick={() => setForm(f)} className={cx('whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold', form === f ? 'bg-caramel text-white' : 'bg-white')}>{f === 'all' ? 'Semua' : formName(db, f)}</button>
          ))}
          <span className="mx-1 w-px bg-cream-300" />
          {[{ id: 'all', name: 'Semua jenis' }, ...db.settings.coffeeTypes].map((t) => (
            <button key={t.id} onClick={() => setTypeId(t.id)} className={cx('whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold', typeId === t.id ? 'bg-espresso text-cream' : 'bg-white')}>{t.name}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {skus.map((s) => {
            const st = stockOf(db, s.key, undefined, today());
            const inCart = cart[s.key] ?? 0;
            return (
              <button key={s.key} data-testid={`sku-${s.key}`} disabled={st - inCart <= 0} onClick={() => add(s.key, 1)} className={cx('relative rounded-2xl border bg-white p-3 text-left transition hover:border-caramel disabled:opacity-40', inCart ? 'border-caramel ring-2 ring-caramel/20' : 'border-cream-300')}>
                <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full" style={{ background: FORM_COLORS[s.form] }} />
                <div className="text-xs font-semibold text-espresso-600">{formName(db, s.form)}</div>
                <div className="font-extrabold leading-tight">{typeName(db, s.typeId)} {packName(db, s.packId)}</div>
                <div className="mt-1 text-sm font-bold text-caramel-600">{fmtRp(price(s.key))}</div>
                <div className="text-xs text-espresso-600">Stok {st} pcs{inCart ? ` · di keranjang ${inCart}` : ''}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="lg:sticky lg:top-6 space-y-3">
          <Card title={<span className="flex items-center gap-2"><ShoppingBag size={16} /> Keranjang · {cust?.name}</span>}>
            {lines.length === 0 ? (
              <Empty>Ketuk produk untuk menambah ke keranjang.</Empty>
            ) : (
              <ul className="divide-y divide-cream-200">
                {lines.map(([k, q]) => (
                  <li key={k} className="flex items-center gap-2 py-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{label(db, k)}</div>
                      <div className="text-xs text-espresso-600">{fmtRp(price(k))} × {q}</div>
                    </div>
                    <button aria-label="Kurangi" className="rounded-lg bg-cream p-1.5" onClick={() => add(k, -1)}><Minus size={14} /></button>
                    <input aria-label="Jumlah" className="w-12 rounded-lg border border-cream-300 py-1 text-center" type="number" value={q} onChange={(e) => setCart((c) => ({ ...c, [k]: Math.max(0, Math.min(stockOf(db, k, undefined, today()), Math.floor(Number(e.target.value) || 0))) }))} />
                    <button aria-label="Tambah" className="rounded-lg bg-cream p-1.5" onClick={() => add(k, 1)}><Plus size={14} /></button>
                    <button aria-label="Hapus" className="p-1.5 text-berry" onClick={() => setCart((c) => ({ ...c, [k]: 0 }))}><Trash2 size={14} /></button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-cream-200 pt-3">
              <span className="text-sm font-semibold">Total</span>
              <span className="text-xl font-extrabold tabular-nums">{fmtRp(total)}</span>
            </div>
            <Btn className="mt-3 w-full" disabled={!lines.length} onClick={pay} data-testid="pay">Simpan transaksi</Btn>
          </Card>
          {done && <SaleDetail db={db} sale={done} title="Transaksi berhasil" />}
        </div>
      </div>
    </div>
  );
}

function SaleDetail({ db, sale, title }: { db: DB; sale: Sale; title?: string }) {
  return (
    <Card title={title ?? sale.no} className="border-leaf/40">
      <div className="text-sm" data-testid="sale-detail">
        <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs text-espresso-600">
          <span className="font-mono">{sale.no}</span>
          <span>{fmtDate(sale.at)} {sale.at.slice(11, 16)} · {customerName(db, sale.customerId)}</span>
        </div>
        {sale.lines.map((l) => (
          <div key={l.skuKey} className="border-t border-cream-200 py-2">
            <div className="flex justify-between font-semibold"><span>{label(db, l.skuKey)} × {l.qty}</span><span>{fmtRp(l.qty * l.price)}</span></div>
            <div className="mt-1 flex flex-wrap gap-1">
              {l.cuts.map((c) => (
                <span key={c.lotId} className="rounded-md bg-cream px-1.5 py-0.5 font-mono text-[11px]">{c.batchNo} −{c.qty}</span>
              ))}
            </div>
            <Link to={`/stok?item=${encodeURIComponent(l.skuKey)}`} className="mt-1 inline-block text-xs font-bold text-caramel-600 underline" data-testid="see-batch">Lihat sisa batch di Stok &amp; Batch →</Link>
          </div>
        ))}
        <div className="flex justify-between border-t border-cream-200 pt-2 font-extrabold"><span>Total</span><span>{fmtRp(sale.total)}</span></div>
      </div>
    </Card>
  );
}

function History({ db }: { db: DB }) {
  const [open, setOpen] = useState<string | null>(null);
  const list = [...db.sales].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 50);
  return (
    <div className="space-y-2">
      <p className="text-sm text-espresso-600">50 transaksi terakhir. Ketuk untuk melihat batch yang dipotong.</p>
      {list.map((s) => (
        <div key={s.id}>
          <button onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-left text-sm">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{customerName(db, s.customerId)}</span>
              <span className="text-xs text-espresso-600">{fmtDate(s.at)} {s.at.slice(11, 16)} · <span className="font-mono">{s.no}</span></span>
            </span>
            <span className="text-right">
              <span className="block font-extrabold tabular-nums">{fmtRp(s.total)}</span>
              <Badge tone={s.segment === 'b2b' ? 'roast' : 'default'}>{s.segment === 'b2b' ? 'B2B' : 'Konsumen'}</Badge>
            </span>
          </button>
          {open === s.id && <div className="mt-2"><SaleDetail db={db} sale={s} /></div>}
        </div>
      ))}
    </div>
  );
}
