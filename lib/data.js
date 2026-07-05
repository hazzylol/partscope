// Data-access layer — the single swap point between seed data and MongoDB.
//
// Today: reads the local JSON seed catalog in /data so the app runs with zero
// credentials. To go live, replace the function bodies below with MongoDB
// queries (see "Going live with MongoDB Atlas" in the README). Nothing else
// in the app imports /data directly.

import components from '../data/components.json'
import games from '../data/games.json'

export function getComponents() {
  // MongoDB version: db.collection('components') joined with the latest
  // price_aggregates rollup per (component, region, condition).
  return components
}

export function getComponentById(id) {
  return components.find((c) => c.id === id) || null
}

export function getGames() {
  // MongoDB version: db.collection('fps_benchmarks') grouped by game.
  return games
}

export function getGameByName(name) {
  return games.find((g) => g.game === name) || null
}
