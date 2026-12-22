# StayAI: voice-to-stay recommender (PRD, V1)

**Problem.** Group trip planners spend 30+ minutes ticking filters across many listings; the things they actually care about ("6 of us, 3 days, pool, near the beach, ₹5k/night") are said in one breath. [Guessing: no user research done yet; this is a class prototype.]

**Feature.** Speak or type the trip once → the app extracts structured preferences → the user confirms/edits → ranked stays with a plain-language reason for every result.

**Agency level: 2 (Recommend).** The AI ranks and explains; the user confirms filters and decides. Nothing is booked or sent on their behalf.

## Inputs / outputs
| Input (spoken) | Field | Rule |
|---|---|---|
| "Goa", "Coorg", area names | destination, area | hard filter / soft boost |
| "6 of us", "me and 5 friends" | guests (friends + 1) | hard: capacity ≥ guests |
| "3 days / weekend" | nights | total = nightly × nights |
| "5000 per night", "total 60000", "5k each" | budget per night | hard: price ≤ budget; slightly over → separate "Just over budget" list |
| pool, beach, kitchen, pets, family… | amenities | soft: +10 each met, −6 each missed |
| smoking, jacuzzi, sauna, gym… | **unsupported** | never silently dropped: shown as a warning (the dataset has no such field) |

## Deterministic vs generative
Matching, scoring and budget maths are code (engine.js), so identical input → identical ranking, with reasons. Speech-to-text is the browser's. V1 extraction is rule-based (no key, no cost, works offline in a demo). **Next:** an LLM extractor for messy phrasing, whose JSON is validated by the same code, with the rule parser as fallback.

## Screens
1 Speak (mic + editable transcript + examples) → 2 Confirm (editable chips, unsupported-amenity warning) → 3 Results (ranked cards, reasons ✓/✕, per-person cost, near-miss list) + detail dialog.

## Success metrics (proposed)
North Star: % of voice searches reaching a detail view. Guardrails: % of queries where the user edits a parsed field (parser accuracy proxy), zero-result rate.

## Known limits
14 fictional listings, INR per night. No availability/dates (only "nights"). No booking. English (en-IN) voice only. Rule parser misses unusual phrasing; the confirm screen is the safety net.
