// Generates the seed catalog: data/components.json and data/games.json.
// Run with: npm run generate:seed
// Deterministic (hash-based jitter, no Math.random) so output is reproducible.

const fs = require('fs')
const path = require('path')

// deterministic jitter in [-amt, +amt] from a string key
function jitter(key, amt) {
  let h = 0
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 99991
  return (h / 99991 - 0.5) * 2 * amt
}

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

// ---------------------------------------------------------------------------
// Components
// [brand, model, specs, benchmark_score, newAsking, newMedian, usedAsking, usedMedian]
// Fair band per condition = median * [0.88, 1.10] (proxy for ±1 std dev in the
// seed build — the live pipeline computes real medians/stddev in aggregate.js).
// Asking prices are deliberately varied so every verdict tier is demonstrable.
// ---------------------------------------------------------------------------
const COMPONENTS = {
  cpu: [
    ['AMD', 'Ryzen 5 5600', '6c/12t · 4.4GHz boost · AM4', 52, 119, 125, 72, 80],
    ['AMD', 'Ryzen 5 7600', '6c/12t · 5.1GHz boost · AM5', 66, 179, 205, 145, 150],
    ['AMD', 'Ryzen 7 7800X3D', '8c/16t · 3D V-Cache · AM5', 88, 429, 375, 299, 310],
    ['AMD', 'Ryzen 7 9800X3D', '8c/16t · 3D V-Cache · AM5', 100, 469, 465, 419, 410],
    ['AMD', 'Ryzen 9 9950X3D', '16c/32t · 3D V-Cache · AM5', 99, 949, 660, 599, 610],
    ['Intel', 'Core i3-12100F', '4c/8t · 4.3GHz · LGA1700', 40, 89, 95, 49, 60],
    ['Intel', 'Core i5-12400F', '6c/12t · 4.4GHz · LGA1700', 50, 109, 112, 69, 75],
    ['Intel', 'Core i5-14600K', '14c/20t · 5.3GHz · LGA1700', 74, 244, 255, 185, 195],
    ['Intel', 'Core i7-14700K', '20c/28t · 5.6GHz · LGA1700', 82, 319, 330, 239, 250],
  ],
  gpu: [
    ['Intel', 'Arc B580', '12GB GDDR6 · 1440p value pick', 45, 259, 265, 199, 205],
    ['NVIDIA', 'GeForce RTX 3060', '12GB GDDR6', 42, 299, 260, 165, 175],
    ['AMD', 'Radeon RX 6600', '8GB GDDR6', 38, 195, 205, 118, 140],
    ['NVIDIA', 'GeForce RTX 4060', '8GB GDDR6 · DLSS 3', 48, 289, 295, 219, 230],
    ['AMD', 'Radeon RX 7800 XT', '16GB GDDR6', 62, 449, 460, 349, 360],
    ['NVIDIA', 'GeForce RTX 4070 Super', '12GB GDDR6X · DLSS 3.5', 68, 569, 590, 439, 455],
    ['NVIDIA', 'GeForce RTX 5070', '12GB GDDR7 · DLSS 4', 72, 549, 560, 459, 470],
    ['AMD', 'Radeon RX 9070 XT', '16GB GDDR6 · FSR 4', 78, 619, 650, 529, 540],
    ['NVIDIA', 'GeForce RTX 5080', '16GB GDDR7 · DLSS 4', 90, 1049, 1080, 879, 900],
    ['NVIDIA', 'GeForce RTX 5090', '32GB GDDR7 · DLSS 4', 100, 3199, 2150, 1899, 1950],
  ],
  ram: [
    ['Corsair', 'Vengeance LPX 16GB (2×8) DDR4-3200', 'CL16 · AM4/LGA1700', 0, 35, 38, 20, 24],
    ['Corsair', 'Vengeance 32GB (2×16) DDR4-3600', 'CL18', 0, 62, 65, 40, 44],
    ['Kingston', 'Fury Beast 16GB (2×8) DDR5-5600', 'CL36', 0, 54, 56, 38, 40],
    ['G.Skill', 'Flare X5 32GB (2×16) DDR5-6000', 'CL30 · EXPO', 0, 92, 98, 69, 74],
    ['G.Skill', 'Trident Z5 32GB (2×16) DDR5-6400', 'CL32 · RGB', 0, 125, 112, 85, 90],
    ['Corsair', 'Vengeance 64GB (2×32) DDR5-6000', 'CL30', 0, 175, 185, 129, 139],
  ],
  storage: [
    ['Crucial', 'P3 Plus 1TB', 'NVMe Gen4 · 5,000MB/s', 0, 52, 55, 35, 39],
    ['WD', 'Black SN850X 1TB', 'NVMe Gen4 · 7,300MB/s', 0, 74, 78, 55, 58],
    ['WD', 'Black SN850X 2TB', 'NVMe Gen4 · 7,300MB/s', 0, 125, 132, 95, 99],
    ['Samsung', '990 Pro 2TB', 'NVMe Gen4 · 7,450MB/s', 0, 139, 165, 115, 120],
    ['Crucial', 'MX500 1TB', 'SATA SSD · 560MB/s', 0, 62, 66, 42, 46],
    ['Seagate', 'Barracuda 4TB', '3.5" HDD · 7200RPM', 0, 79, 82, 55, 58],
  ],
  psu: [
    ['EVGA', '600 BR', '600W · 80+ Bronze', 0, 44, 48, 28, 32],
    ['Corsair', 'CX650M', '650W · 80+ Bronze · semi-modular', 0, 64, 68, 42, 46],
    ['Corsair', 'RM750e', '750W · 80+ Gold · fully modular', 0, 94, 99, 65, 70],
    ['Seasonic', 'Focus GX-850', '850W · 80+ Gold · fully modular', 0, 129, 135, 92, 98],
    ['Corsair', 'HX1000i', '1000W · 80+ Platinum', 0, 259, 219, 165, 172],
  ],
  motherboard: [
    ['MSI', 'PRO A620M-A', 'AM5 · mATX · DDR5', 0, 84, 88, 58, 62],
    ['MSI', 'MAG B550 Tomahawk', 'AM4 · ATX · DDR4', 0, 125, 132, 82, 88],
    ['Gigabyte', 'B650 Aorus Elite AX', 'AM5 · ATX · WiFi 6E', 0, 185, 195, 135, 142],
    ['ASUS', 'ROG Strix X670E-F', 'AM5 · ATX · PCIe 5.0', 0, 329, 345, 249, 260],
    ['MSI', 'PRO B760-P WiFi', 'LGA1700 · ATX · DDR5', 0, 139, 145, 98, 104],
    ['ASUS', 'TUF Gaming Z790-Plus WiFi', 'LGA1700 · ATX · DDR5', 0, 215, 225, 159, 168],
  ],
  case: [
    ['Montech', 'AIR 903 MAX', 'ATX · mesh front · 4 fans included', 0, 69, 72, 45, 48],
    ['Corsair', '4000D Airflow', 'ATX · mesh front', 0, 89, 95, 62, 66],
    ['NZXT', 'H5 Flow', 'ATX · airflow layout', 0, 94, 92, 60, 64],
    ['Fractal Design', 'North', 'ATX · walnut front', 0, 145, 129, 95, 100],
    ['Lian Li', 'O11 Dynamic EVO', 'ATX · dual chamber', 0, 149, 155, 109, 115],
  ],
}

