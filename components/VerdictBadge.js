import { VERDICTS } from '../lib/verdict'

export default function VerdictBadge({ verdict, size = 'sm' }) {
  const v = VERDICTS[verdict]
  if (!v) return null
  const pad = size === 'lg' ? 'px-2.5 py-1 text-xs' : 'px-1.5 py-0.5 text-[10px]'
  return (
    <span
      className={`inline-flex items-center rounded border font-mono font-medium tracking-widest ${pad} ${v.badge}`}
    >
      {v.label}
    </span>
  )
}
