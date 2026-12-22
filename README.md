# StayAI: tell us your trip, we find the stay

Voice/text trip description → editable filters → ranked stays with reasons, a photo gallery per stay, and AI-written "why it fits" + "3 things to consider".

- **Live:** https://stayai-hotel-recommender.vercel.app/
- **Data:** fictional sample dataset in `data.js`: the 12 stays you provided (unchanged, `source: "provided"`) plus 38 generated fictional stays in the same schema (`source: "generated"`) across 7 destinations (Goa, Bangalore, Coorg, Jaipur, Udaipur, Manali, Kerala). Rebuild with `node docs/gen-data.js`. No ratings, reviews or availability exist anywhere.
- **Why not Kaggle:** Kaggle downloads need a logged-in account and API token, and tokens must never be pasted into chat or committed. Generated data in your exact schema was the safe route; a real Kaggle/Inside Airbnb CSV can be mapped to the same 10 fields later.
- **Maps:** area-centre coordinates come from OpenStreetMap geocoding (`coords.js`), never exact addresses.
- **Travel times:** real road distance and driving time from the public OSRM router (only a position rounded to ~1 km is sent, only after you tap Use my location). Flight and bike times are labelled estimates (`travel.js`).
- **Tests:** `node docs/break.js`, `docs/eval.js`, `docs/ai-test.js`, `docs/travel-test.js`, `docs/run-e2e.js` (UI), `docs/mobile-check.js` (phone emulation), `docs/live-e2e.js` (deployed site).
- **Matching** (`engine.js`) is plain code: hard filters, then a score. Same input, same order.
- **AI** (`api/explain.js`, `ai.js`) only writes the explanations. Output is validated; if the AI is off or fails, rule-written text is shown.

## Enable the AI (optional)
In Vercel → Project → Settings → Environment Variables add ONE key, then redeploy (type it in the dashboard; never commit it):
- `GROQ_API_KEY` (free tier, console.groq.com), default model `llama-3.3-70b-versatile`
- `XAI_API_KEY` (xAI Grok), default model `grok-3-mini`
- `ANTHROPIC_API_KEY` (Claude), default model `claude-haiku-5-5`

Optional `AI_MODEL` overrides the model name. Without a key the app still works fully (rule-written text).

## Tests (no network or key needed)
`node docs/eval.js` · `node docs/break.js` (adversarial parser/engine) · `node docs/ai-test.js` (AI guardrails + endpoint) · `node docs/run-e2e.js` (real browser, needs Edge/Chrome)
