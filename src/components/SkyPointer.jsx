import { useEffect, useRef, useState } from 'react'
import { angles, dot, listen, vec } from '../lib/pointer'
import { compass } from '../lib/sky'

export default function SkyPointer({ objects, target, onTarget, onClose }) {
  const [aim, setAim] = useState(() => vec(180, 30))
  const [mode, setMode] = useState('drag') // drag | waiting | live
  const [note, setNote] = useState('Drag to look around.')
  const stop = useRef(null), timer = useRef(null), drag = useRef(null), wasLocked = useRef(false)

  const cleanup = () => { stop.current?.(); clearTimeout(timer.current) }
  useEffect(() => cleanup, [])

  const enable = async () => {
    const D = window.DeviceOrientationEvent
    if (!D) return setNote('No motion sensors here. Drag to look around.')
    try {
      // iOS 13+ only allows this from a direct tap
      if (D.requestPermission && (await D.requestPermission()) !== 'granted')
        return setNote('Motion access was denied. Allow it in Safari settings, or drag instead.')
    } catch { return setNote('Couldn’t ask for motion access. Drag instead.') }
    cleanup()
    setMode('waiting'); setNote('Waiting for the compass…')
    let got = false
    stop.current = listen((v) => {
      if (!got) { got = true; setMode('live'); setNote('Aim the back of your phone at the sky.') }
      setAim(v)
    })
    timer.current = setTimeout(() => {
      if (!got) { cleanup(); setMode('drag'); setNote('No compass signal. Drag to look around.') }
    }, 2500)
  }

  const move = (e) => {
    if (!drag.current || mode === 'live') return
    const { az, alt } = angles(aim)
    const [px, py] = drag.current
    drag.current = [e.clientX, e.clientY]
    setAim(vec(az - (e.clientX - px) * 0.25, Math.max(-85, Math.min(85, alt + (e.clientY - py) * 0.25))))
  }

  // Project a sky direction into the view; null if behind the viewer
  const a = angles(aim), r = vec(a.az + 90, 0), u = vec(a.az, a.alt + 90)
  const project = (d) => {
    const z = dot(d, aim)
    return z < 0.35 ? null : [200 + (dot(d, r) / z) * 240, 200 - (dot(d, u) / z) * 240]
  }

  const t = objects.find((o) => o.name === target)
  const dAz = ((t.az - a.az + 540) % 360) - 180, dAlt = t.alt - a.alt
  const locked = dot(vec(t.az, t.alt), aim) >= Math.cos((5 * Math.PI) / 180)
  const arrow = (Math.atan2(dAz * Math.cos((t.alt * Math.PI) / 180), dAlt) * 180) / Math.PI
  useEffect(() => {
    if (locked && !wasLocked.current) navigator.vibrate?.(30)
    wasLocked.current = locked
  }, [locked])
  const color = locked ? '#34d399' : '#E8ECF5'

  return (
    <div role="dialog" aria-label="Sky pointer" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#05070E] p-4">
      <div className="flex gap-2 overflow-x-auto">
        <button className="btn" onClick={onClose}>Close</button>
        {objects.map((o) => <button key={o.name} className={o.name === target ? 'btn-solid' : 'btn'} onClick={() => onTarget(o.name)}>{o.name}</button>)}
      </div>
      <svg viewBox="0 0 400 400" className="mx-auto my-auto w-full max-w-lg cursor-grab touch-none select-none"
        onPointerDown={(e) => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={move} onPointerUp={() => (drag.current = null)}>
        {Array.from({ length: 72 }, (_, i) => project(vec(i * 5, 0))).map((p, i) => p && <circle key={i} cx={p[0]} cy={p[1]} r="1.5" fill="#64748b" />)}
        {['N', 'E', 'S', 'W'].map((n, i) => { const p = project(vec(i * 90, 0)); return p && <text key={n} x={p[0]} y={p[1] + 20} fill="#94a3b8" textAnchor="middle">{n}</text> })}
        {objects.map((o) => { const p = project(vec(o.az, o.alt)); return p && (
          <g key={o.name} fill={o.name === target ? color : '#94a3b8'} onClick={() => onTarget(o.name)}>
            <circle cx={p[0]} cy={p[1]} r={o.name === 'Moon' ? 10 : 5} /><text x={p[0]} y={p[1] - 16} textAnchor="middle" fontSize="13">{o.name}</text>
          </g>) })}
        <circle cx="200" cy="200" r="42" fill="none" stroke={color} strokeWidth={locked ? 5 : 1.5} />
        {!locked && <path d="M200 128l12 22h-24z" fill={color} transform={`rotate(${arrow} 200 200)`} />}
      </svg>
      <div className="space-y-2 text-center">
        <p className="serif text-3xl" style={{ color }}>
          {locked ? `Locked on ${target}` : `Turn ${Math.abs(Math.round(dAz))}° ${dAz > 0 ? 'right' : 'left'}, tilt ${Math.abs(Math.round(dAlt))}° ${dAlt > 0 ? 'up' : 'down'}`}
        </p>
        <p className="text-sm text-slate-400">{t.alt < 0 ? `${target} is below the horizon right now.` : `${target} is ${compass(t.az)}, ${Math.round(t.alt)}° up.`} {note}</p>
        {mode !== 'live' && <button className="btn-solid" onClick={enable}>Enable live sky pointer</button>}
      </div>
    </div>
  )
}
