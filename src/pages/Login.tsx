import { Coffee, Crown, Factory, ShoppingCart } from 'lucide-react';
import { setRole, type Role } from '../data/store';

const ROLES: { id: Role; title: string; desc: string; icon: typeof Crown }[] = [
  { id: 'owner', title: 'Owner', desc: 'Akses penuh: dashboard, produksi, penjualan, peramalan, rekomendasi, laporan, pengaturan.', icon: Crown },
  { id: 'produksi', title: 'Staf Produksi/Gudang', desc: 'Penerimaan green bean, sortasi, sangrai, giling, kemas, stok & opname.', icon: Factory },
  { id: 'kasir', title: 'Kasir', desc: 'Penjualan POS dengan potong stok FIFO otomatis dan cek stok.', icon: ShoppingCart },
];

export default function Login() {
  return (
    <div className="min-h-screen bg-espresso text-cream">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-5 py-10 md:flex-row md:items-center md:gap-14">
        <div className="mb-8 md:mb-0 md:w-5/12">
          <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-caramel text-espresso">
            <Coffee size={30} />
          </div>
          <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">Sistem Informasi Persediaan & Peramalan Permintaan</h1>
          <p className="mt-3 text-cream/70">Dopy Coffee Roastery · Kebonsari, Sumbersari, Jember</p>
          <p className="mt-6 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-cream/60">
            Aplikasi demo. Data contoh disimpan di peramban Anda sendiri, jadi setiap penguji punya data masing-masing. Tidak perlu kata sandi.
          </p>
        </div>
        <div className="md:w-7/12">
          <div className="mb-3 text-sm font-bold uppercase tracking-wider text-cream/60">Masuk sebagai (demo, satu ketuk)</div>
          <div className="space-y-3">
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                data-testid={`login-${r.id}`}
                className="group flex w-full items-start gap-4 rounded-2xl bg-cream p-4 text-left text-espresso transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-espresso text-caramel">
                  <r.icon size={22} />
                </span>
                <span>
                  <span className="block text-lg font-extrabold">{r.title}</span>
                  <span className="block text-sm text-espresso-600">{r.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
