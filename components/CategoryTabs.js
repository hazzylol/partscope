import { CATEGORIES } from '../lib/catalog'

export default function CategoryTabs({ active, onChange, selections }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4">
      <div className="flex w-max gap-1.5 pb-1">
        {CATEGORIES.map((cat) => {
          const isActive = cat.key === active
          const filled = Boolean(selections[cat.key])
          return (
            <button
              key={cat.key}
              onClick={() => onChange(cat.key)}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs tracking-wide transition-colors ${
                isActive
                  ? 'border-line bg-raised text-txt'
                  : 'border-transparent text-muted hover:bg-surface hover:text-txt'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  filled ? 'bg-steal' : 'bg-line'
                }`}
              />
              {cat.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
