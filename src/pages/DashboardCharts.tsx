/** Dashboard charts, loaded on demand so the first screen does not wait for the chart library. */
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Form } from '../domain/types';
import { fmtKg, fmtNum } from '../ui/kit';
import { FORM_COLORS } from '../ui/names';

export function StockChart({ data, forms }: { data: Record<string, string | number>[]; forms: { key: Form; name: string }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ece3d7" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v: number) => fmtKg(v, 1)} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {forms.map((f) => (
            <Bar key={f.key} dataKey={f.key} name={f.name} fill={FORM_COLORS[f.key]} radius={[6, 6, 0, 0]} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SalesChart({ data }: { data: { label: string; b2bJt: number; retailJt: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ece3d7" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v: number) => `Rp${fmtNum(v, 2)} jt`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="b2bJt" stackId="a" name="Kafe langganan (B2B)" fill="#2b1d16" isAnimationActive={false} />
          <Bar dataKey="retailJt" stackId="a" name="Konsumen akhir" fill="#b8672e" radius={[6, 6, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
