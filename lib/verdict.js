// Verdict logic, per spec:
//   fair_range = median(last 30 days of listings) ± 1 std dev
//   price < fair_range.low          -> STEAL
//   within fair_range               -> FAIR
//   price > fair_range.high         -> OVERPRICED
//   price > fair_range.high * 1.3   -> SCAM RISK
// Seed data ships precomputed fair_low / fair_high / median per component
// and condition (in production these come from the price_aggregates rollup).

export const SCAM_MULTIPLIER = 1.3

export const VERDICTS = {
  steal: {
    key: 'steal',
    label: 'STEAL',
    color: '#5EEAD4',
    text: 'text-steal',
    bar: 'bg-steal',
    badge: 'text-steal border-steal/40 bg-steal/10',
  },
  fair: {
    key: 'fair',
    label: 'FAIR',
    color: '#7DA9F5',
    text: 'text-fair',
    bar: 'bg-fair',
    badge: 'text-fair border-fair/40 bg-fair/10',
  },
  overpriced: {
    key: 'overpriced',
    label: 'OVERPRICED',
    color: '#F5B84A',
    text: 'text-over',
    bar: 'bg-over',
    badge: 'text-over border-over/40 bg-over/10',
  },
  scam: {
    key: 'scam',
    label: 'SCAM RISK',
    color: '#F2545B',
    text: 'text-scam',
    bar: 'bg-scam',
    badge: 'text-scam border-scam/60 bg-scam/15 shadow-[0_0_14px_rgba(242,84,91,0.35)]',
  },
}

export function getVerdict(price, band) {
  if (price > band.fair_high * SCAM_MULTIPLIER) return 'scam'
  if (price > band.fair_high) return 'overpriced'
  if (price < band.fair_low) return 'steal'
  return 'fair'
}

export function pctVsMedian(price, band) {
  return ((price - band.median) / band.median) * 100
}
