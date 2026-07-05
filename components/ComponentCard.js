import Part3D from './Part3D'
import PriceGauge from './PriceGauge'
import VerdictBadge from './VerdictBadge'
import { fmt, fmtPct, CATEGORIES } from '../lib/catalog'
import { getVerdict, pctVsMedian, VERDICTS } from '../lib/verdict'

export default function ComponentCard({ item, condition, onCondition, onRemove }) {
  const band = item.pricing[condition]
  const verdict = getVerdict(band.asking, band)
  const pct = pctVsMedian(band.asking, band)
  const v = VERDICTS[verdict]
  const catLabel = CATEGORIES.find((c) => c.key === item.category)?.label || item.category

  return (
    <div
      className={`rounded-lg border bg-surface p-4 ${
        verdict === 'scam' ? 'border-scam/50' : 'border-line'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Part3D category={item.category} size={64} />
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-widest text-dim">
              {catLabel}
            </div>
            <h3 className="mt-0.5 truncate text-base font-semibold text-txt">
              {item.brand} {item.model}
            </h3>
            <p className="truncate text-xs text-muted">{item.specs}</p>
          </div>
        </div>
        <button
          onClick={onRemove}
          aria-label={`Remove ${item.model}`}
          className="rounded p-1 text-dim transition-colors hover:bg-raised hover:text-txt"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div className="flex rounded-md border border-line p-0.5">
          {['new', 'used'].map((c) => (
            <button
              key={c}
              onClick={() => onCondition(c)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] tracking-wide transition-colors ${
                condition === c ? 'bg-raised text-txt' : 'text-dim hover:text-muted'
              }`}
            >
              {c.toUpperCase()} {fmt(item.pricing[c].asking)}
            </button>
          ))}
        </div>
        <div className="text-right">
          <div className="font-mono text-2xl font-semibold leading-none text-txt">
            {fmt(band.asking)}
          </div>
          <div className="mt-1.5 flex items-center justify-end gap-2">
            <span className={`font-mono text-[11px] ${v.text}`}>
              {fmtPct(pct)} vs median
            </span>
            <VerdictBadge verdict={verdict} />
          </div>
        </div>
      </div>

      {verdict === 'scam' && (
        <p className="mt-3 rounded border border-scam/40 bg-scam/10 px-2.5 py-1.5 font-mono text-[11px] text-scam">
          ⚠ Asking {fmt(band.asking)} is more than 30% above the fair ceiling of{' '}
          {fmt(band.fair_high)} — treat this listing as a scam risk.
        </p>
      )}

      <PriceGauge band={band} price={band.asking} />
    </div>
  )
}
