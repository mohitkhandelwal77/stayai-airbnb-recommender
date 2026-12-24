# StayAI: PRD

**Owner:** Mohit Khandelwal · **Status:** V1 shipped (demo build) · **Live:** https://stayai-hotel-recommender.vercel.app/

## 1. Problem

Booking a stay for a group means translating one sentence ("6 of us, Goa, 3 nights, a pool near the beach, about ₹5,000 a night") into ten filters, then scanning dozens of results that never say *why* they fit or *how close* a near-miss is.

- **Who:** groups and families planning a short domestic trip in India, deciding together on a budget per night.
- **Core problem:** the traveller already knows what they want. The tool makes them re-express it as form fields, then hides the reasoning.
- **Evidence status:** hypothesis from my own trip planning and a peer review in my product cohort. No formal user research yet (see §9).

## 2. Goal and non-goals

**Goal:** one sentence in (spoken or typed), a short ranked shortlist out, with a readable reason for every result and the exact gap for every near-miss.

**Non-goals for V1:** booking or payments, live availability or dates, reviews and ratings, real inventory. The app says so instead of pretending.

## 3. Solution

| Step | What the user sees | Who decides |
|---|---|---|
| 1. Tell us | Mic or text box, with examples | User |
| 2. Confirm | Their words turned into editable chips (guests, place, nights, budget, must-haves); unsupported asks flagged, never silently dropped | User edits; rules parse |
| 3. Results | Ranked stays, a match score, "why it fits", "3 things to consider", close calls with the exact gap ("₹200 over budget"), map and travel time from where you are | Rules rank; AI explains |
| 4. Detail | Up to 8 photos with a lightbox, amenities, price, travel options | User |

## 4. Key product decisions

1. **Rules rank, AI explains (agency level 2: recommend).** Filtering and scoring are plain code, so the same trip always gives the same order and every point has a reason. The model only writes the explanation text and never changes the ranking.
2. **AI output is checked against the listing.** Every number the model writes in digits must appear in the listing or trip facts it was given, and known amenities the stay doesn't have are rejected. The check can't catch every made-up claim. If validation fails or the AI is off, the user sees rule-written text instead, never a blank.
3. **Show the gap, not just the hit.** A "close call" (fits everything except, say, ₹200 on price) is more useful than "0 results".
4. **Never drop what the user asked for.** Amenities the data can't answer (jacuzzi, gym) are shown as a warning. Places we don't cover (for example a city outside the 7 destinations) are named up front and nothing is guessed; the user picks one of the covered destinations instead.
5. **Honest about getting there.** Car times use a public road router (OSRM) once the user shares an approximate location; flight and bike times are labelled estimates. Bike is flagged as impractical for long trips.
6. **Film over walkthrough.** I first shipped an interactive scripted walkthrough, then replaced it with a 38-second film placed right under the hero, after cohort feedback that the film explained the product faster.

## 5. Ranking rules (engine.js)

- **Hard filters:** destination, capacity ≥ guests, price ≤ budget, must-haves present, pets allowed if asked.
- **Score (starts at 50, capped at 99):** fits guests (+10 when within 2 spare beds, otherwise +4), chosen area (+15), stay type (+8), each requested amenity (+10 met, −6 missed), pet-friendly or family-friendly when asked (+8), budget headroom (+8 to +14).
- **Ties:** broken by lower price. **Close calls:** sorted by number of gaps, then by how far over, then by score.

## 6. Worked example (from the live engine)

"Me and 5 friends to Goa for 3 nights. We want a pool near the beach, budget around ₹5,000 a night."
50 stays → 14 in Goa → 6 sleep 6 → **2 fit the budget**: Sea Breeze Villa (₹4,800, 88% match) and The Family Haven (₹4,500, 73%). Close call: Palm Grove Bungalow, everything except price (₹200 over). Travel from Bangalore to North Goa: flight about 3h 29m (recommended), car 11h 29m, bike 16h 37m, all labelled estimates.

## 7. AI design

- **Provider:** any one of Groq, xAI or Anthropic, chosen by which key is set in Vercel environment variables (never in code). Temperature 0.2, JSON output.
- **Input:** structured listing facts only, never the user's raw words, which removes the prompt-injection surface.
- **Guardrails:** validator (numbers, amenities, length, exactly 3 considerations), rule-written fallback, per-IP rate limit (20 calls per 10 minutes).
- **Next:** an LLM extractor for messy phrasing, whose JSON passes through the same validator, with the rule parser as fallback.

## 8. Success metrics (proposed, not yet measured)

- **North Star:** share of trip descriptions that reach a stay's detail view.
- **Funnel:** described → confirmed → results viewed → detail opened.
- **Guardrails:** share of parsed fields the user edits (parser accuracy proxy), zero-result rate, AI fallback rate.

## 9. Scope, data and limits

- **Data:** 50 sample listings across 7 destinations (Goa, Bangalore, Coorg, Jaipur, Udaipur, Manali, Kerala) and 45 neighbourhoods: 12 seed listings plus 38 generated in the same schema. Stock photography from Unsplash and Pexels. No reviews, ratings or availability exist anywhere in the data.
- **Limits:** INR per night only; nights, not dates; English voice input in Chrome and Edge; area-level map pins, not exact addresses.
- **Open questions:** validate the core problem with 5–8 group-trip planners; test whether the score or the "why" sentence drives the click; decide whether to connect real inventory.

## 10. Quality

111 automated end-to-end checks run in a real browser against both the local build and the live site, plus parser stress tests, AI guardrail tests, travel-time tests and a phone-size layout check.
