import MoonIcon from './MoonIcon'
import { compass } from '../lib/sky'

export default function PlanetGrid({ objects, favs, onFav, onPoint, fmt, moon, south, dark }) {
  const sorted = [...objects].sort((a, b) => favs.includes(b.name) - favs.includes(a.name))
  return (
    <section>
      <h2 className="serif mb-3 text-3xl">Visible tonight</h2>
      <div className="grid grid-cols-2 gap-3">
        {sorted.map((o) => {
          const status = o.alt > 0 ? (dark ? 'Visible now' : 'Up, sky still bright') : o.rise ? `Rises at ${fmt(o.rise)}` : 'Below horizon'
          return (
            <article key={o.name} className="glass flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{o.name}</h3>
                <button onClick={() => onFav(o.name)} aria-label={`Favourite ${o.name}`} aria-pressed={favs.includes(o.name)}>{favs.includes(o.name) ? '★' : '☆'}</button>
              </div>
              {o.name === 'Moon' && <div className="flex items-center gap-2 text-sm"><MoonIcon phase={moon.phase} south={south} />{Math.round(moon.lit * 100)}% lit</div>}
              <p className="text-sm">{status}</p>
              <p className="text-xs text-slate-400">
                {o.alt > 0 ? `Look ${compass(o.az)}, ${Math.round(o.alt)}° up` : 'Not up yet'}{o.set && `. Sets ${fmt(o.set)}`}
              </p>
              <button className="btn mt-auto" onClick={() => onPoint(o.name)}>Point to</button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
