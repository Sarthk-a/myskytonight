import { useEffect, useMemo, useState } from 'react'
import TopBar from './components/TopBar'
import Hero from './components/Hero'
import PlanetGrid from './components/PlanetGrid'
import SkyPointer from './components/SkyPointer'
import { load, save } from './lib/storage'
import { PLANETS, moon, position, riseSet, tonight } from './lib/sky'
import { evening, getWeather } from './lib/weather'
import { aiVerdict, fallbackVerdict, score } from './lib/briefing'
import { shareCard } from './lib/share'

const DEFAULT = { name: 'New Delhi, IN', lat: 28.61, lng: 77.21 }

export default function App() {
  const [place, setPlace] = useState(() => load('ts_place', DEFAULT))
  const [night, setNight] = useState(() => load('ts_night', false))
  const [favs, setFavs] = useState(() => load('ts_favs', []))
  const [now, setNow] = useState(new Date())
  const [wx, setWx] = useState(null) // { key, data, failed }
  const [ai, setAi] = useState(null) // { key, text }
  const [target, setTarget] = useState(null)

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id) }, [])
  useEffect(() => save('ts_place', place), [place])
  useEffect(() => save('ts_night', night), [night])
  useEffect(() => save('ts_favs', favs), [favs])

  const placeKey = `${place.lat},${place.lng}`
  const data = wx?.key === placeKey ? wx.data : null
  const offset = data?.utc_offset_seconds ?? -now.getTimezoneOffset() * 60
  const fmt = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: data?.timezone })
  const { day, times } = tonight(now, offset)

  // Refetch weather for a new place or a new evening
  useEffect(() => {
    let alive = true
    getWeather(place).then((d) => alive && setWx({ key: placeKey, data: d }))
      .catch(() => alive && setWx({ key: placeKey, failed: true }))
    return () => { alive = false }
  }, [placeKey, day])

  const objects = PLANETS.map((n) => ({
    ...position(n, now, place), ...riseSet(n, now, place),
    evening: times.map((t) => position(n, t, place)),
  }))
  const weather = useMemo(() => (data ? evening(data, times[0].getTime()) : null), [data, day])
  const moonNow = moon(times[1])
  const value = score(weather, moonNow.lit, objects[0].evening[1].alt > 0)
  const briefKey = `${placeKey},${day}`

  useEffect(() => {
    if (!weather || weather.cloud == null) return
    let alive = true
    aiVerdict({ lat: place.lat, lng: place.lng, date: day, weather,
      celestialObjects: objects.map((o) => ({ name: o.name, moonLit: o.name === 'Moon' ? +moonNow.lit.toFixed(2) : undefined,
        at: o.evening.map((e, i) => ({ time: ['20:00', '21:30', '23:00'][i], az: Math.round(e.az), alt: Math.round(e.alt) })) })) })
      .then((text) => alive && setAi({ key: briefKey, text })).catch(() => {})
    return () => { alive = false }
  }, [weather, briefKey])

  const aiText = ai?.key === briefKey ? ai.text : null
  const loading = wx?.key !== placeKey
  const verdict = aiText ?? (loading ? 'Checking tonight’s sky…' : fallbackVerdict(weather, objects))

  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 pb-12 pt-[max(1rem,env(safe-area-inset-top))]">
      {night && <div className="night-veil" />}
      <TopBar place={place} onPlace={setPlace} time={fmt(now)} night={night} onNight={() => setNight(!night)} />
      <h1 className="serif text-5xl">Tonight’s Sky</h1>
      <Hero score={value} verdict={verdict} ai={!!aiText} weather={weather}
        onShare={() => shareCard({ place: place.name === 'My location' ? 'My sky' : place.name, day, score: value, verdict,
          names: objects.filter((o) => o.evening.some((e) => e.alt > 10)).map((o) => o.name) })} />
      <button className="btn-solid w-full py-4 text-lg" onClick={() => setTarget(favs[0] ?? 'Moon')}>Point to find</button>
      <PlanetGrid objects={objects} favs={favs} fmt={fmt} moon={moonNow} south={place.lat < 0} onPoint={setTarget}
        dark={position('Sun', now, place).alt < -6}
        onFav={(n) => setFavs(favs.includes(n) ? favs.filter((f) => f !== n) : [...favs, n])} />
      {target && <SkyPointer objects={objects} target={target} onTarget={setTarget} onClose={() => setTarget(null)} />}
    </main>
  )
}
