/* StayAI explanations: "why this fits" + "3 things to consider".
   local()    -> deterministic text built only from listing fields + the user's filters (always works, also the fallback)
   validate() -> guardrail applied to AI output (client AND server): exactly 3 considerations, length caps,
                 every number must come from the supplied facts, no known amenity claimed that the listing lacks, no ratings or reviews.
   explain()  -> asks /api/explain (an LLM, key kept server-side). Any failure => caller keeps local() text. */
(function (root) {
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const KEYWORDS = { pool: 'Swimming Pool', beach: 'Beach Nearby', wifi: 'WiFi', 'wi-fi': 'WiFi', kitchen: 'Kitchen', parking: 'Parking',
    garden: 'Garden', balcony: 'Balcony', workspace: 'Workspace', lake: 'Lake View', mountain: 'Mountain View' };
  const NEGATION = /\b(no|not|lacks?|missing|without|unlisted|confirm|check|ask)\b|n't\b/i;
  // Things no listing in our data records, so stating one as fact is always invented.
  const NEVER_LISTED = /\b(saunas?|jacuzzis?|hot tubs?|gyms?|fitness|spas?|steam rooms?|air[- ]?condition\w*|a\/c|smoking rooms?|bars?|party spaces?|breakfasts?|restaurants?|room service|housekeeping|butler|private chef|fireplaces?|bonfires?|barbecues?|bbq|washing machines?|laundry|tvs?|televisions?|rated|ratings?|reviews?|reviewed|stars?|superhosts?)\b/i;

  function facts(rec, prefs) {
    const s = rec.s, over = rec.over || 0;
    return { id: s.id, name: s.name, area: s.area, destination: s.destination, stay_type: s.stay_type,
      nightly_price_inr: s.nightly_price_inr, capacity: s.capacity, amenities: s.amenities,
      pet_friendly: s.pet_friendly, family_friendly: s.family_friendly,
      budget_per_night_inr: prefs.budget || null, over_budget_by_inr: over || null,
      under_budget_by_inr: prefs.budget && !over ? prefs.budget - s.nightly_price_inr : null,
      guests: prefs.guests || null, nights: prefs.nights || null, total_inr: rec.total || null, per_person_inr: rec.perPerson || null,
      missing: [...(rec.block || []), ...(rec.miss || [])], not_in_our_data: prefs.unsupported || [] };
  }

  function local(rec, prefs) {
    const s = rec.s, f = facts(rec, prefs), bits = [];
    if (prefs.guests) bits.push(`sleeps ${s.capacity} for your group of ${prefs.guests}`);
    if (prefs.area && s.area === prefs.area) bits.push(`is in ${s.area}`);
    const asked = [...(prefs.must || []), ...(prefs.amenities || [])].filter(a => s.amenities.includes(a));
    if (asked.length) bits.push(`has ${asked.join(' and ')}`);
    if (prefs.stayType && s.stay_type === prefs.stayType) bits.push(`is a ${s.stay_type} as you wanted`);
    if (prefs.pets && s.pet_friendly) bits.push('allows pets');
    if (prefs.family && s.family_friendly) bits.push('is family-friendly');
    let price = `at ${inr(s.nightly_price_inr)} a night`;
    if (f.under_budget_by_inr > 0) price += `, ${inr(f.under_budget_by_inr)} under your budget`;
    if (f.over_budget_by_inr) price += `, ${inr(f.over_budget_by_inr)} over your budget`;
    const why = bits.length ? `${s.name} ${bits.join(', ')}, ${price}.` : `${s.name} is a ${s.stay_type} in ${s.area}, ${price}.`;

    const c = [];
    if (prefs.pets && s.pet_friendly) c.push(`It is listed as pet-friendly, but pet rules and any pet fees aren't in our data. Confirm with the host.`);
    if (prefs.pets && !s.pet_friendly) c.unshift(`This stay does not allow pets, so you would need pet care elsewhere.`);
    if (f.not_in_our_data.length) c.push(`You asked for ${f.not_in_our_data.join(', ')}, which this listing doesn't list. Confirm with the host.`);
    for (const m of f.missing.slice(0, 2)) if (!/over your budget/.test(m)) c.push(m.endsWith('.') ? m : m + '.');
    if (f.over_budget_by_inr) c.push(`It is ${inr(f.over_budget_by_inr)} a night over your budget${prefs.nights ? `, about ${inr(f.over_budget_by_inr * prefs.nights)} more over ${prefs.nights} nights` : ''}.`);
    else if (f.under_budget_by_inr != null && f.under_budget_by_inr < prefs.budget * 0.1) c.push(`Only ${inr(f.under_budget_by_inr)} a night under budget, and taxes or fees aren't in our data.`);
    if (prefs.guests && s.capacity === prefs.guests) c.push(`It sleeps exactly ${s.capacity}, so there is no room for an extra guest.`);
    if (prefs.guests >= 4 && !s.amenities.includes('Parking')) c.push(`Parking isn't listed, so plan how your group of ${prefs.guests} will get around.`);
    if (prefs.nights >= 3 && !s.amenities.includes('Kitchen')) c.push(`No kitchen is listed, so plan to eat out for ${prefs.nights} nights.`);
    if (prefs.guests >= 3) c.push(`Bedroom and bed layout isn't in our data. Ask the host how ${prefs.guests} guests will sleep.`);
    if (f.per_person_inr) c.push(`Works out to about ${inr(f.per_person_inr)} per person for ${prefs.nights} nights, before any fees.`);
    c.push(`Availability and the final price aren't in our sample data, so confirm both before booking.`);
    const uniq = [...new Set(c)];
    return { why, consider: uniq.slice(0, 3), source: 'rules' };
  }

  function allowedNumbers(f) {
    const set = new Set();
    JSON.stringify(f).replace(/\d+/g, n => { set.add(String(+n)); return n; });
    ['1', '2', '3'].forEach(n => set.add(n));
    return set;
  }

  // Returns the first claim the facts don't support, or null. Checked sentence by sentence, so "Not far. It has a garden." can't hide behind "not".
  // It knows the words above, not every possible claim.
  function unsupportedClaim(text, f) {
    let t = text.replace(/\u2019/g, "'");
    for (const own of [f.name, f.area, f.stay_type]) if (own) t = t.split(own).join(' '); // "Sunset Beach House" is a name, not a beach claim
    for (const s of t.split(/[.;!?]\s+/)) {
      if (NEGATION.test(s)) continue;
      const m = s.match(NEVER_LISTED);
      if (m) return m[0];
      for (const [kw, label] of Object.entries(KEYWORDS)) if (new RegExp('\\b' + kw, 'i').test(s) && !f.amenities.includes(label)) return label;
    }
    return null;
  }

  function validate(item, f) {
    if (!item || typeof item.why !== 'string' || !Array.isArray(item.consider) || item.consider.length !== 3) return false;
    const texts = [item.why, ...item.consider];
    if (texts.some(t => typeof t !== 'string' || !t.trim() || t.length > 220)) return false;
    if (item.why.length > 260) return false;
    const allowed = allowedNumbers(f);
    for (const t of texts) {
      for (const n of (t.replace(/,/g, '').match(/\d+/g) || [])) if (!allowed.has(String(+n))) return false;
      if (unsupportedClaim(t, f)) return false;
    }
    return true;
  }

  async function explain(recs, prefs, endpoint) {
    const stays = recs.slice(0, 6).map(r => facts(r, prefs));
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(endpoint || 'api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ prefs: { guests: prefs.guests, nights: prefs.nights, budget: prefs.budget, area: prefs.area, stayType: prefs.stayType,
          must: prefs.must, preferred: prefs.amenities, pets: prefs.pets, family: prefs.family, unsupported: prefs.unsupported }, stays }) });
      if (!res.ok) return {};
      const data = await res.json(), out = {};
      for (const it of data.items || []) { const f = stays.find(x => x.id === it.id); if (f && validate(it, f)) out[it.id] = { why: it.why, consider: it.consider, source: 'ai' }; }
      return out;
    } catch (e) { return {}; } finally { clearTimeout(timer); }
  }

  const api = { facts, local, validate, unsupportedClaim, explain, allowedNumbers };
  if (typeof module !== 'undefined') module.exports = api; else root.StayAI = api;
})(this);
