// FPS estimation: no benchmarking hardware, so we interpolate.
// Every CPU and GPU carries a normalized 0-100 benchmark_score. Each game in
// the seed data stores known FPS data points across a spread of combined
// benchmark scores, for every resolution x settings combo. We blend the
// user's CPU+GPU into a combined score (GPU-weighted, more so at higher
// resolutions), apply a bottleneck penalty, then linearly interpolate
// against the game's known points. All output is an ESTIMATE.

const GPU_WEIGHT = { '1080p': 0.62, '1440p': 0.74, '4k': 0.85 }

export const RESOLUTIONS = ['1080p', '1440p', '4k']
export const SETTINGS = ['low', 'medium', 'high', 'ultra']

export function combinedScore(cpuScore, gpuScore, resolution) {
  const w = GPU_WEIGHT[resolution] ?? 0.7
  let score = gpuScore * w + cpuScore * (1 - w)
  // CPU bottleneck: a big GPU with a weak CPU loses frames, worst at 1080p
  const gap = gpuScore - cpuScore
  if (gap > 25) {
    score -= (gap - 25) * (resolution === '1080p' ? 0.25 : 0.1)
  }
  return Math.min(100, Math.max(5, score))
}

export function interpolate(points, score) {
  // points: [{ score, fps }] sorted ascending by score
  if (score <= points[0].score) return points[0].fps
  const last = points[points.length - 1]
  if (score >= last.score) return last.fps
  for (let i = 1; i < points.length; i++) {
    if (score <= points[i].score) {
      const a = points[i - 1]
      const b = points[i]
      const t = (score - a.score) / (b.score - a.score)
      return a.fps + t * (b.fps - a.fps)
    }
  }
  return last.fps
}

export function fpsLabel(fps) {
  if (fps >= 120) return { text: 'Buttery smooth', tone: 'steal' }
  if (fps >= 75) return { text: 'Smooth', tone: 'steal' }
  if (fps >= 48) return { text: 'Playable', tone: 'fair' }
  if (fps >= 28) return { text: 'Struggling', tone: 'over' }
  return { text: 'Slideshow', tone: 'scam' }
}

export function estimateFps(cpu, gpu, game, resolution, settings) {
  const score = combinedScore(cpu.benchmark_score, gpu.benchmark_score, resolution)
  const points = game.points?.[resolution]?.[settings]
  if (!points) return null
  const fps = Math.max(5, Math.round(interpolate(points, score)))
  return { fps, label: fpsLabel(fps), score: Math.round(score) }
}
