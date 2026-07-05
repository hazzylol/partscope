# PartScope

**Live: https://getpartscope.vercel.app**

**Is that part a steal — or a scam?** Pick your PC components and each price is
checked against a rolling 30-day median of recent listings, then flagged
`STEAL / FAIR / OVERPRICED / SCAM RISK`. Plus an FPS checker: pick CPU + GPU +
game + resolution/settings and get an estimated frame rate.

Built for the question r/buildapc answers a hundred times a day — "is this a
good price?" — automated instead of forum-posted.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

The app ships fully functional on **local JSON seed data** (`data/*.json` —
47 components, 30 games, 2,520 FPS data points) so it runs and deploys with
zero credentials. Regenerate the seed deterministically with
`npm run generate:seed`.

## Pages

- `/` — Build selector. Category tabs (CPU/GPU/RAM/Storage/PSU/Motherboard/Case),
  searchable picker, per-part card with new/used toggle, the **price gauge**
  (steal→fair→overpriced→scam sweep with a needle at the asking price), verdict
  badge, and a running build summary (sticky sidebar on desktop, bottom sheet on
  mobile).
- `/fps` — FPS checker. CPU + GPU + game + resolution + settings → estimated FPS
  with a plain-language label and a per-resolution comparison.
- `GET /api/components?category=gpu` — catalog as JSON.
- `GET /api/fps?cpu=<id>&gpu=<id>&game=<name>&resolution=1080p&settings=high` —
  the FPS estimate endpoint the UI uses.

## Verdict logic

```
fair_range = median(last 30 days of listings) ± 1 std dev
price < fair_range.low          -> STEAL
within fair_range               -> FAIR
price > fair_range.high         -> OVERPRICED
price > fair_range.high * 1.3   -> SCAM RISK  (distinct warning treatment)
```

In the seed build each component ships a plausible precomputed
`{ asking, median, fair_low, fair_high }` per condition so the verdict system is
demonstrably working end to end. In production those numbers come from the
`price_aggregates` rollup (below).

## FPS estimation

No benchmarking hardware — we interpolate. Every CPU and GPU carries a
normalized `benchmark_score` (0–100). Each game stores known FPS points across a
spread of combined scores for every resolution × settings combo
(`data/games.json`). At request time we blend CPU+GPU into a combined score
(GPU-weighted: 62% at 1080p → 85% at 4K, with a CPU-bottleneck penalty) and
linearly interpolate. **All output is labeled an estimate.**

## $0-budget architecture

| Piece            | Free tier                                                |
| ---------------- | -------------------------------------------------------- |
| Hosting          | Vercel Hobby (Next.js pages router, API routes included)  |
| Database         | MongoDB Atlas M0 (512MB — schema designed to stay lean)   |
| Automation       | GitHub Actions scheduled workflow (`scrape.yml`, 12h cron)|
| Used prices      | eBay APIs (~5,000 calls/day free, incl. sold history)     |
| New prices       | Scrape 3–5 regional retailer pages (robots.txt-respecting)|
| FX (later phases)| exchangerate-api.com no-key tier                          |

## Data model (MongoDB)

```js
// components — the catalog
{ _id, category, brand, model, specs: {}, benchmark_score, slug }

// listings — CURRENT live prices only, overwritten each scrape (keeps M0 small)
{ component_id, source, condition: "new"|"used", price, currency, region, url, last_scraped }

// price_aggregates — lightweight daily rollup; what the verdict engine reads
{ component_id, region, condition, date, median_price, min_price, max_price, sample_size }

// fps_benchmarks
{ game, cpu_tier, gpu_model, resolution, settings, estimated_fps }
```

## Going live with MongoDB Atlas

1. Create a free M0 cluster, a database `pc_price_checker`, and a user.
2. Seed the `components` collection from `data/components.json`.
3. Move `mongodb` from devDependencies to dependencies.
4. **Swap the data layer — one file:** replace the function bodies in
   `lib/data.js` with MongoDB reads (components joined with the latest
   `price_aggregates` row per condition). Nothing else imports `/data`.
5. Add `MONGODB_URI` to Vercel env vars and to GitHub repo secrets.

## Automation pipeline

- `scrapers/example-scraper.js` — documented fetch → parse → normalize → upsert
  skeleton. **Needs a real retailer URL + selectors swapped in** (respect
  robots.txt, honest user-agent, 4s rate limit).
- `scrapers/aggregate.js` — recomputes `price_aggregates` (median ± 1 std dev)
  over a 30-day window and prunes old rows to protect the 512MB cap.
- `ci/scrape.yml` — runs both every 12 hours on Actions free
  tier, using `MONGODB_URI` / `EBAY_APP_ID` repo secrets. **To activate it,
  move it to `.github/workflows/scrape.yml`** (it lives in `ci/` because
  OAuth-scoped tokens can't push workflow files; `git mv ci/scrape.yml
  .github/workflows/scrape.yml` from a normally-authenticated clone).

**Adding eBay as the used-price source:** register a (free) eBay developer
account, grab the App ID, then in the scraper call the Marketplace Insights /
Browse API per component (`q=<brand model>&filter=conditions:{USED}`), normalize
into the same `listings` shape with `condition: "used"`.

## Roadmap (later phases — deliberately not in this build)

1. OLX / local-classifieds scraping per region
2. Multi-region + currency conversion
3. Community "I paid X" reporting layer

## Design

Dark diagnostic-instrument theme: ink navy `#0E121B`, IBM Plex Sans for prose,
IBM Plex Mono for every number (prices, FPS, specs — data reads as an
instrument readout). Verdict colors: phosphor teal / blue / amber / red. The
recurring visual device is the horizontal price gauge. Mobile-first,
`prefers-reduced-motion` respected.
