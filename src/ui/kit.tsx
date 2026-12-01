import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { checkSetting, type SettingKey } from '../domain/settings';

export const fmtNum = (x: number, d = 2) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtKg = (x: number, d = 2) => `${fmtNum(x, d)} kg`;
export const fmtInt = (x: number) => x.toLocaleString('id-ID', { maximumFractionDigits: 0 });
export const fmtRp = (x: number) => `Rp${Math.round(x).toLocaleString('id-ID')}`;
export const fmtPct = (x: number, d = 2) => `${fmtNum(x, d)}%`;

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-espresso md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-espresso-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className, pad = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cx('rounded-2xl border border-cream-300/70 bg-white shadow-[0_1px_0_rgba(43,29,22,0.04)]', className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-2 border-b border-cream-200 px-4 py-3">
          <h2 className="text-[15px] font-bold text-espresso">{title}</h2>
          {actions}
        </header>
      )}
      <div className={pad ? 'p-4' : ''}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone = 'default' }: { label: string; value: ReactNode; hint?: ReactNode; tone?: 'default' | 'green' | 'roast' | 'ground' | 'warn' }) {
  const bar = { default: 'bg-espresso', green: 'bg-leaf', roast: 'bg-caramel', ground: 'bg-espresso-600', warn: 'bg-berry' }[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-cream-300/70 bg-white p-4">
      <span className={cx('absolute left-0 top-0 h-full w-1', bar)} />
      <div className="text-xs font-semibold uppercase tracking-wide text-espresso-600">{label}</div>
      <div className="mt-1 text-2xl font-extrabold tabular-nums text-espresso">{value}</div>
      {hint && <div className="mt-1 text-xs text-espresso-600">{hint}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'good' | 'ok' | 'warn' | 'bad' | 'green' | 'roast' | 'ground' }) {
  const cls = {
    default: 'bg-cream-200 text-espresso-700',
    good: 'bg-leaf-100 text-leaf',
    ok: 'bg-caramel-100 text-caramel-600',
    warn: 'bg-amber-100 text-amber-800',
    bad: 'bg-berry-100 text-berry',
    green: 'bg-leaf-100 text-leaf',
    roast: 'bg-caramel-100 text-caramel-600',
    ground: 'bg-cream-200 text-espresso-700',
  }[tone];
  return <span className={cx('inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold', cls)}>{children}</span>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-espresso-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-espresso-600">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'w-full rounded-xl border border-cream-300 bg-cream/40 px-3 py-2.5 text-[15px] text-espresso outline-none transition focus:border-caramel focus:bg-white focus:ring-2 focus:ring-caramel/20';

export function Btn({ children, variant = 'primary', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' | 'soft' }) {
  const v = {
    primary: 'bg-espresso text-cream hover:bg-espresso-700',
    soft: 'bg-caramel-100 text-caramel-600 hover:bg-caramel/20',
    ghost: 'border border-cream-300 bg-white text-espresso hover:bg-cream',
    danger: 'bg-berry text-white hover:bg-berry/90',
  }[variant];
  return (
    <button {...rest} className={cx('inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50', v, className)}>
      {children}
    </button>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string }[] }) {
  return (
    <div className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto px-1" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={value === it.id}
          onClick={() => onChange(it.id)}
          className={cx('whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition', value === it.id ? 'bg-espresso text-cream' : 'bg-white text-espresso-700 hover:bg-cream-200')}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Wide table that scrolls sideways inside its card; a fade and a "geser" hint show when more columns are hidden. */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const check = useCallback(() => {
    const el = ref.current;
    if (el) setMore(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  }, []);
  useEffect(() => {
    check();
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [check]);
  return (
    <div className="relative">
      {more && <div className="pointer-events-none absolute right-2 top-1 z-10 rounded-full bg-espresso/80 px-2 py-0.5 text-[10px] font-bold text-cream print:hidden" data-testid="scroll-hint">geser →</div>}
      {more && <div className="pointer-events-none absolute inset-y-0 right-0 z-[5] w-8 bg-gradient-to-l from-white to-transparent print:hidden" />}
      <div ref={ref} onScroll={check} className={cx('overflow-x-auto', className)}>
      <table className="w-full min-w-max text-left text-sm [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-espresso-600 [&_thead]:bg-cream/60 [&_tr]:border-b [&_tr]:border-cream-200">
        {children}
      </table>
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-cream-300 p-6 text-center text-sm text-espresso-600">{children}</div>;
}

/* ---------- toast ---------- */
type ToastMsg = { id: number; text: string; tone: 'ok' | 'err' };
let toasts: ToastMsg[] = [];
const tl = new Set<(t: ToastMsg[]) => void>();
export function toast(text: string, tone: 'ok' | 'err' = 'ok') {
  const t = { id: Date.now() + Math.random(), text, tone };
  toasts = [...toasts, t];
  tl.forEach((l) => l(toasts));
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    tl.forEach((l) => l(toasts));
  }, 3800);
}
export function Toasts() {
  const [list, setList] = useState<ToastMsg[]>([]);
  useEffect(() => {
    tl.add(setList);
    return () => void tl.delete(setList);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} role="status" className={cx('pointer-events-auto max-w-md rounded-xl px-4 py-3 text-sm font-semibold shadow-lg', t.tone === 'ok' ? 'bg-espresso text-cream' : 'bg-berry text-white')}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

/** Runs an action and reports its error as a toast. */
export function attempt<T>(fn: () => T, ok?: string): T | undefined {
  try {
    const r = fn();
    if (ok) toast(ok);
    return r;
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), 'err');
    return undefined;
  }
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => (typeof c === 'string' && /[",;\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : String(c))).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export { fmtDate, fmtShort } from '../domain/dates';

/**
 * Number field for a setting: saved when leaving the field (or Enter), never while typing,
 * so clearing it does not store 0. Values outside the allowed range show a message and are not saved.
 */
export function SettingInput({ label, value, setting, onSave, hint, suffix, step = '1', disabled, name }: {
  label: string; value: number; setting: SettingKey; onSave: (v: number) => void; hint?: ReactNode; suffix?: string; step?: string; disabled?: boolean; name?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  useEffect(() => { setDraft(String(value)); setError(null); }, [value]);
  const commit = () => {
    const r = checkSetting(setting, draft);
    if (!r.ok) { setError(r.error); return; }
    setError(null);
    if (r.value !== value) { onSave(r.value); toast('Pengaturan disimpan'); }
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-espresso-700">{suffix ? `${label} (${suffix})` : label}</label>
      <input
        id={id} name={name} className={cx(inputCls, error && 'border-berry ring-2 ring-berry/20')} type="number" inputMode="decimal" step={step}
        value={draft} disabled={disabled} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
      />
      {error ? <span id={`${id}-err`} role="alert" className="mt-1 block text-xs font-semibold text-berry" data-testid="setting-error">{error}</span>
        : hint && <span className="mt-1 block text-xs text-espresso-600">{hint}</span>}
    </div>
  );
}

/** One collapsible list of plain-language explanations, used under a calculation instead of a button on every line. */
export function Glossary({ items, title = 'Penjelasan istilah' }: { items: { term: string; text: ReactNode }[]; title?: string }) {
  return (
    <details className="rounded-2xl border border-cream-300 bg-white" data-testid="glossary">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="text-caramel-600">▸</span> {title}
      </summary>
      <dl className="space-y-2 border-t border-cream-200 px-4 py-3 text-sm">
        {items.map((it) => (
          <div key={it.term}>
            <dt className="font-bold">{it.term}</dt>
            <dd className="text-espresso-700">{it.text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
