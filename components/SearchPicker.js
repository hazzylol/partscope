import { useMemo, useState } from 'react'
import Part3D from './Part3D'
import { fmt } from '../lib/catalog'
import { getVerdict, VERDICTS } from '../lib/verdict'

export default function SearchPicker({ catalog, category, selectedId, onSelect }) {
  const selectedItem = catalog.find((c) => c.id === selectedId)
  const [query, setQuery] = useState('')

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return catalog
      .filter((c) => c.category === category)
      .filter(
        (c) =>
          !q ||
          `${c.brand} ${c.model}`.toLowerCase().includes(q) ||
          c.specs.toLowerCase().includes(q)
      )
  }, [catalog, category, query])

  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex items-stretch border-b border-line">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${category.toUpperCase()}…`}
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-txt placeholder-dim outline-none"
        />
        {selectedItem && (
          <div className="hidden items-center gap-2 border-l border-line px-3 sm:flex">
            <Part3D category={selectedItem.category} size={40} />
            <span className="max-w-[150px] truncate font-mono text-[10px] text-muted">
              {selectedItem.model}
            </span>
          </div>
        )}
      </div>
      <ul className="max-h-80 overflow-y-auto">
        {items.map((item) => {
          const band = item.pricing.new
          const v = VERDICTS[getVerdict(band.asking, band)]
          const isSelected = item.id === selectedId
          return (
            <li key={item.id}>
              <button
                onClick={() => onSelect(item)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-raised ${
                  isSelected ? 'bg-raised' : ''
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-txt">
                    {item.brand} {item.model}
                    {isSelected && (
                      <span className="ml-2 font-mono text-[10px] text-steal">✓ SELECTED</span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-dim">
                    {item.specs}
                    {item.benchmark_score ? ` · score ${item.benchmark_score}` : ''}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="flex items-center justify-end gap-1.5 font-mono text-sm text-txt">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.color }} />
                    {fmt(band.asking)}
                  </span>
                  <span className="font-mono text-[10px] text-dim">
                    used {fmt(item.pricing.used.asking)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
        {items.length === 0 && (
          <li className="px-4 py-6 text-center font-mono text-xs text-dim">
            No matches in this category.
          </li>
        )}
      </ul>
    </div>
  )
}
