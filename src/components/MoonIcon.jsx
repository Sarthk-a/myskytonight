// phase: 0 new, 90 first quarter, 180 full. Mirrored south of the equator.
export default function MoonIcon({ phase, south }) {
  const k = Math.cos((phase * Math.PI) / 180), waxing = phase < 180
  const d = `M0-10A10 10 0 0 ${waxing ? 1 : 0} 0 10A${10 * Math.abs(k)} 10 0 0 ${(k > 0) === waxing ? 0 : 1} 0-10Z`
  return (
    <svg viewBox="-11 -11 22 22" className="h-9 w-9" role="img" aria-label="Moon phase" style={{ transform: south ? 'scaleX(-1)' : undefined }}>
      <circle r="10" fill="#1d2436" /><path d={d} fill="#E8ECF5" />
    </svg>
  )
}
