import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { initStore } from './data/store';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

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
