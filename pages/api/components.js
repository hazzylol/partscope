import { getComponents } from '../../lib/data'

// GET /api/components?category=gpu
export default function handler(req, res) {
  const { category } = req.query
  let items = getComponents()
  if (category) items = items.filter((c) => c.category === category)
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate')
  res.status(200).json(items)
}
