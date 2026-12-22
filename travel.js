/* StayAI travel options. Pure functions, no network.
   Road distance/time come from a routing service when available (real: true); otherwise they are labelled estimates.
   Nothing here is a fare, a timetable or live traffic. */
(function (root) {
  const CAR_KMH = 55, BIKE_KMH = 38;          // average road speeds incl. small stops (estimate)
  const FLY_KMH = 750, FLY_OVERHEAD_MIN = 170; // cruise speed; airport transfers + check-in + security + boarding (estimate)
  const MIN_FLIGHT_KM = 300, BIKE_PRACTICAL_KM = 350;

  function fmt(mins) {
    mins = Math.max(1, Math.round(mins));
    if (mins < 60) return mins + ' min';
    let h = Math.floor(mins / 60), m = mins % 60;
    return m ? h + 'h ' + String(m).padStart(2, '0') + 'm' : h + 'h';
  }
  const kmFmt = k => (k >= 100 ? Math.round(k) : Math.round(k * 10) / 10).toLocaleString('en-IN') + ' km';

  // straightKm: great-circle km. road: {km, mins} from a routing service, or null.
  function modes(straightKm, road) {
    const real = !!(road && road.km > 0);
    const roadKm = real ? road.km : straightKm * 1.3;
    const carMins = real && road.mins > 0 ? road.mins : roadKm / CAR_KMH * 60;
    const bikeMins = roadKm / BIKE_KMH * 60;
    const out = [];
    if (straightKm >= MIN_FLIGHT_KM)
      out.push({ id: 'flight', label: 'Flight', km: straightKm, mins: straightKm / FLY_KMH * 60 + FLY_OVERHEAD_MIN, real: false, practical: true,
        note: 'Door to door, incl. about ' + fmt(FLY_OVERHEAD_MIN) + ' for airport transfers and check-in. Estimate, not a timetable or fare.' });
    else out.push({ id: 'flight', label: 'Flight', km: straightKm, mins: null, real: false, practical: false, note: 'Too close for a flight to make sense.' });
    out.push({ id: 'car', label: 'Car', km: roadKm, mins: carMins, real, practical: true,
      note: real ? 'Driving time on the real road route, without traffic or rest stops.' : 'Estimated from straight-line distance (about ' + CAR_KMH + ' km/h average).' });
    const bikeOk = roadKm <= BIKE_PRACTICAL_KM;
    out.push({ id: 'bike', label: 'Bike', km: roadKm, mins: bikeMins, real: false, practical: bikeOk,
      note: bikeOk ? 'Motorbike at about ' + BIKE_KMH + ' km/h average. Estimate.' : 'Possible, but a very long ride (' + fmt(bikeMins) + ' of riding). Not recommended.' });
    // recommended: fastest practical mode; flight must clearly beat the car to be worth the hassle
    const car = out.find(m => m.id === 'car'), fl = out.find(m => m.id === 'flight');
    const best = fl.practical && fl.mins < car.mins * 0.8 ? 'flight' : 'car';
    out.forEach(m => m.best = m.id === best);
    return out;
  }
  const api = { modes, fmt, kmFmt, CAR_KMH, BIKE_KMH, FLY_KMH, FLY_OVERHEAD_MIN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Travel = api;
})(typeof window !== 'undefined' ? window : globalThis);
