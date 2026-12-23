// POST /api/briefing: KV-cached Groq proxy. The API key never reaches the client.
const MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b']
const SYSTEM = 'You are a friendly stargazing guide. In under 60 words of plain English with no jargon or markdown, say what to look at tonight between 8 PM and 11 PM and whether it is worth it. Only use the data given. alt below 10 means hard or impossible to see. Turn azimuth into compass directions. Mercury is only worth mentioning if clearly above the horizon.'
const json = (body, status = 200) => Response.json(body, { status })

export async function onRequestPost({ request, env }) {
  let body
  try {
    const raw = await request.text()
    if (raw.length > 6000) return json({ error: 'too large' }, 413)
    body = JSON.parse(raw)
  } catch { return json({ error: 'bad json' }, 400) }
  const { lat, lng, date, weather, celestialObjects } = body ?? {}
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !weather || !Array.isArray(celestialObjects))
    return json({ error: 'bad input' }, 400)

  const key = `briefing_${(+lat).toFixed(1)}_${(+lng).toFixed(1)}_${date}`
  const hit = await env.SKY_CACHE?.get(key, 'json')
  if (hit) return json(hit)
  if (!env.GROQ_API_KEY) return json({ error: 'not configured' }, 503)

  for (const model of MODELS) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model, max_completion_tokens: 1000,
          ...(model.startsWith('openai/') ? { reasoning_effort: 'low', include_reasoning: false } : { reasoning_format: 'hidden' }),
          messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: JSON.stringify({ date, weather, celestialObjects }) }],
        }),
      })
      if (!r.ok) continue
      const verdict = (await r.json()).choices?.[0]?.message?.content?.trim()
      if (!verdict) continue
      const result = { verdict, model }
      await env.SKY_CACHE?.put(key, JSON.stringify(result), { expirationTtl: 21600 })
      return json(result)
    } catch { /* try the next model */ }
  }
  return json({ error: 'all models failed' }, 502)
}
