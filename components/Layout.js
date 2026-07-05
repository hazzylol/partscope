import Link from 'next/link'
import { useRouter } from 'next/router'

const NAV = [
  { href: '/', label: 'Build check' },
  { href: '/fps', label: 'FPS checker' },
]

export default function Layout({ children }) {
  const router = useRouter()
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-semibold tracking-tight text-txt">
              <span className="text-steal">▮</span> partscope
            </span>
            <span className="hidden font-mono text-[10px] text-dim md:inline">
              steal or scam, at a glance
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = router.pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded px-3 py-1.5 text-sm ${
                    active
                      ? 'bg-raised text-txt'
                      : 'text-muted hover:bg-surface hover:text-txt'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <span className="ml-2 hidden rounded border border-line px-2 py-1 font-mono text-[11px] text-dim sm:inline">
              US · USD
            </span>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-line py-6 pb-28 lg:pb-6">
        <div className="mx-auto max-w-6xl px-4 font-mono text-[11px] leading-relaxed text-dim">
          <p>
            DEMO SEED DATA — prices are illustrative snapshots, refreshed by the scraper
            pipeline once connected to live sources. Verdicts compare asking price to a
            rolling 30-day median of listings. FPS figures are interpolated estimates,
            not measurements.
          </p>
        </div>
      </footer>
    </div>
  )
}