function band(model, condition, asking, median) {
  return {
    asking,
    median,
    fair_low: Math.round(median * 0.88),
    fair_high: Math.round(median * 1.1),
    sample_size: 18 + Math.abs(Math.round(jitter(model + condition, 40))),
  }
}

const components = []
for (const [category, rows] of Object.entries(COMPONENTS)) {
  for (const [brand, model, specs, score, nA, nM, uA, uM] of rows) {
    components.push({
      id: `${category}-${slugify(brand + '-' + model)}`,
      slug: slugify(brand + '-' + model),
      category,
      brand,
      model,
      specs,
      benchmark_score: score,
      region: 'US',
      currency: 'USD',
      pricing: {
        new: band(model, 'new', nA, nM),
        used: band(model, 'used', uA, uM),
      },
    })
  }
}

// ---------------------------------------------------------------------------
// Games — [name, base fps @ combined score 95, 1080p high, tier]
// tier drives how the game scales with resolution and settings:
//   esports = CPU-bound, scales gently | mid = typical AAA | heavy = GPU crushers
// ---------------------------------------------------------------------------
const GAMES = [
  ['Valorant', 480, 'esports'],
  ['Counter-Strike 2', 400, 'esports'],
  ['League of Legends', 460, 'esports'],
  ['Rocket League', 350, 'esports'],
  ['Overwatch 2', 280, 'esports'],
  ['Fortnite', 220, 'mid'],
  ['Apex Legends', 240, 'mid'],
  ['Marvel Rivals', 170, 'mid'],
  ['Call of Duty: Black Ops 7', 190, 'mid'],
  ['Battlefield 6', 165, 'mid'],
  ['Helldivers 2', 140, 'mid'],
  ['Minecraft (shaders)', 160, 'mid'],
  ['Rust', 130, 'mid'],
  ['Elden Ring', 130, 'mid'],
  ["Baldur's Gate 3", 150, 'mid'],
  ['Hogwarts Legacy', 130, 'mid'],
  ['Forza Horizon 6', 150, 'mid'],
  ['The Witcher 3 (next-gen)', 140, 'mid'],
  ['DOOM: The Dark Ages', 160, 'mid'],
  ['Kingdom Come: Deliverance 2', 135, 'mid'],
  ['Cyberpunk 2077', 125, 'heavy'],
  ['GTA VI', 105, 'heavy'],
  ['Starfield', 110, 'heavy'],
  ['Alan Wake 2', 100, 'heavy'],
  ['Black Myth: Wukong', 95, 'heavy'],
  ['Monster Hunter Wilds', 100, 'heavy'],
  ['S.T.A.L.K.E.R. 2', 105, 'heavy'],
  ['Microsoft Flight Simulator 2024', 90, 'heavy'],
  ["Assassin's Creed Shadows", 110, 'heavy'],
  ['Avowed', 115, 'heavy'],
]

