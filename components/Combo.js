import { useEffect, useRef, useState } from 'react'

// Searchable dropdown — type to filter, click or Enter to pick.
// options: [{ value, label, sub? }]
export default function Combo({ label, value, options, onChange, placeholder }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)

  const selected = options.find((o) => o.value === value)
  const q = query.trim().toLowerCase()
  const filtered = !q
    ? options
    : options.filter((o) => `${o.label} ${o.sub || ''}`.toLowerCase().includes(q))

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const pick = (opt) => {
    onChange(opt.value)
    setOpen(false)
    setQuery('')
  }

  return (
    <div className="relative" ref={ref}>
      <label className="block">
        <span className="mb-1 block font-mono text-[11px] uppercase tracking-widest text-dim">
          {label}
        </span>
        <input
          type="text"
          value={open ? query : selected?.label || ''}
          placeholder={selected?.label || placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setOpen(true)
            setQuery('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && filtered[0]) pick(filtered[0])
            if (e.key === 'Escape') setOpen(false)
          }}
          className="w-full rounded-md border border-line bg-surface px-3 py-2.5 text-sm text-txt placeholder-dim outline-none focus:border-fair"
        />
      </label>
      {open && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-line bg-raised shadow-xl">
          {filtered.map((opt) => (
            <li key={opt.value}>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(opt)}
                className={`flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-surface ${
                  opt.value === value ? 'text-steal' : 'text-txt'
                }`}
              >
                <span className="min-w-0 truncate">{opt.label}</span>
                {opt.sub && (
                  <span className="shrink-0 font-mono text-[10px] text-dim">{opt.sub}</span>
                )}
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="px-3 py-4 text-center font-mono text-xs text-dim">No matches.</li>
          )}
        </ul>
      )}
    </div>
  )
}
