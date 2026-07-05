// SKELETON — nightly rollup: recompute price_aggregates from listings.
//
// price_aggregates is the collection that keeps the free 512MB M0 tier viable:
// raw listings stay small (current prices only, overwritten per scrape) and
// this script folds them into one lightweight daily summary row per
// (component, region, condition). The verdict engine reads aggregates, never
// raw listings.
//
// Requires MONGODB_URI (GitHub repo secret; passed by scrape.yml).

/* eslint-disable no-console */

const WINDOW_DAYS = 30

function median(values) {
  const s = [...values].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

function stddev(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  return Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length)
}

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('MONGODB_URI is not set — skipping aggregate run (skeleton).')
    process.exit(1)
  }

  const { MongoClient } = require('mongodb')
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db('pc_price_checker')

  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000)
  const today = new Date().toISOString().slice(0, 10)

  const listings = await db
    .collection('listings')
    .find({ last_scraped: { $gte: since } })
    .toArray()

  // group by component + region + condition
  const groups = new Map()
  for (const l of listings) {
    const key = `${l.component_id}|${l.region}|${l.condition}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(l.price)
  }

  let written = 0
  for (const [key, prices] of groups) {
    const [component_id, region, condition] = key.split('|')
    const med = median(prices)
    const sd = prices.length > 1 ? stddev(prices) : med * 0.1
    await db.collection('price_aggregates').updateOne(
      { component_id, region, condition, date: today },
      {
        $set: {
          component_id,
          region,
          condition,
          date: today,
          median_price: med,
          // fair range = median ± 1 std dev — consumed by the verdict engine
          fair_low: med - sd,
          fair_high: med + sd,
          min_price: Math.min(...prices),
          max_price: Math.max(...prices),
          sample_size: prices.length,
        },
      },
      { upsert: true }
    )
    written++
  }

  // keep the M0 tier lean: drop aggregate rows older than the window
  const cutoff = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  const pruned = await db
    .collection('price_aggregates')
    .deleteMany({ date: { $lt: cutoff } })

  console.log(`Wrote ${written} aggregate rows, pruned ${pruned.deletedCount} old rows.`)
  await client.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
