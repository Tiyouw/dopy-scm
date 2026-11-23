import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useRole } from './data/store';
import { canAccess, Layout } from './ui/Layout';
import { Toasts } from './ui/kit';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

const Penjualan = lazy(() => import('./pages/Penjualan'));
const Penerimaan = lazy(() => import('./pages/Penerimaan'));
const Produksi = lazy(() => import('./pages/Produksi'));
const Stok = lazy(() => import('./pages/Stok'));
const Peramalan = lazy(() => import('./pages/Peramalan'));
const Rekomendasi = lazy(() => import('./pages/Rekomendasi'));
const Pemasok = lazy(() => import('./pages/Pemasok'));
const Laporan = lazy(() => import('./pages/Laporan'));
const Pengaturan = lazy(() => import('./pages/Pengaturan'));

function Guard({ children }: { children: JSX.Element }) {
  const role = useRole();
  const loc = useLocation();
  if (!canAccess(role, loc.pathname)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const role = useRole();
  if (!role) return (<><Login /><Toasts /></>);
  return (
    <Layout>
      <Suspense fallback={<div className="py-20 text-center text-sm text-espresso-600">Memuat…</div>}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/penjualan" element={<Guard><Penjualan /></Guard>} />
          <Route path="/penerimaan" element={<Guard><Penerimaan /></Guard>} />
          <Route path="/produksi" element={<Guard><Produksi /></Guard>} />
          <Route path="/stok" element={<Guard><Stok /></Guard>} />
          <Route path="/peramalan" element={<Guard><Peramalan /></Guard>} />
          <Route path="/rekomendasi" element={<Guard><Rekomendasi /></Guard>} />
          <Route path="/pemasok" element={<Guard><Pemasok /></Guard>} />
          <Route path="/laporan" element={<Guard><Laporan /></Guard>} />
          <Route path="/pengaturan" element={<Guard><Pengaturan /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toasts />
    </Layout>
  );
}
