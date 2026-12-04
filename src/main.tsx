import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
// font is bundled with the app (no Google Fonts request), so it is cached for offline use too
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './index.css';
import { initStore, onSaveConflict } from './data/store';
import { toast } from './ui/kit';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

onSaveConflict(() => toast('Data baru saja diubah di tab/jendela lain, jadi perubahan terakhir di sini tidak disimpan. Tampilan sudah diperbarui, silakan ulangi.', 'err'));

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <div className="grid min-h-screen place-items-center bg-cream text-espresso">
    <div className="text-sm font-semibold">Menyiapkan data demo…</div>
  </div>,
);
initStore().then(() =>
  root.render(
    <React.StrictMode>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  ),
);
