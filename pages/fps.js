import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import Combo from '../components/Combo'
import Part3D from '../components/Part3D'
import { getComponents, getGames } from '../lib/data'
import { fmt } from '../lib/catalog'

const RES_LABELS = { '1080p': '1080p', '1440p': '1440p', '4k': '4K' }
const SETTINGS = ['low', 'medium', 'high', 'ultra']
const TONE_TEXT = {
  steal: 'text-steal',
  fair: 'text-fair',
  over: 'text-over',
  scam: 'text-scam',
}

export async function getStaticProps() {
  const catalog = getComponents()
  return {
    props: {
      cpus: catalog.filter((c) => c.category === 'cpu'),
      gpus: catalog.filter((c) => c.category === 'gpu'),
      games: getGames().map((g) => g.game),
    },
  }
}

function Segmented({ label, options, value, onChange, render }) {
  return (
    <div>
      <span className="mb-1 block font-mono text-[11px] uppercase tracking-widest text-dim">
        {label}
      </span>
      <div className="flex rounded-md border border-line p-0.5">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`flex-1 rounded px-2 py-1.5 font-mono text-xs transition-colors ${
              value === opt ? 'bg-raised text-txt' : 'text-dim hover:text-muted'
            }`}
          >
            {render ? render(opt) : opt}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function FpsPage({ cpus, gpus, games }) {
  const [cpu, setCpu] = useState('')
  const [gpu, setGpu] = useState('')
  const [game, setGame] = useState(games[0] || '')
  const [resolution, setResolution] = useState('1080p')
  const [settings, setSettings] = useState('high')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!cpu || !gpu || !game) return
    const controller = new AbortController()
    setLoading(true)
    const params = new URLSearchParams({ cpu, gpu, game, resolution, settings })
    fetch(`/api/fps?${params}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setResult(data))
      .catch((e) => {
        if (e.name !== 'AbortError') setResult(null)
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [cpu, gpu, game, resolution, settings])

  const cpuObj = cpus.find((c) => c.id === cpu)
  const gpuObj = gpus.find((c) => c.id === gpu)

  const toOption = (c) => ({
    value: c.id,
    label: `${c.brand} ${c.model}`,
    sub: `${fmt(c.pricing.new.asking)} · score ${c.benchmark_score}`,
  })

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight text-txt sm:text-3xl">
          FPS checker
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Pick a CPU + GPU, a game, and your target — get an estimated frame rate,
          interpolated from normalized benchmark scores. Estimates, not measurements.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Combo
            label="CPU"
            value={cpu}
            onChange={setCpu}
            options={cpus.map(toOption)}
            placeholder="Search CPUs…"
          />
          <Combo
            label="GPU"
            value={gpu}
            onChange={setGpu}
            options={gpus.map(toOption)}
            placeholder="Search GPUs…"
          />
          <div className="sm:col-span-2">
            <Combo
              label="Game"
              value={game}
              onChange={setGame}
              options={games.map((g) => ({ value: g, label: g }))}
              placeholder="Search games…"
            />
          </div>
          <Segmented
            label="Resolution"
            options={['1080p', '1440p', '4k']}
            value={resolution}
            onChange={setResolution}
            render={(o) => RES_LABELS[o]}
          />
          <Segmented
            label="Settings"
            options={SETTINGS}
            value={settings}
            onChange={setSettings}
            render={(o) => o.charAt(0).toUpperCase() + o.slice(1)}
          />
        </div>

        <div className="mt-8 rounded-lg border border-line bg-surface p-6 text-center">
          {!cpu || !gpu ? (
            <p className="py-8 font-mono text-xs text-dim">
              SELECT A CPU AND GPU TO RUN THE ESTIMATE.
            </p>
          ) : loading && !result ? (
            <p className="py-8 font-mono text-xs text-dim">CALCULATING…</p>
          ) : result ? (
            <>
              <div className="mb-5 flex items-center justify-center gap-6 sm:gap-10">
                <div className="flex flex-col items-center gap-1.5">
                  <Part3D category="cpu" size={64} />
                  <span className="max-w-[120px] truncate font-mono text-[10px] text-dim">
                    {cpuObj?.model}
                  </span>
                </div>
                <span className="font-mono text-lg text-dim">+</span>
                <div className="flex flex-col items-center gap-1.5">
                  <Part3D category="gpu" size={64} />
                  <span className="max-w-[140px] truncate font-mono text-[10px] text-dim">
                    {gpuObj?.model}
                  </span>
                </div>
              </div>

              <div className="font-mono text-[11px] uppercase tracking-widest text-dim">
                {game} — {RES_LABELS[resolution]},{' '}
                {settings.charAt(0).toUpperCase() + settings.slice(1)}
              </div>
              <div className="mt-2 font-mono text-7xl font-semibold leading-none text-txt">
                ~{result.fps}
                <span className="ml-2 text-xl text-dim">FPS</span>
              </div>
              <div
                className={`mt-3 font-mono text-sm ${TONE_TEXT[result.label.tone] || 'text-fair'}`}
              >
                {result.label.text.toUpperCase()}
              </div>
              <div className="mt-1 font-mono text-[11px] text-dim">
                estimated · combined benchmark score {result.score}/100
              </div>

              {result.byResolution && (
                <div className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-4">
                  {['1080p', '1440p', '4k'].map((res) => {
                    const r = result.byResolution[res]
                    if (!r) return null
                    const active = res === resolution
                    return (
                      <div
                        key={res}
                        className={`rounded-md border p-2 ${
                          active ? 'border-fair/50 bg-raised' : 'border-line'
                        }`}
                      >
                        <div className="font-mono text-[10px] uppercase text-dim">
                          {RES_LABELS[res]}
                        </div>
                        <div className="font-mono text-lg text-txt">~{r.fps}</div>
                        <div
                          className={`font-mono text-[10px] ${TONE_TEXT[r.label.tone]}`}
                        >
                          {r.label.text}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          ) : (
            <p className="py-8 font-mono text-xs text-scam">
              ESTIMATE FAILED — try a different combination.
            </p>
          )}
        </div>
      </div>
    </Layout>
  )
}
