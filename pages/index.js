import { useState } from 'react'
import Layout from '../components/Layout'
import CategoryTabs from '../components/CategoryTabs'
import SearchPicker from '../components/SearchPicker'
import ComponentCard from '../components/ComponentCard'
import BuildSummary from '../components/BuildSummary'
import { getComponents } from '../lib/data'
import { CATEGORIES } from '../lib/catalog'

export async function getStaticProps() {
  return { props: { catalog: getComponents() } }
}

export default function Home({ catalog }) {
  const [activeCat, setActiveCat] = useState('cpu')
  // selections: { [category]: { id, condition } }
  const [selections, setSelections] = useState({})

  const byId = Object.fromEntries(catalog.map((c) => [c.id, c]))

  const select = (item) => {
    setSelections((s) => ({
      ...s,
      [item.category]: { id: item.id, condition: s[item.category]?.condition || 'new' },
    }))
    // auto-advance to the next unfilled category
    const idx = CATEGORIES.findIndex((c) => c.key === item.category)
    for (let i = 1; i <= CATEGORIES.length; i++) {
      const next = CATEGORIES[(idx + i) % CATEGORIES.length]
      if (next.key !== item.category && !selections[next.key]) {
        setActiveCat(next.key)
        return
      }
    }
  }

  const entries = CATEGORIES.filter((c) => selections[c.key]).map((c) => ({
    item: byId[selections[c.key].id],
    condition: selections[c.key].condition,
  }))

  return (
    <Layout>
      <div className="relative mx-auto max-w-6xl px-4 py-8 lg:grid lg:grid-cols-[1fr_320px] lg:gap-8">
        <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 h-56" />
        <div className="relative">
          <h1 className="text-2xl font-bold tracking-tight text-txt sm:text-3xl">
            Is that price fair — or a scam?
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Pick your parts. Each price is checked against a rolling 30-day median of US
            listings and flagged{' '}
            <span className="font-mono text-[12px] text-steal">STEAL</span>,{' '}
            <span className="font-mono text-[12px] text-fair">FAIR</span>,{' '}
            <span className="font-mono text-[12px] text-over">OVERPRICED</span> or{' '}
            <span className="font-mono text-[12px] text-scam">SCAM RISK</span> — so you
            don&apos;t have to ask the forum.
          </p>

          <div className="mt-6">
            <CategoryTabs
              active={activeCat}
              onChange={setActiveCat}
              selections={selections}
            />
            <SearchPicker
              catalog={catalog}
              category={activeCat}
              selectedId={selections[activeCat]?.id}
              onSelect={select}
            />
          </div>

          {entries.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-dim">
                Your build · {entries.length} of 7 parts
              </h2>
              <div className="space-y-4">
                {entries.map(({ item, condition }) => (
                  <ComponentCard
                    key={item.id}
                    item={item}
                    condition={condition}
                    onCondition={(c) =>
                      setSelections((s) => ({
                        ...s,
                        [item.category]: { ...s[item.category], condition: c },
                      }))
                    }
                    onRemove={() =>
                      setSelections((s) => {
                        const next = { ...s }
                        delete next[item.category]
                        return next
                      })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {entries.length === 0 && (
            <div className="mt-8 rounded-lg border border-dashed border-line p-8 text-center">
              <p className="font-mono text-xs text-dim">
                NO PARTS SELECTED — pick a component above to start the price check.
              </p>
            </div>
          )}
        </div>

        <BuildSummary entries={entries} />
      </div>
    </Layout>
  )
}
