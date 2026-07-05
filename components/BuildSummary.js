import { useState } from 'react'
import { fmt, CATEGORIES } from '../lib/catalog'
import { getVerdict, VERDICTS } from '../lib/verdict'

function summarize(entries) {
  let total = 0
  let fairTotal = 0
  let scamCount = 0
  const lines = entries.map(({ item, condition }) => {
    const band = item.pricing[condition]
    const verdict = getVerdict(band.asking, band)
    if (verdict === 'scam') scamCount++
    total += band.asking
    fairTotal += band.median
    return { item, condition, band, verdict }
  })
  const delta = fairTotal > 0 ? ((total - fairTotal) / fairTotal) * 100 : 0
  let tone, sentence
  if (scamCount > 0) {
    tone = 'scam'
    sentence = `${scamCount} component${scamCount > 1 ? 's are' : ' is'} at scam-risk pricing — swap or renegotiate before buying.`
  } else if (delta <= -5) {
    tone = 'steal'
    sentence = `This build is a steal — ~${Math.abs(Math.round(delta))}% under fair market value.`
  } else if (delta >= 5) {
    tone = 'over'
    sentence = `You're paying ~${Math.round(delta)}% over fair value.`
  } else {
    tone = 'fair'
    sentence = `Fair deal — within ${Math.max(1, Math.abs(Math.round(delta)))}% of the market median.`
  }
  return { lines, total, fairTotal, delta, scamCount, tone, sentence }
}

const TONE_TEXT = {
  steal: 'text-steal',
  fair: 'text-fair',
  over: 'text-over',
  scam: 'text-scam',
}

function SummaryBody({ s }) {
  return (
    <>
      <ul className="space-y-1.5">
        {s.lines.map(({ item, condition, band, verdict }) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
            <span className="min-w-0 truncate text-muted">
              <span className="font-mono text-[10px] uppercase text-dim">
                {CATEGORIES.find((c) => c.key === item.category)?.label}
              </span>{' '}
              {item.model}
              <span className="font-mono text-[10px] text-dim"> · {condition}</span>
            </span>
            <span
              className="shrink-0 font-mono"
              style={{ color: VERDICTS[verdict].color }}
            >
              {fmt(band.asking)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t border-line pt-3">
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest text-dim">
            Total
          </span>
          <span className="font-mono text-2xl font-semibold text-txt">{fmt(s.total)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-xs">
          <span className="text-dim">Fair value</span>
          <span className="font-mono text-muted">{fmt(s.fairTotal)}</span>
        </div>
        <p className={`mt-3 text-sm font-medium ${TONE_TEXT[s.tone]}`}>{s.sentence}</p>
      </div>
    </>
  )
}

export default function BuildSummary({ entries }) {
  const [open, setOpen] = useState(false)
  if (entries.length === 0) return null
  const s = summarize(entries)

  return (
    <>
      {/* Desktop: sticky sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 rounded-lg border border-line bg-surface p-4">
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-dim">
            Build summary · {s.lines.length}/7
          </h2>
          <SummaryBody s={s} />
        </div>
      </aside>

      {/* Mobile: bottom sheet */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
        <button
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between px-4 py-3"
          aria-expanded={open}
        >
          <span className="text-left">
            <span className="block font-mono text-lg font-semibold leading-none text-txt">
              {fmt(s.total)}
            </span>
            <span className={`mt-1 block text-xs ${TONE_TEXT[s.tone]}`}>{s.sentence}</span>
          </span>
          <span className="font-mono text-dim">{open ? '▾' : '▴'}</span>
        </button>
        <div
          className={`overflow-y-auto px-4 transition-[max-height] duration-300 ${
            open ? 'max-h-[50vh] pb-4' : 'max-h-0'
          }`}
        >
          <SummaryBody s={s} />
        </div>
      </div>
    </>
  )
}
