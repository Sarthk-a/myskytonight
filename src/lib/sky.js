import * as A from 'astronomy-engine'
export const PLANETS = ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
export const compass = (az) => DIRS[Math.round(az / 45) % 8]

export function position(body, date, { lat, lng }) {
  const obs = new A.Observer(lat, lng, 0)
  const eq = A.Equator(body, date, obs, true, true)
  const h = A.Horizon(date, obs, eq.ra, eq.dec, 'normal')
  return { name: body, az: h.azimuth, alt: h.altitude }
}

export function riseSet(body, date, { lat, lng }) {
  const obs = new A.Observer(lat, lng, 0)
  const find = (dir) => A.SearchRiseSet(body, obs, dir, date, 1)?.date ?? null
  return { rise: find(1), set: find(-1) }
}

export const moon = (date) => ({
  phase: A.MoonPhase(date),
  lit: A.Illumination('Moon', date).phase_fraction,
})

// 8 PM to 11 PM at the location. Before 4 AM, "tonight" is still the previous evening.
export function tonight(now, offsetSec) {
  const local = new Date(now.getTime() + offsetSec * 1000 - 4 * 3600e3)
  const day = local.toISOString().slice(0, 10)
  const at = (h) => new Date(Date.parse(`${day}T00:00:00Z`) + h * 3600e3 - offsetSec * 1000)
  return { day, times: [at(20), at(21.5), at(23)] }
}
