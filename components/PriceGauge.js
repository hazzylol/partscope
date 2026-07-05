import { fmt } from '../lib/catalog'
import { getVerdict, VERDICTS, SCAM_MULTIPLIER } from '../lib/verdict'

// The signature element: a horizontal sweep showing where an asking price
// sits on the steal -> fair -> overpriced -> scam spectrum, with a needle
// at the actual price point.
export default function PriceGauge({ band, price }) {
  const lo = band.fair_low * 0.72
  const hi = band.fair_high * SCAM_MULTIPLIER * 1.15
  const pos = (v) => Math.min(99, Math.max(1, ((v - lo) / (hi - lo)) * 100))

  const pLow = pos(band.fair_low)
  const pHigh = pos(band.fair_high)
  const pScam = pos(band.fair_high * SCAM_MULTIPLIER)
  const needle = pos(price)
  const v = VERDICTS[getVerdict(price, band)]

  return (
    <div
      className="mt-4"
      role="img"
      aria-label={`Price gauge: asking ${fmt(price)}, fair range ${fmt(band.fair_low)} to ${fmt(band.fair_high)}, verdict ${v.label}`}
    >
      <div className="relative h-1.5 rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-l-full bg-steal/30"
          style={{ width: pLow + '%' }}
        />
        <div
          className="absolute inset-y-0 bg-fair/30"
          style={{ left: pLow + '%', width: pHigh - pLow + '%' }}
        />
        <div
          className="absolute inset-y-0 bg-over/30"
          style={{ left: pHigh + '%', width: pScam - pHigh + '%' }}
        />
        <div
          className="absolute inset-y-0 rounded-r-full bg-scam/30"
          style={{ left: pScam + '%', right: 0 }}
        />
        <div
          className={`absolute -top-[5px] h-4 w-[2px] rounded-sm ${v.bar}`}
          style={{
            left: `calc(${needle}% - 1px)`,
            boxShadow: `0 0 8px ${v.color}`,
          }}
        />
      </div>
      <div className="relative mt-1.5 h-4 font-mono text-[10px] text-dim">
        <span className="absolute -translate-x-1/2" style={{ left: pLow + '%' }}>
          {fmt(band.fair_low)}
        </span>
        <span className="absolute -translate-x-1/2" style={{ left: pHigh + '%' }}>
          {fmt(band.fair_high)}
        </span>
      </div>
    </div>
  )
}
