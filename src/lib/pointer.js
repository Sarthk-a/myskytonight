// Gyro math. World axes: x = East, y = North, z = Up.
const R = Math.PI / 180
export const vec = (az, alt) => [Math.cos(alt * R) * Math.sin(az * R), Math.cos(alt * R) * Math.cos(az * R), Math.sin(alt * R)]
export const angles = ([x, y, z]) => ({ az: (Math.atan2(x, y) / R + 360) % 360, alt: Math.asin(Math.max(-1, Math.min(1, z))) / R })
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

// Direction out of the BACK of the phone, from W3C ZXY Euler angles
export function aimVector(alpha, beta, gamma) {
  const a = alpha * R, b = beta * R, g = gamma * R
  const cA = Math.cos(a), sA = Math.sin(a), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g)
  return [-(cA * sG + cG * sA * sB), -(sA * sG - cA * cG * sB), -(Math.cos(b) * cG)]
}

// Low-pass on the 3D vector, so there is no 359° to 0° jump
export function smooth(prev, next, k = 0.15) {
  const v = prev.map((p, i) => p + (next[i] - p) * k)
  const n = Math.hypot(...v) || 1
  return v.map((x) => x / n)
}

// Subscribes to sensors; returns an unsubscribe function
export function listen(onVector) {
  let offset = null, v = null
  const handle = (e) => {
    if (e.alpha == null) return
    let alpha = e.alpha
    if (e.webkitCompassHeading != null) {
      // iOS alpha is relative: learn the compass offset while the phone is fairly flat
      const o = 360 - e.webkitCompassHeading - e.alpha
      if (Math.abs(e.beta) < 60 && Math.abs(e.gamma) < 45) offset = o
      alpha += offset ?? o
    } else if (!e.absolute) return
    const next = aimVector(alpha, e.beta, e.gamma)
    v = v ? smooth(v, next) : next
    onVector(v)
  }
  const events = ['deviceorientation', 'deviceorientationabsolute']
  events.forEach((n) => window.addEventListener(n, handle))
  return () => events.forEach((n) => window.removeEventListener(n, handle))
}
