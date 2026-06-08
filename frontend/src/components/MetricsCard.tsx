import { LucideIcon } from 'lucide-react'

interface Props {
  label: string
  value: string | number
  subtext?: string
  icon: LucideIcon
  iconColor?: string
}

export default function MetricsCard({ label, value, subtext, icon: Icon, iconColor = 'text-blue-400' }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
        <Icon size={13} className={iconColor} />
        {label}
      </div>
      <div className="text-2xl font-bold text-zinc-100 tabular-nums">{value}</div>
      {subtext && <div className="text-xs text-zinc-500">{subtext}</div>}
    </div>
  )
}
