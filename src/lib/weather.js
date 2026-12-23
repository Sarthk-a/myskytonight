export async function getWeather({ lat, lng }) {
  const q = new URLSearchParams({ latitude: lat, longitude: lng, timezone: 'auto', timeformat: 'unixtime',
    past_days: 1, forecast_days: 2, hourly: 'cloud_cover,visibility,relative_humidity_2m,temperature_2m' })
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`)
  if (!r.ok) throw new Error('weather')
  return r.json()
}

// Average the hourly values from 8 PM through 11 PM
export function evening(data, start) {
  const h = data.hourly
  const idx = h.time.map((t, i) => [t * 1000 - start, i]).filter(([d]) => d >= 0 && d <= 3 * 3600e3).map(([, i]) => i)
  const avg = (key) => {
    const v = idx.map((i) => h[key][i]).filter((x) => x != null)
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null
  }
  return { cloud: avg('cloud_cover'), visibility: avg('visibility'), humidity: avg('relative_humidity_2m'), temp: avg('temperature_2m') }
}

export async function searchCity(name) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=5&name=${encodeURIComponent(name)}`)
  if (!r.ok) throw new Error('search')
  return ((await r.json()).results ?? []).map((c) => ({
    name: [c.name, c.admin1, c.country_code].filter(Boolean).join(', '), lat: c.latitude, lng: c.longitude }))
}
