export const CATEGORIES = [
  { key: 'cpu', label: 'CPU' },
  { key: 'gpu', label: 'GPU' },
  { key: 'ram', label: 'RAM' },
  { key: 'storage', label: 'Storage' },
  { key: 'psu', label: 'PSU' },
  { key: 'motherboard', label: 'Motherboard' },
  { key: 'case', label: 'Case' },
]

export function fmt(n) {
  return '$' + Math.round(n).toLocaleString('en-US')
}

export function fmtPct(n) {
  const r = Math.round(n)
  return (r > 0 ? '+' : '') + r + '%'
}
