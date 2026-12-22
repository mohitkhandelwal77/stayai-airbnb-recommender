# StayAI: tell us your trip, we find the stay

Voice/text trip description → editable filters → ranked stays with reasons, a photo gallery per stay, and AI-written "why it fits" + "3 things to consider".

- **Live:** https://stayai-hotel-recommender.vercel.app/
- **Data:** fictional sample dataset of 12 stays (`data.js`). Nothing is invented: no ratings, reviews or availability.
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
