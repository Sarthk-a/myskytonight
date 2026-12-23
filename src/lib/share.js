// Draws a 1080x1920 story card, then shares it or downloads it
export async function shareCard({ place, day, score, verdict, names }) {
  await document.fonts.ready
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 })
  const x = c.getContext('2d')
  x.fillStyle = '#05070E'; x.fillRect(0, 0, 1080, 1920)
  x.fillStyle = '#E8ECF5'
  for (let i = 0; i < 90; i++) x.fillRect((i * 397) % 1080, (i * 733) % 1920, 3, 3)
  const text = (t, y, size, serif) => { x.font = `${size}px ${serif ? "'Instrument Serif', serif" : "'Instrument Sans', sans-serif"}`; x.fillText(t, 90, y, 900) }
  text('Tonight’s Sky', 220, 90, true)
  text(`${place}, ${day}`, 300, 40)
  text(score == null ? '–' : String(score), 720, 360, true)
  text('sky score out of 100', 800, 40)
  x.font = "58px 'Instrument Serif', serif"
  let line = '', y = 960
  for (const w of verdict.split(/\s+/)) {
    if (x.measureText(`${line} ${w}`).width > 900) { x.fillText(line, 90, y); line = w; y += 76; if (y > 1640) { line += '…'; break } }
    else line = line ? `${line} ${w}` : w
  }
  x.fillText(line, 90, y)
  text(names.join(', '), 1780, 40)
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'))
  const file = new File([blob], 'tonights-sky.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {})
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
