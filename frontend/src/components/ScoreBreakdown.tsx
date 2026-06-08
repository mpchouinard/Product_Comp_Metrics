import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { ScoreBreakdown as ScoreBreakdownType } from '../types'

interface Props {
  breakdown: ScoreBreakdownType
}

const BARS = [
  { key: 'volume',            label: 'Ad Volume',        color: '#3b82f6' },
  { key: 'sponsored',         label: 'Sponsored %',      color: '#f97316' },
  { key: 'diversity',         label: 'Seller Diversity',  color: '#22c55e' },
  { key: 'price_compression', label: 'Price Compression', color: '#a855f7' },
]

export default function ScoreBreakdown({ breakdown }: Props) {
  const data = BARS.map(b => ({
    name: b.label,
    value: breakdown[b.key as keyof ScoreBreakdownType],
    color: b.color,
  }))

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400 mb-4">
        Score Breakdown
      </h3>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke="#27272a" />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: '#71717a', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ fill: '#a1a1aa', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: '#27272a' }}
            contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#a1a1aa' }}
            itemStyle={{ color: '#f4f4f5' }}
            formatter={(v: number) => [`${v}`, 'Score']}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={18}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-zinc-600 mt-2">
        Each dimension scored 0–100. Weighted average produces final score.
      </p>
    </div>
  )
}
