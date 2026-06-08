import { ShoppingCart, Globe, Facebook } from 'lucide-react'
import { Sources } from '../types'

interface Props {
  sources: Sources
}

function fmt(n: number, decimals = 2) {
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function StatusBadge({ status }: { status: string }) {
  const ok = status === 'ok'
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${ok ? 'bg-green-500/10 text-green-400' : 'bg-zinc-800 text-zinc-500'}`}>
      {ok ? 'live' : status.replace(/_/g, ' ')}
    </span>
  )
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-center text-xs py-1.5 border-b border-zinc-800 last:border-0">
      <span className="text-zinc-500">{label}</span>
      <span className="text-zinc-200 font-medium tabular-nums">{value}</span>
    </div>
  )
}

export default function SourceDetails({ sources }: Props) {
  const { ebay, google_shopping: google, facebook_ads: fb } = sources

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <ShoppingCart size={14} className="text-yellow-400" />
            eBay
          </div>
          <StatusBadge status={ebay.status} />
        </div>
        <Row label="Total listings" value={ebay.listing_count.toLocaleString()} />
        <Row label="Avg price" value={`$${fmt(ebay.avg_price)}`} />
        <Row label="Price range" value={`$${fmt(ebay.price_range.min)} – $${fmt(ebay.price_range.max)}`} />
        <Row label="Sponsored" value={`${ebay.sponsored_count} (${(ebay.sponsored_ratio * 100).toFixed(1)}%)`} />
        <Row label="Unique sellers" value={ebay.seller_count.toLocaleString()} />
        {ebay.total_units_sold > 0 && (
          <Row label="Units sold (visible)" value={ebay.total_units_sold.toLocaleString()} />
        )}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Globe size={14} className="text-blue-400" />
            Google Shopping
          </div>
          <StatusBadge status={google.status} />
        </div>
        {google.status === 'ok' ? (
          <>
            <Row label="Ads (page 1)" value={google.ad_count.toLocaleString()} />
            <Row label="Unique sources" value={google.merchant_count.toLocaleString()} />
            {google.multi_source_listings > 0 && (
              <Row label="Multi-retailer" value={google.multi_source_listings.toLocaleString()} />
            )}
            <Row label="Avg price" value={`$${fmt(google.avg_price)}`} />
            <Row label="Price range" value={`$${fmt(google.price_range.min)} – $${fmt(google.price_range.max)}`} />
          </>
        ) : (
          <p className="text-xs text-zinc-600 mt-2">
            {google.status === 'skipped_quick_mode'
              ? 'Not included in Quick mode.'
              : 'No data.'}
          </p>
        )}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Facebook size={14} className="text-indigo-400" />
            Facebook Ads
          </div>
          <StatusBadge status={fb.status} />
        </div>
        {fb.ad_count > 0
          ? <Row label="Active ads" value={fb.ad_count.toLocaleString()} />
          : <p className="text-xs text-zinc-700 mt-2">—</p>
        }
      </div>
    </div>
  )
}
