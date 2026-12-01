import { BarChart3, Boxes, Coffee, Factory, FileText, Home, LogOut, Menu, Settings, ShoppingCart, Sparkles, Truck, X, PackagePlus, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { dismissSeedNotice, resetDemo, setRole, useRole, useSeedNotice, type Role } from '../data/store';
import { fmtDate } from '../domain/dates';
import { cx, toast } from './kit';

export interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  roles: Role[];
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: Home, roles: ['owner', 'produksi', 'kasir'] },
  { to: '/penjualan', label: 'Penjualan', icon: ShoppingCart, roles: ['owner', 'kasir'] },
  { to: '/penerimaan', label: 'Penerimaan', icon: PackagePlus, roles: ['owner', 'produksi'] },
  { to: '/produksi', label: 'Produksi', icon: Factory, roles: ['owner', 'produksi'] },
  { to: '/stok', label: 'Stok & Batch', icon: Boxes, roles: ['owner', 'produksi', 'kasir'] },
  { to: '/peramalan', label: 'Peramalan', icon: BarChart3, roles: ['owner'] },
  { to: '/rekomendasi', label: 'Rekomendasi', icon: Sparkles, roles: ['owner', 'produksi'] },
  { to: '/pemasok', label: 'Pemasok', icon: Truck, roles: ['owner', 'produksi'] },
  { to: '/laporan', label: 'Laporan', icon: FileText, roles: ['owner'] },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings, roles: ['owner'] },
];

export const ROLE_LABEL: Record<Role, string> = { owner: 'Owner', produksi: 'Staf Produksi/Gudang', kasir: 'Kasir' };

export function canAccess(role: Role | null, path: string) {
  if (!role) return false;
  const item = NAV.find((n) => (n.to === '/' ? path === '/' : path.startsWith(n.to)));
  return !item || item.roles.includes(role);
}

async function doReset() {
  if (!confirm('Reset data demo? Semua transaksi yang Anda buat akan dihapus dan data contoh dibuat ulang.')) return;
  await resetDemo();
  toast('Data demo sudah di-reset');
}

export function ResetButton({ className }: { className?: string }) {
  return (
    <button onClick={doReset} className={cx('inline-flex items-center gap-2 text-sm font-semibold', className)} data-testid="reset-demo">
      <RotateCcw size={16} /> Reset data demo
    </button>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const role = useRole()!;
  const items = NAV.filter((n) => n.roles.includes(role));
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const bottom = items.slice(0, 4);

  return (
    <div className="min-h-screen bg-cream md:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-espresso text-cream md:flex print:hidden">
        <Brand />
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-cream text-espresso' : 'text-cream/80 hover:bg-white/10 hover:text-cream')}>
              <n.icon size={18} /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-3 border-t border-white/10 p-4 text-sm">
          <div>
            <div className="text-xs text-cream/60">Masuk sebagai</div>
            <div className="font-bold">{ROLE_LABEL[role]}</div>
          </div>
          <ResetButton className="text-cream/80 hover:text-cream" />
          <button onClick={() => setRole(null)} className="flex items-center gap-2 font-semibold text-cream/80 hover:text-cream">
            <LogOut size={16} /> Ganti peran
          </button>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-espresso px-4 py-3 text-cream md:hidden print:hidden">
        <div className="flex items-center gap-2 font-extrabold">
          <Coffee size={20} className="text-caramel" /> Dopy SCM
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-white/10 px-2 py-1 font-semibold">{ROLE_LABEL[role]}</span>
        </div>
      </header>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-5 md:px-8 md:pb-10 md:pt-8 print:p-0">
        <div className="mx-auto max-w-6xl" key={loc.pathname}>
          <SeedNotice />
          {children}
        </div>
      </main>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-cream-300 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden" aria-label="Navigasi utama">
        {bottom.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold', isActive ? 'text-caramel' : 'text-espresso-600')}>
            <n.icon size={20} /> {n.label.split(' ')[0]}
          </NavLink>
        ))}
        <button onClick={() => setOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-espresso-600" aria-label="Menu lainnya">
          <Menu size={20} /> Menu
        </button>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-espresso/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-extrabold text-espresso">Menu</div>
              <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="rounded-full p-1 text-espresso-600">
                <X size={22} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {items.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => cx('flex flex-col items-center gap-1 rounded-2xl p-3 text-center text-xs font-bold', isActive ? 'bg-espresso text-cream' : 'bg-cream text-espresso')}>
                  <n.icon size={20} /> {n.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-cream-200 pt-3 text-espresso-700">
              <ResetButton />
              <button onClick={() => setRole(null)} className="flex items-center gap-2 text-sm font-semibold">
                <LogOut size={16} /> Ganti peran
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Tells the user the sample data was rebuilt because it was made in an earlier week. */
function SeedNotice() {
  const n = useSeedNotice();
  if (!n) return null;
  return (
    <div role="status" data-testid="seed-notice" className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-caramel/40 bg-caramel-100/60 p-3 text-sm text-espresso">
      <span>
        <b>Data contoh diperbarui ke minggu ini.</b> Data lama di perangkat ini dibuat {fmtDate(n.from)}, jadi minggu-minggu terakhirnya sudah kosong dan ramalan jadi kacau. Sistem membuat ulang data contoh otomatis supaya Tabel 2 dan rekomendasi tetap benar.
      </span>
      <button onClick={dismissSeedNotice} className="shrink-0 rounded-lg px-2 py-1 font-bold text-caramel-600 hover:bg-white/60" aria-label="Tutup pemberitahuan">Tutup</button>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-caramel text-espresso">
        <Coffee size={22} />
      </div>
      <div>
        <div className="font-extrabold leading-tight">Dopy SCM</div>
        <div className="text-xs text-cream/60">Coffee Roastery · Jember</div>
      </div>
    </div>
  );
}

