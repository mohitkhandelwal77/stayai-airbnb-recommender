# StayAI: describe the trip, get the stay

> Say your trip in one sentence. StayAI turns it into filters, ranks stays with rules you can read, and uses AI only to explain why each one fits.

**Live demo:** https://stayai-hotel-recommender.vercel.app/
**38-second film:** [assets/stayai-ad.mp4](assets/stayai-ad.mp4) · **PRD:** [PDF](assets/StayAI-PRD.pdf) · [markdown](docs/PRD.md)
**Built by** [Mohit Khandelwal](https://www.linkedin.com/in/mohitkhandelwal-analytics/)

---

## The problem

Planning a group trip means turning one sentence ("6 of us, Goa, 3 nights, a pool near the beach, ₹5,000 a night") into ten filters, then scanning results that never say why they fit or how close a near-miss was.

## What StayAI does

1. **Speak or type the trip.** One sentence, in plain words.
2. **Confirm.** Your words become editable chips: guests, place, nights, budget, must-haves. Anything the data can't answer is flagged, not silently dropped.
3. **Get a ranked shortlist.** Each stay has a match score, a "why it fits" sentence, 3 things to consider and photos.
4. **See the gaps.** Close calls show the exact gap ("₹200 over budget"). Places outside the 7 covered destinations are flagged up front instead of being swapped for random results.
5. **Plan getting there.** A map, plus flight, car and bike times from where you are, labelled as estimates.

## Product decisions I made

| Decision | Why |
|---|---|
| **Rules rank, AI explains** | Ranking is plain code, so the same trip always gives the same order with readable reasons. The AI can't move a result. |
| **AI output is validated** | A check in code rejects digits that aren't in the facts the model was given, and known amenities the listing doesn't have. Rule-written text is shown instead. It reduces made-up claims but can't catch every one. |
| **No invented data** | No fake reviews, ratings, availability or prices. The footer says these are sample listings. |
| **Show near-misses** | "Everything except price: ₹200 over" is more useful than "0 results". |
| **Film over walkthrough** | Cohort feedback said the 38-second film explained the product faster than an interactive walkthrough, so the film now sits under the hero. |

## How it works

```
sentence ─► parser (engine.js) ─► editable chips ─► hard filters + score ─► ranked list + close calls
                                                                  │
                                       listing facts only ─► AI (api/explain.js) ─► validator (ai.js) ─► "why it fits" / fallback text
```

- **Front end:** static HTML, CSS and JavaScript, no build step. Voice input uses the browser's Web Speech API.
- **Back end:** one Vercel serverless function, [api/explain.js](api/explain.js). It works with Groq, xAI or Anthropic, chosen by whichever key is set in Vercel's environment variables. Keys are never in the code.
- **Data:** [data.js](data.js) holds 50 sample listings across Goa, Bangalore, Coorg, Jaipur, Udaipur, Manali and Kerala (45 neighbourhoods): 12 seed listings plus 38 generated in the same schema ([docs/gen-data.js](docs/gen-data.js)).
- **Maps and travel:** area-level coordinates from OpenStreetMap ([coords.js](coords.js)) and travel-time estimates ([travel.js](travel.js)).
- **Film:** rendered frame by frame in the browser (canvas + WebCodecs) from the real engine's output, with a synthesized score and neural voice-over ([docs/ad/](docs/ad/)).

## Run it locally

Open `index.html` in Chrome or Edge. No install needed. Without an AI key, the app uses rule-written explanations.

To turn the AI on in a deployment, add one key in Vercel → Settings → Environment Variables and redeploy: `GROQ_API_KEY`, `XAI_API_KEY` or `ANTHROPIC_API_KEY`. `AI_MODEL` optionally overrides the model.

## Tests

| Command | What it checks |
|---|---|
| `node docs/run-e2e.js` | 111 end-to-end checks in a real browser (Edge or Chrome) |
| `node docs/live-e2e.js` | The same checks against the live site |
| `node docs/break.js` | Adversarial inputs to the parser and engine |
| `node docs/ai-test.js` | AI validator and endpoint guardrails |
| `node docs/travel-test.js` | Travel-time and distance logic |
| `node docs/mobile-check.js` | Phone-size layouts, no sideways scrolling |

## Limits (honest)

Demo build with sample listings and stock photography (Unsplash, Pexels). No booking, payments, live availability or dates. INR per night only. Voice input in Chrome and Edge, English.
