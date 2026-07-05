// SKELETON — new-price scraper: fetch -> parse -> normalize -> upsert to MongoDB.
//
// This file is a documented template. To make it live you MUST:
//   1. Pick a real regional retailer and swap in its search URL + CSS/JSON
//      selectors below (check robots.txt first and respect it).
//   2. Set MONGODB_URI (and optionally EBAY_APP_ID) as GitHub repo secrets —
//      ci/scrape.yml already passes them through.
//   3. Move `mongodb` from devDependencies to dependencies if you also want
//      the Next.js app itself to read from Atlas (see lib/data.js).
//
// Used prices: prefer the eBay Browse/Marketplace Insights APIs (free tier,
// ~5,000 calls/day, includes sold-listing history) over scraping marketplaces
// that prohibit it (Facebook Marketplace, OLX, Craigslist).

/* eslint-disable no-console */

const RETAILERS = [
  {
    name: 'example-retailer', // TODO: replace with a real retailer
    region: 'US',
    currency: 'USD',
    // TODO: real search URL, e.g. `https://retailer.example/search?q=${query}`
    searchUrl: (query) => `https://example.com/search?q=${encodeURIComponent(query)}`,
    // TODO: real parser for that retailer's HTML or JSON response
    parse(html) {
      // return [{ title, price, url }]
      return []
    },
  },
]

// Polite scraping: identify honestly, rate-limit, and back off on errors.
const USER_AGENTS = [
  'pc-price-checker-bot/0.1 (+https://github.com/YOUR_USER/pc-price-checker)',
]
const DELAY_MS = 4000

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchPage(url, i = 0) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENTS[i % USER_AGENTS.length] },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.text()
}

// Map a scraped listing title to a component in our catalog (crude contains
// match — improve with token scoring once pointed at a real retailer).
function matchComponent(title, components) {
  const t = title.toLowerCase()
  return components.find((c) => t.includes(c.model.toLowerCase())) || null
}

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error(
      'MONGODB_URI is not set. This is a skeleton — configure a real retailer ' +
        'and add MONGODB_URI as a repo secret before scheduling it.'
    )
    process.exit(1)
  }

  const { MongoClient } = require('mongodb')
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db('pc_price_checker')
  const components = await db.collection('components').find().toArray()

  for (const retailer of RETAILERS) {
    for (const component of components) {
      const query = `${component.brand} ${component.model}`
      try {
        const html = await fetchPage(retailer.searchUrl(query))
        const listings = retailer.parse(html)
        for (const listing of listings) {
          const matched = matchComponent(listing.title, [component])
          if (!matched) continue
          // "listings" holds current live prices only — overwritten each run
          await db.collection('listings').updateOne(
            { component_id: matched._id, source: retailer.name, url: listing.url },
            {
              $set: {
                component_id: matched._id,
                source: retailer.name,
                condition: 'new',
                price: listing.price,
                currency: retailer.currency,
                region: retailer.region,
                url: listing.url,
                last_scraped: new Date(),
              },
            },
            { upsert: true }
          )
        }
        console.log(`${retailer.name}: ${query} -> ${listings.length} listings`)
      } catch (err) {
        console.warn(`${retailer.name}: ${query} failed: ${err.message}`)
      }
      await sleep(DELAY_MS)
    }
  }

  await client.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
