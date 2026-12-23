import { load, save } from './storage'
export function score(weather, moonLit, moonUp) {
  if (weather?.cloud == null) return null
  const haze = weather.visibility != null && weather.visibility < 10000 ? 10 : 0
  return Math.max(0, Math.round((100 - weather.cloud) * (1 - (moonUp ? 0.35 * moonLit : 0)) - haze))
}

export function fallbackVerdict(weather, objects) {
  const up = objects.filter((o) => o.evening.some((e) => e.alt > 10)).map((o) => o.name)
  const list = up.length ? `Look for ${up.join(', ')}.` : 'No bright planets or Moon get high between 8 and 11 PM.'
  if (weather?.cloud == null) return `Cloud forecast unavailable, so check the sky yourself. ${list}`
  if (weather.cloud > 75) return `Mostly cloudy tonight. Not worth a special trip, but watch for gaps. ${list}`
  if (weather.cloud > 35) return `Patchy cloud tonight, so catch things between gaps. ${list}`
  return `Clear enough to step outside. ${list}`
}

export async function aiVerdict(payload) {
  const key = `ts_brief_${payload.lat.toFixed(1)}_${payload.lng.toFixed(1)}_${payload.date}`
  const hit = load(key)
  if (hit && Date.now() - hit.at < 6 * 3600e3) return hit.verdict
  const r = await fetch('/api/briefing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  if (!r.ok) throw new Error('briefing')
  const { verdict } = await r.json()
  if (!verdict) throw new Error('empty')
  save(key, { at: Date.now(), verdict })
  return verdict
}
