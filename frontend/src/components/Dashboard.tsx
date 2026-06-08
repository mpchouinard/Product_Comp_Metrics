import { useState, useCallback } from 'react'
import { Activity, TrendingUp, Users, DollarSign, PanelLeft } from 'lucide-react'
import { useSearch } from '../hooks/useSearch'
import { useHistory } from '../hooks/useHistory'
import { Precision, SearchResult, SCORE_BG } from '../types'
import SearchBar from './SearchBar'
import MetricsCard from './MetricsCard'
import CompetitionGauge from './CompetitionGauge'
import ScoreBreakdown from './ScoreBreakdown'
import SourceDetails from './SourceDetails'
import HistorySidebar from './HistorySidebar'

export default function Dashboard() {
  const { result, loading, error, search, setResult } = useSearch()
  const { history, fetchHistory, loadItem, deleteItem, clearAll } = useHistory()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeId, setActiveId] = useState<number | null>(null)

  async function handleSearch(keyword: string, precision: Precision) {
    setActiveId(null)
    const data = await search(keyword, precision)
    if (data) {
      setActiveId(data.id)
      await fetchHistory()
    }
  }

  async function handleLoadHistory(id: number) {
    const data = await loadItem(id)
    if (data) {
      setResult(data)
      setActiveId(data.id)
    }
  }

  const handleMount = useCallback(() => { fetchHistory() }, [fetchHistory])

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      <header className="flex items-center gap-3 px-4 py-3 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors"
          title="Toggle history"
        >
          <PanelLeft size={16} />
        </button>
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-blue-400" />
          <span className="text-sm font-semibold text-zinc-100">CompMetrics</span>
        </div>
        <span className="text-xs text-zinc-600 hidden sm:block">Product Competitiveness Analytics</span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <HistorySidebar
            history={history}
            activeId={activeId}
            onLoad={handleLoadHistory}
            onDelete={deleteItem}
            onClearAll={clearAll}
            onMount={handleMount}
          />
        )}

        <main className="flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 bg-zinc-950/95 backdrop-blur border-b border-zinc-800/60 px-6 py-4">
            <SearchBar onSearch={handleSearch} loading={loading} />
          </div>

          <div className="px-6 py-6 max-w-5xl mx-auto space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-8 h-8 border-2 border-zinc-700 border-t-blue-500 rounded-full animate-spin" />
                <p className="text-sm text-zinc-500">Analyzing…</p>
              </div>
            )}

            {!loading && result && <Results result={result} />}

            {!loading && !result && !error && (
              <div className="flex flex-col items-center justify-center py-32 gap-3 text-center">
                <TrendingUp size={32} className="text-zinc-700" />
                <p className="text-sm text-zinc-500 max-w-xs">
                  Enter a product keyword to analyze competition across eBay and Google Shopping.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function Results({ result }: { result: SearchResult }) {
  const badgeClass = SCORE_BG[result.competition_label] ?? 'bg-zinc-800 text-zinc-400 border-zinc-700'

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100">"{result.keyword}"</h2>
          {result.cleaned_keyword !== result.keyword && (
            <p className="text-xs text-zinc-500 mt-1">
              Searched as: <span className="text-zinc-400">{result.cleaned_keyword}</span>
            </p>
          )}
          <p className="text-xs text-zinc-600 mt-1">
            {new Date(result.timestamp).toLocaleString()} · {result.precision}
          </p>
        </div>
        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border shrink-0 ${badgeClass}`}>
          {result.competition_label}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-center justify-center">
          <CompetitionGauge score={result.competition_score} label={result.competition_label} />
        </div>
        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricsCard
            label="Total Ads"
            value={result.metrics.total_ad_volume.toLocaleString()}
            subtext="across all platforms"
            icon={Activity}
            iconColor="text-blue-400"
          />
          <MetricsCard
            label="Sellers"
            value={result.metrics.seller_count.toLocaleString()}
            subtext="unique merchants"
            icon={Users}
            iconColor="text-green-400"
          />
          <MetricsCard
            label="Sponsored"
            value={`${(result.metrics.sponsored_ratio * 100).toFixed(1)}%`}
            subtext="of listings are paid"
            icon={TrendingUp}
            iconColor="text-orange-400"
          />
          <MetricsCard
            label="Avg Price"
            value={`$${result.sources.ebay.avg_price.toFixed(2)}`}
            subtext={`$${result.sources.ebay.price_range.min.toFixed(0)}–$${result.sources.ebay.price_range.max.toFixed(0)} range`}
            icon={DollarSign}
            iconColor="text-purple-400"
          />
        </div>
      </div>

      <ScoreBreakdown breakdown={result.score_breakdown} />

      <div>
        <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400 mb-3">Source Breakdown</h3>
        <SourceDetails sources={result.sources} />
      </div>
    </div>
  )
}
