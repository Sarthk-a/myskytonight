export default function Hero({ score, verdict, ai, weather, onShare }) {
  const word = score == null ? 'Sky score unavailable' : score >= 70 ? 'Go look up' : score >= 40 ? 'Worth a glance' : 'Poor night'
  return (
    <section className="glass p-6">
      <div className="flex items-end gap-4">
        <span className="serif text-9xl leading-none">{score ?? '–'}</span>
        <span className="pb-3 text-lg text-slate-300">{word}</span>
      </div>
      <p className="serif mt-5 text-2xl leading-snug">{verdict}</p>
      <p className="mt-4 text-sm text-slate-400">
        {weather?.cloud != null ? `${weather.cloud}% cloud, ${weather.temp}°C, ${weather.humidity}% humidity, ${weather.visibility == null ? 'visibility unknown' : `${Math.round(weather.visibility / 1000)} km visibility`}` : 'Waiting for weather'}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-slate-500">{ai ? 'AI briefing for 8–11 PM' : 'Quick summary for 8–11 PM'}</span>
        <button className="btn" onClick={onShare}>Share tonight’s sky</button>
      </div>
    </section>
  )
}
