import { getComponentById, getGameByName } from '../../lib/data'
import { estimateFps, RESOLUTIONS, SETTINGS } from '../../lib/fps'

// GET /api/fps?cpu=<id>&gpu=<id>&game=<name>&resolution=1080p&settings=high
export default function handler(req, res) {
  const { cpu: cpuId, gpu: gpuId, game: gameName, resolution, settings } = req.query

  const cpu = getComponentById(cpuId)
  const gpu = getComponentById(gpuId)
  const game = getGameByName(gameName)

  if (!cpu || cpu.category !== 'cpu')
    return res.status(400).json({ error: 'Unknown CPU id' })
  if (!gpu || gpu.category !== 'gpu')
    return res.status(400).json({ error: 'Unknown GPU id' })
  if (!game) return res.status(400).json({ error: 'Unknown game' })
  if (!RESOLUTIONS.includes(resolution))
    return res.status(400).json({ error: 'resolution must be one of ' + RESOLUTIONS.join(', ') })
  if (!SETTINGS.includes(settings))
    return res.status(400).json({ error: 'settings must be one of ' + SETTINGS.join(', ') })

  const current = estimateFps(cpu, gpu, game, resolution, settings)
  if (!current) return res.status(500).json({ error: 'No benchmark data for that combo' })

  const byResolution = {}
  for (const r of RESOLUTIONS) {
    byResolution[r] = estimateFps(cpu, gpu, game, r, settings)
  }

  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate')
  res.status(200).json({ ...current, byResolution })
}