const TIER = {
  esports: {
    res: { '1080p': 1, '1440p': 0.88, '4k': 0.7 },
    set: { low: 1.15, medium: 1.08, high: 1, ultra: 0.92 },
  },
  mid: {
    res: { '1080p': 1, '1440p': 0.76, '4k': 0.52 },
    set: { low: 1.35, medium: 1.16, high: 1, ultra: 0.83 },
  },
  heavy: {
    res: { '1080p': 1, '1440p': 0.68, '4k': 0.42 },
    set: { low: 1.45, medium: 1.2, high: 1, ultra: 0.78 },
  },
}

const ANCHOR_SCORES = [20, 35, 50, 65, 80, 95, 100]

// fps rises sub-linearly at the low end, roughly linearly after
function curve(score) {
  return 0.1 + 0.9 * Math.pow(score / 95, 1.12)
}

const games = GAMES.map(([name, base, tier]) => {
  const t = TIER[tier]
  const points = {}
  for (const res of Object.keys(t.res)) {
    points[res] = {}
    for (const set of Object.keys(t.set)) {
      points[res][set] = ANCHOR_SCORES.map((score) => {
        const key = `${name}|${res}|${set}|${score}`
        const fps = base * curve(score) * t.res[res] * t.set[set] * (1 + jitter(key, 0.03))
        return { score, fps: Math.max(5, Math.round(fps)) }
      })
    }
  }
  return { game: name, tier, points }
})

const outDir = path.join(__dirname, '..', 'data')
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'components.json'), JSON.stringify(components, null, 2))
fs.writeFileSync(path.join(outDir, 'games.json'), JSON.stringify(games, null, 2))

console.log(
  `Wrote ${components.length} components and ${games.length} games (` +
    `${games.length * 3 * 4 * ANCHOR_SCORES.length} fps data points).`
)
