/* StayAI engine: parse (speech text -> structured prefs) + match (deterministic rules + readable reasons).
   Rules live in code, never in a model: the same input always gives the same ranking. */
(function (root) {
  const WORDS = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12 };
  const num = s => { s = String(s).toLowerCase().replace(/,/g, ''); return WORDS[s] || (isNaN(+s) ? null : +s); };
  const NUMW = '(\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';

  const AMEN = { // label in dataset -> spoken synonyms
    'Swimming Pool': ['pool','swimming'], 'Beach Nearby': ['beach'], 'WiFi': ['wifi','wi-fi','internet'],
    'Kitchen': ['kitchen','cook'], 'Parking': ['parking','car park'], 'Garden': ['garden','lawn'],
    'Balcony': ['balcony'], 'Workspace': ['workspace','work desk','work from'], 'Lake View': ['lake'],
    'Mountain View': ['mountain','hill view']
  };
  const UNSUPPORTED = { // asked for, but our data has no such field
    'Smoking room': ['smoking','smoke','smoker'], 'Jacuzzi': ['jacuzzi','hot tub'], 'Sauna': ['sauna','steam room'],
    'Gym': ['gym'], 'Air conditioning': ['air condition',' ac ','a/c'], 'Bar / party space': ['party','bar ']
  };
  // Places a traveller may name that are NOT in our data. Used only to flag "we don't cover that" (never to recommend).
const OTHER_PLACES = ['jodhpur','jaisalmer','pushkar','new delhi','delhi','mumbai','pune','kolkata','chennai','hyderabad','ahmedabad','shimla','kasol','rishikesh','haridwar','dehradun','mussoorie','nainital','leh','ladakh','srinagar','kashmir','darjeeling','gangtok','sikkim','shillong','varanasi','agra','amritsar','chandigarh','alappuzha','kochi','cochin','wayanad','kovalam','varkala','ooty','kodaikanal','pondicherry','puducherry','mysore','mysuru','hampi','gokarna','chikmagalur','chikkamagaluru','coimbatore','madurai','andaman','lakshadweep','bali','dubai','singapore','bangkok','phuket','london','paris','maldives','thailand','nepal','kathmandu','sri lanka','colombo','tokyo','new york','kutch','lonavala','mahabaleshwar','alibaug','nashik','mount abu','khajuraho','bhopal','indore','ranthambore','jim corbett','gulmarg','pahalgam','spiti','dharamshala','mcleodganj','kullu','auli','rameswaram','tirupati','visakhapatnam','vizag','bhubaneswar','puri','konark','jaipur city','ranikhet','almora','lansdowne','kanyakumari','mahabalipuram','hubli','mangalore','mangaluru','udupi','murudeshwar','belgaum','belagavi','dandeli'];
const TYPES = ['Villa','Apartment','Beach House','Studio','Cottage','Homestay','Bungalow'];

  function parse(text, data) {
    text = String(text || '').slice(0, 2000);
    const t = ' ' + text.toLowerCase().replace(/[.!?;:]/g, ' ').replace(/,(?!\d{3})/g, ' , ') + ' ';
    // a term only counts if it is not negated just before it ("no smoking", "don't have pets", "without a pool")
    const has = syn => syn.some(w => { let i = t.indexOf(w); while (i !== -1) { const pre = t.slice(Math.max(0, i - 24), i); if (!/\b(no|not|without|don'?t|dont|never|nothing|skip|zero)\b[^.,;!?]{0,14}$/.test(pre)) return true; i = t.indexOf(w, i + 1); } return false; });
    const dests = [...new Set(data.properties.map(p => p.destination))];
    const areas = [...new Set(data.properties.map(p => p.area))];
    const p = { destination: null, area: null, guests: null, nights: null, budget: null, budgetKind: null,
      amenities: [], must: [], unsupported: [], stayType: null, pets: false, family: false, notes: [] };

    const wb = w => new RegExp('\\b' + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
    const named = dests.filter(d => wb(d).test(t) || (d === 'Bangalore' && t.includes('bengaluru')));
    p.destination = named.length === 1 ? named[0] : null;
    if (!named.length && /\bkodagu\b/.test(t)) p.destination = 'Coorg';
    p.requestedPlace = null;
    if (!p.destination && !named.length) {
      const hit = OTHER_PLACES.filter(pl => new RegExp('\\b' + pl + '\\b').test(t)).sort((a, b) => b.length - a.length)[0];
      if (hit) p.requestedPlace = hit.replace(/\b\w/g, c => c.toUpperCase());
      else { // unknown capitalised place after "to / in / visit" in the original text
        const m2 = text.match(/\b(?:to|in|at|visit(?:ing)?|near|around)\s+([A-Z][a-z]{3,}(?:\s[A-Z][a-z]+)?)/);
        const stop = /^(Next|This|Last|Hotel|Villa|Hi|Hello|Please|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|India|North|South|East|West)\b/;
        if (m2 && !stop.test(m2[1])) p.requestedPlace = m2[1];
      }
    }
    if (named.length > 1) p.notes.push('You mentioned more than one destination (' + named.join(', ') + '), so please pick one');
    p.area = areas.slice().sort((a, b) => b.length - a.length).find(a => wb(a).test(t)) || null;
    if (p.area && !p.destination) p.destination = data.properties.find(x => x.area === p.area).destination;
    if (p.destination) p.requestedPlace = null;

    // guests: "6 people", "we are 6", "me and 5 friends" (+1), "with my 5 friends"
    let m;
    if ((m = t.match(new RegExp(NUMW + '\\s+(friends|buddies|colleagues|cousins)'))) ) p.guests = num(m[1]) + 1;
    if (!p.guests && (m = t.match(new RegExp(NUMW + '\\s*(people|persons|guests|pax|adults|of us|members)')))) p.guests = num(m[1]);
    if (!p.guests && (m = t.match(new RegExp('we (?:are|\'re)\\s+' + NUMW)))) p.guests = num(m[1]);
    if (!p.guests && (m = t.match(new RegExp('group of\\s+' + NUMW)))) p.guests = num(m[1]);
    if (!p.guests && (m = t.match(/\bfor\s+(\d{1,2})\b(?!\s*(?:nights?|days?|weeks?|k\b|,\d))/))) p.guests = +m[1];
    if (!p.guests && (m = t.match(new RegExp('family of\\s+' + NUMW)))) p.guests = num(m[1]);
    if (!p.guests && (m = t.match(new RegExp(NUMW + '[- ]member')))) p.guests = num(m[1]);
    if (!p.guests && /\b(couple|honeymoon|me and my (wife|husband|partner|girlfriend|boyfriend|spouse|friend)|my (wife|husband|partner) and i)\b/.test(t)) p.guests = 2;
    if (!p.guests && /\b(solo|alone|by myself|just me|only me)\b/.test(t)) p.guests = 1;

    if ((m = t.match(new RegExp(NUMW + '\\s*(?:-)?\\s*weeks?')))) p.nights = num(m[1]) * 7;
    else if (/\b(a|one) week\b/.test(t)) p.nights = 7;
    else if ((m = t.match(new RegExp(NUMW + '\\s*(?:-)?\\s*(nights?|days?)')))) {
      p.nights = num(m[1]);
    } else if (/weekend/.test(t)) p.nights = 2;

    // budget: "budget of 5000", "under 5k", "5000 per night", "total 60000"
    const money = t.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|l)?\b/g) || [];
    const bm = t.match(/(?:budget|under|below|within|max(?:imum)?|up to|upto|around|about|₹|rs\.?|inr)\s*(?:of|is|:)?\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|l)?/);
    if (bm) {
      let v = parseFloat(bm[1].replace(/,/g, ''));
      const u = bm[2]; if (u === 'k' || u === 'thousand') v *= 1000; if (u === 'lakh' || u === 'l') v *= 100000;
      if (v >= 500) { p.budget = v; }
    }
    if (p.budget) {
      const after = t.slice(t.indexOf(bm[0]), t.indexOf(bm[0]) + 80);
      p.budgetKind = /\b(total|overall|in all|altogether)\b/.test(after) || /total budget/.test(t) ? 'total'
        : /\bper person\b|\beach\b|\bper head\b/.test(after) ? 'person' : 'night';
      if (p.budgetKind === 'person') { p.budget = p.budget * (p.guests || 1) / (p.nights || 1); p.budgetKind = 'night'; p.notes.push('Per-person budget converted to a per-night group budget'); }
      else if (p.budgetKind === 'total' && p.nights) { p.budget = Math.round(p.budget / p.nights); p.budgetKind = 'night'; p.notes.push('Total budget divided by nights'); }
    }

    for (const [label, syn] of Object.entries(AMEN)) if (has(syn)) p.amenities.push(label);
    for (const [label, syn] of Object.entries(UNSUPPORTED)) if (has(syn)) p.unsupported.push(label);
    p.stayType = TYPES.find(x => t.includes(x.toLowerCase())) || (t.includes('house') ? 'Beach House' : null);
    p.pets = has([' pet ', ' pets ', ' dog ', ' dogs ', ' cat ', ' cats ', ' puppy ']);
    p.family = has([' family ', ' kids ', ' children ', ' child ', ' parents ', ' elderly ', ' toddler ', ' baby ']);
    return p;
  }

  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

  function match(prefs, data) {
    const all = data.properties;
    if (prefs.requestedPlace && !prefs.destination) { // a place we do not cover: recommend nothing, say so
      return { ranked: [], nearMiss: [], excluded: all.map(s => ({ s, reason: 'Different destination' })), blocked: [], alternatives: [], unsupported: prefs.unsupported || [], noCoverage: prefs.requestedPlace };
    }
    const out = { ranked: [], nearMiss: [], excluded: [], blocked: [] };
    for (const s of all) {
      const why = [], miss = [], block = [];
      if (prefs.destination && s.destination !== prefs.destination) { out.excluded.push({ s, reason: 'Different destination' }); continue; }
      if (prefs.guests && s.capacity < prefs.guests) { out.excluded.push({ s, reason: `Sleeps ${s.capacity}, you need ${prefs.guests}` }); continue; }
      let score = 50;
      for (const a of prefs.must || []) if (!s.amenities.includes(a)) block.push(`Missing must-have: ${a}`);
      if (prefs.pets && !s.pet_friendly) block.push('Not pet friendly');
      if (prefs.family && !s.family_friendly) block.push('Not family friendly');
      if (prefs.guests) { why.push(`Fits ${prefs.guests} guests (sleeps ${s.capacity})`); score += s.capacity - prefs.guests <= 2 ? 10 : 4; }
      if (prefs.area) { if (s.area === prefs.area) { score += 15; why.push(`In your chosen area, ${s.area}`); } else miss.push(`Not in ${prefs.area} (it's in ${s.area})`); }
      if (prefs.stayType) { if (s.stay_type === prefs.stayType) { score += 8; why.push(`${s.stay_type}, as asked`); } else miss.push(`It's a ${s.stay_type}, not a ${prefs.stayType}`); }
      for (const a of prefs.must || []) if (s.amenities.includes(a)) { score += 10; why.push(a + ' (must-have)'); }
      for (const a of prefs.amenities) { if (s.amenities.includes(a)) { score += 10; why.push(a); } else { score -= 6; miss.push(`No ${a}`); } }
      if (prefs.pets && s.pet_friendly) { score += 8; why.push('Pet friendly, as required'); }
      if (prefs.family && s.family_friendly) { score += 8; why.push('Family friendly, as required'); }
      let over = 0;
      if (prefs.budget) {
        if (s.nightly_price_inr <= prefs.budget) { score += 8 + Math.round(6 * (1 - s.nightly_price_inr / prefs.budget)); why.push(`${inr(s.nightly_price_inr)}/night, within your ${inr(prefs.budget)} budget`); }
        else { over = s.nightly_price_inr - prefs.budget; }
      }
      const rec = { s, score: Math.max(0, Math.min(99, score)), why, miss, over,
        total: prefs.nights ? s.nightly_price_inr * prefs.nights : null,
        perPerson: prefs.nights && prefs.guests ? Math.round(s.nightly_price_inr * prefs.nights / prefs.guests) : null };
      rec.block = block;
      if (block.length) out.blocked.push(rec); else (over > 0 ? out.nearMiss : out.ranked).push(rec);
    }
    out.ranked.sort((a, b) => b.score - a.score || a.s.nightly_price_inr - b.s.nightly_price_inr);
    out.nearMiss.sort((a, b) => a.over - b.over);
    out.blocked.sort((a, b) => a.block.length - b.block.length || b.score - a.score);
    // Alternatives = stays that pass destination + capacity but fail a hard rule (budget, must-have, pets, family).
    // The note is built only from dataset fields and the user's own filters; nothing is invented.
    out.alternatives = [...out.nearMiss, ...out.blocked].map(r => {
      const s = r.s, gaps = [...(r.block || [])];
      if (r.over) gaps.push(`costs ${inr(r.over)} more per night than your ${inr(prefs.budget)} budget`);
      const met = [];
      if (prefs.area && s.area === prefs.area) met.push('the ' + s.area + ' area');
      if (prefs.stayType && s.stay_type === prefs.stayType) met.push('the ' + s.stay_type + ' type');
      for (const a of [...(prefs.must || []), ...prefs.amenities]) if (s.amenities.includes(a)) met.push(a);
      if (prefs.pets && s.pet_friendly) met.push('pet-friendly');
      if (prefs.family && s.family_friendly) met.push('family-friendly');
      const onlyBudget = r.over && !(r.block || []).length;
      r.gaps = gaps; r.alt = true;
      r.note = (onlyBudget ? 'Matches everything you asked for except price: ' : (met.length ? 'Has ' + met.join(', ') + ', but ' : 'Does not fully match: ')) +
        (onlyBudget ? gaps.join('; ') : gaps.join('; ')).replace(/^([A-Z])/, c => onlyBudget ? c.toLowerCase() : c.toLowerCase()) + '.';
      if (onlyBudget) r.note = 'Matches everything you asked for except price: it ' + gaps[0] + '.';
      return r;
    }).sort((a, b) => a.gaps.length - b.gaps.length || (a.over || 0) - (b.over || 0) || b.score - a.score);
    out.unsupported = prefs.unsupported; // never silently dropped
    return out;
  }

  const api = { parse, match, inr };
  if (typeof module !== 'undefined') module.exports = api; else root.StayEngine = api;
})(this);
