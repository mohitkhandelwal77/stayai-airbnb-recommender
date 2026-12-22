# StayAI: tell us your trip, we find the stay

Voice/text trip description → editable filters → ranked stays with reasons, a photo gallery per stay, and AI-written "why it fits" + "3 things to consider".

- **Live:** https://stayai-hotel-recommender.vercel.app/
- **Data:** fictional sample dataset of 12 stays (`data.js`). Nothing is invented: no ratings, reviews or availability.
- **Matching** (`engine.js`) is plain code: hard filters, then a score. Same input, same order.
- **AI** (`api/explain.js`, `ai.js`) only writes the explanations. Output is validated; if the AI is off or fails, rule-written text is shown.

## Enable the AI (optional)
In Vercel → Project → Settings → Environment Variables add `ANTHROPIC_API_KEY` (type it in the dashboard; never commit it), then redeploy. Optional: `AI_MODEL` to change the model. Without the key the app still works fully.

## Tests (no network or key needed)
`node docs/eval.js` · `node docs/break.js` (adversarial parser/engine) · `node docs/ai-test.js` (AI guardrails + endpoint) · `node docs/run-e2e.js` (real browser, needs Edge/Chrome)
