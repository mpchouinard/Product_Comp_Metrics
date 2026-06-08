import { useEffect } from 'react'
import { Trash2, Clock, ChevronRight } from 'lucide-react'
import { HistoryItem, SCORE_COLORS } from '../types'

interface Props {
  history: HistoryItem[]
  activeId: number | null
  onLoad: (id: number) => void
  onDelete: (id: number) => void
  onClearAll: () => void
  onMount: () => void
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function HistorySidebar({ history, activeId, onLoad, onDelete, onClearAll, onMount }: Props) {
  useEffect(() => { onMount() }, [onMount])

  return (
    <aside className="w-64 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 uppercase tracking-wider">
          <Clock size={12} />
          History
        </div>
        {history.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-zinc-600 hover:text-red-400 transition-colors"
            title="Clear all history"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <p className="text-xs text-zinc-600 text-center mt-8 px-4">
            No searches yet. Run a search to see history here.
          </p>
        ) : (
          <ul className="py-1">
            {history.map(item => {
              const color = SCORE_COLORS[item.competition_label] ?? '#6b7280'
              const isActive = item.id === activeId
              return (
                <li key={item.id} className="group relative">
                  <button
                    onClick={() => onLoad(item.id)}
                    className={`
                      w-full text-left px-4 py-2.5 flex items-start gap-2 transition-colors
                      ${isActive ? 'bg-zinc-800' : 'hover:bg-zinc-800/60'}
                    `}
                  >
                    <span
                      className="mt-1 w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-zinc-200 truncate">{item.keyword}</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">
                        {item.competition_label} · {Math.round(item.competition_score)}
                      </p>
                      <p className="text-[10px] text-zinc-600">{relativeTime(item.created_at)}</p>
                    </div>
                    <ChevronRight size={12} className="text-zinc-600 shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); onDelete(item.id) }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all"
                    title="Delete"
                  >
                    <Trash2 size={11} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </aside>
  )
}
