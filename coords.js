/* Approximate map positions. The dataset has NO coordinates, so these are the centres of each AREA name,
   looked up from OpenStreetMap (Nominatim). They are not the properties' exact addresses.
   precision: 'area' (neighbourhood centre, roughly 1-2 km) or 'region' (district centre, many km). */
window.AREA_COORDS = {
  'Goa|Candolim': { lat: 15.5202, lng: 73.7659, precision: 'area' }, 'Goa|Anjuna': { lat: 15.5851, lng: 73.7416, precision: 'area' },
  'Goa|Calangute': { lat: 15.5456, lng: 73.7646, precision: 'area' }, 'Goa|Assagao': { lat: 15.5981, lng: 73.7722, precision: 'area' },
  'Goa|Vagator': { lat: 15.5986, lng: 73.7408, precision: 'area' }, 'Goa|Morjim': { lat: 15.6295, lng: 73.7358, precision: 'area' },
  'Goa|North Goa': { lat: 15.6039, lng: 73.9967, precision: 'region' }, 'Goa|South Goa': { lat: 15.3376, lng: 73.9937, precision: 'region' },
  'Bangalore|Whitefield': { lat: 12.9957, lng: 77.7579, precision: 'area' }, 'Bangalore|Indiranagar': { lat: 12.9733, lng: 77.6405, precision: 'area' },
  'Coorg|Madikeri': { lat: 12.4215, lng: 75.7388, precision: 'area' }, 'Coorg|Kushalnagar': { lat: 12.4586, lng: 75.9614, precision: 'area' }
};
window.HUBS = {
  Goa: [{ name: 'Dabolim (Goa) Airport', lat: 15.3806, lng: 73.8317 }, { name: 'Mopa (Manohar) Airport', lat: 15.7367, lng: 73.8690 }, { name: 'Madgaon railway station', lat: 15.2673, lng: 73.9703 }],
  Bangalore: [{ name: 'Kempegowda International Airport', lat: 13.1976, lng: 77.7075 }],
  Coorg: [{ name: 'Mysuru Airport (nearest major airport)', lat: 12.2302, lng: 76.6527 }]
};
window.kmBetween = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
