import { SCORE_COLORS, SCORE_BG } from '../types'

interface Props {
  score: number
  label: string
}

const ARC_LENGTH = 267 // π × r (r=85), semicircle from (15,100) to (185,100)

export default function CompetitionGauge({ score, label }: Props) {
  const color = SCORE_COLORS[label] ?? '#6b7280'
  const badgeClass = SCORE_BG[label] ?? 'bg-zinc-800 text-zinc-400 border-zinc-700'
  const filled = (score / 100) * ARC_LENGTH

  return (
    <div className="flex flex-col items-center gap-3">
      <svg viewBox="0 0 200 110" className="w-56 h-32" aria-label={`Competition score: ${score}`}>
        <path
          d="M 15 100 A 85 85 0 0 0 185 100"
          fill="none"
          stroke="#27272a"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 15 100 A 85 85 0 0 0 185 100"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${ARC_LENGTH}`}
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
        <text x="100" y="82" textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize="30" fontWeight="700" fontFamily="system-ui, sans-serif">
          {score}
        </text>
        <text x="100" y="98" textAnchor="middle" dominantBaseline="middle"
          fill="#71717a" fontSize="11" fontFamily="system-ui, sans-serif">
          / 100
        </text>
      </svg>
      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${badgeClass}`}>
        {label}
      </span>
    </div>
  )
}
