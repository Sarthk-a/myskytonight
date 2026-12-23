# Tonight's Sky
## Snapshot
React/Vite + Tailwind, `astronomy-engine`, Open-Meteo, Groq, Cloudflare Pages + Functions + `SKY_CACHE` KV. No auth or database. Simple, dark-first (#05070E), answer not spreadsheet.

## File map
- src/App.jsx: state and composition
- src/index.css: theme, glass and Night Vision veil
- src/components/{TopBar,Hero,PlanetGrid,MoonIcon}.jsx: city picker, score and verdict, object cards, moon phase
- src/components/SkyPointer.jsx: pointer modal, sky dome, iOS permission
- src/lib/pointer.js: gyro math and sensor listener
- src/lib/sky.js: celestial math and the 8-11 PM window
- src/lib/weather.js: Open-Meteo forecast and city search
- src/lib/briefing.js: score, fallback text, 6 h client cache
- src/lib/share.js: share card
- src/lib/storage.js: localStorage (ts_place, ts_favs, ts_night, ts_brief_*)
- functions/api/briefing.js: Groq proxy and KV cache
- wrangler.toml: KV binding and secret notes

## Editing rules
- Read only the files relevant to the change. Do not scan or rewrite the codebase.
- Make minimal, surgical diffs. Do not refactor working layouts, styles or unrelated components unless asked.
- Frontend tasks never touch functions/api/briefing.js, wrangler.toml or KV cache logic.
- Keep localStorage keys and the iOS DeviceOrientationEvent permission logic unchanged unless asked.

## Commands
- `npm run dev` (frontend only, uses fallback summary)
- `npm run build`
- `npx wrangler pages dev` (after build; runs the Function)
