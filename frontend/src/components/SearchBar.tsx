import { useState, FormEvent, ReactNode } from 'react'
import { Search, Zap, BarChart2, Layers } from 'lucide-react'
import { Precision } from '../types'

interface Props {
  onSearch: (keyword: string, precision: Precision) => void
  loading: boolean
}

const PRECISIONS: { value: Precision; label: string; icon: ReactNode; hint: string }[] = [
  { value: 'quick',    label: 'Quick',    icon: <Zap size={13} />,      hint: '~3s · eBay only' },
  { value: 'standard', label: 'Standard', icon: <BarChart2 size={13} />, hint: '~10s · eBay + Google' },
  { value: 'deep',     label: 'Deep',     icon: <Layers size={13} />,    hint: '~25s · multi-page' },
]

export default function SearchBar({ onSearch, loading }: Props) {
  const [keyword, setKeyword] = useState('')
  const [precision, setPrecision] = useState<Precision>('standard')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (keyword.trim() && !loading) onSearch(keyword, precision)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <input
            type="text"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="Enter a product keyword…"
            disabled={loading}
            className="
              w-full pl-9 pr-4 py-2.5 rounded-lg
              bg-zinc-800 border border-zinc-700
              text-zinc-100 placeholder-zinc-500
              focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40
              disabled:opacity-50 disabled:cursor-not-allowed
              text-sm transition-colors
            "
          />
        </div>
        <button
          type="submit"
          disabled={!keyword.trim() || loading}
          className="
            px-5 py-2.5 rounded-lg text-sm font-medium
            bg-blue-600 hover:bg-blue-500 text-white
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors flex items-center gap-2
          "
        >
          {loading ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Searching…
            </>
          ) : (
            'Search'
          )}
        </button>
      </div>

      <div className="flex gap-1.5">
        {PRECISIONS.map(p => (
          <button
            key={p.value}
            type="button"
            onClick={() => setPrecision(p.value)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
              border transition-colors
              ${precision === p.value
                ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'}
            `}
          >
            {p.icon}
            {p.label}
            <span className="text-zinc-500 font-normal">{p.hint}</span>
          </button>
        ))}
      </div>
    </form>
  )
}
