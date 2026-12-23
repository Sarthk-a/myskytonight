import { useState } from 'react'
import { searchCity } from '../lib/weather'

export default function TopBar({ place, onPlace, time, night, onNight }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [msg, setMsg] = useState('')
  const pick = (p) => { onPlace(p); setOpen(false); setResults([]); setQ(''); setMsg('') }
  const search = async (e) => {
    e.preventDefault()
    try { const r = await searchCity(q); setResults(r); setMsg(r.length ? '' : 'No match. Try a nearby city.') }
    catch { setMsg('Search failed. Check your connection.') }
  }
  const locate = () => {
    if (!navigator.geolocation) return setMsg('Location isn’t available here. Search for a city.')
    setMsg('Finding you…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => pick({ name: 'My location', lat: coords.latitude, lng: coords.longitude }),
      () => setMsg('Location was blocked or timed out. Search for a city.'), { timeout: 10000 })
  }
  return (
    <header className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button className="btn truncate" onClick={() => setOpen(!open)} aria-expanded={open}>{place.name}</button>
        <span className="text-sm tabular-nums text-slate-400">{time}</span>
        <button className="btn shrink-0" onClick={onNight} aria-pressed={night}>{night ? 'Night on' : 'Night off'}</button>
      </div>
      {open && (
        <div className="glass space-y-3 p-4">
          <form onSubmit={search} className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city" aria-label="Search city" className="min-w-0 flex-1 rounded-full bg-white/10 px-4" />
            <button className="btn-solid">Search</button>
          </form>
          <button className="btn w-full" onClick={locate}>Use my location</button>
          {results.map((r) => <button key={`${r.lat},${r.lng}`} className="block w-full text-left text-sm" onClick={() => pick(r)}>{r.name}</button>)}
          <p role="status" className="text-sm text-slate-400">{msg}</p>
        </div>
      )}
    </header>
  )
}
