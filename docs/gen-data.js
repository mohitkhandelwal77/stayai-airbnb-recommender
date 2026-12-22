// Builds data.js = the 12 provided stays (unchanged) + generated FICTIONAL stays in the same schema. Run: node docs/gen-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const base = JSON.parse(fs.readFileSync(path.join(root, '..', 'Airbnb Test JSON Data set.json'), 'utf8'));
const P = (dest, area, name, type, price, cap, am, pets, fam) => ({ destination: dest, area, name, stay_type: type, nightly_price_inr: price, capacity: cap, amenities: am, pet_friendly: pets, family_friendly: fam });
const NEW = [
 ['GOA', P('Goa','Baga','Palm Grove Bungalow','Bungalow',5200,8,['Swimming Pool','Garden','Parking','Kitchen','WiFi'],true,true)],
 ['GOA', P('Goa','Arambol','Driftwood Shack House','Beach House',3600,4,['Beach Nearby','Balcony','WiFi'],true,false)],
 ['GOA', P('Goa','Palolem','Cove Haven Cottage','Cottage',3000,3,['Beach Nearby','Garden','Kitchen'],true,true)],
 ['GOA', P('Goa','Panjim','Fontainhas Heritage Studio','Studio',2400,2,['WiFi','Workspace','Balcony'],false,false)],
 ['GOA', P('Goa','Benaulim','Silver Sands Villa','Villa',7500,10,['Swimming Pool','Beach Nearby','Garden','Parking','Kitchen','WiFi'],true,true)],
 ['GOA', P('Goa','Colva','Tide and Tamarind Apartment','Apartment',3200,4,['Beach Nearby','Balcony','Kitchen','WiFi'],false,true)],
 ['BLR', P('Bangalore','Koramangala','Banyan Loft Apartment','Apartment',3800,3,['WiFi','Workspace','Kitchen','Parking'],false,true)],
 ['BLR', P('Bangalore','HSR Layout','Tech Park Studio','Studio',2200,2,['WiFi','Workspace'],false,false)],
 ['BLR', P('Bangalore','Jayanagar','Gulmohar Garden Home','Bungalow',6000,8,['Garden','Parking','Kitchen','WiFi','Workspace'],true,true)],
 ['BLR', P('Bangalore','Malleshwaram','Old Town Homestay','Homestay',2600,4,['Kitchen','WiFi','Garden'],false,true)],
 ['BLR', P('Bangalore','Hebbal','Nest by the Lake','Apartment',4100,4,['Lake View','Balcony','WiFi','Parking','Workspace'],true,true)],
 ['COO', P('Coorg','Virajpet','Cardamom Ridge Cottage','Cottage',3400,4,['Mountain View','Garden','Kitchen'],true,true)],
 ['COO', P('Coorg','Madikeri','Mist Valley Homestay','Homestay',2800,5,['Mountain View','Kitchen','Garden','Parking'],true,true)],
 ['COO', P('Coorg','Suntikoppa','Coffee Plantation Bungalow','Bungalow',6500,8,['Mountain View','Garden','Swimming Pool','Kitchen','Parking'],true,true)],
 ['JAI', P('Jaipur','C-Scheme','Terracotta Courtyard House','Bungalow',5600,8,['Garden','Parking','Kitchen','WiFi'],true,true)],
 ['JAI', P('Jaipur','Bani Park','Peacock Terrace Homestay','Homestay',2400,4,['Balcony','WiFi','Kitchen'],false,true)],
 ['JAI', P('Jaipur','Amer','Saffron Haveli Stay','Villa',8200,10,['Swimming Pool','Garden','Parking','WiFi','Kitchen'],false,true)],
 ['JAI', P('Jaipur','Malviya Nagar','Marigold Studio','Studio',1900,2,['WiFi','Workspace'],false,false)],
 ['JAI', P('Jaipur','Vaishali Nagar','Blue Pottery Apartment','Apartment',3300,4,['Balcony','Kitchen','WiFi','Parking','Workspace'],true,true)],
 ['JAI', P('Jaipur','Civil Lines','Sandstone Garden Cottage','Cottage',3900,5,['Garden','Kitchen','WiFi','Parking'],true,true)],
 ['UDA', P('Udaipur','Lake Pichola','Lakeshore Mewar Villa','Villa',9200,8,['Lake View','Swimming Pool','Balcony','Parking','WiFi','Kitchen'],false,true)],
 ['UDA', P('Udaipur','Lake Pichola','Sunset Ghat Homestay','Homestay',2900,4,['Lake View','Balcony','WiFi'],false,true)],
 ['UDA', P('Udaipur','Fateh Sagar','Fateh View Apartment','Apartment',4200,4,['Lake View','Balcony','Kitchen','WiFi','Parking'],true,true)],
 ['UDA', P('Udaipur','Hiran Magri','Hilltop Hermitage Studio','Studio',2100,2,['Mountain View','WiFi','Workspace'],false,false)],
 ['UDA', P('Udaipur','Badi','Banyan Lake Cottage','Cottage',4600,5,['Lake View','Garden','Kitchen','Parking'],true,true)],
 ['UDA', P('Udaipur','Sajjangarh','Aravalli Ridge Bungalow','Bungalow',6800,9,['Mountain View','Swimming Pool','Garden','Parking','Kitchen','WiFi'],true,true)],
 ['MAN', P('Manali','Old Manali','Deodar Log Cottage','Cottage',3800,4,['Mountain View','Garden','Kitchen'],true,true)],
 ['MAN', P('Manali','Solang Valley','Snowline Chalet','Villa',7800,8,['Mountain View','Parking','Kitchen','WiFi','Garden'],true,true)],
 ['MAN', P('Manali','Aleo','Beas Riverside Homestay','Homestay',2600,5,['Mountain View','Kitchen','Parking','WiFi'],true,true)],
 ['MAN', P('Manali','Vashisht','Pinewood Studio','Studio',2000,2,['Mountain View','WiFi'],false,false)],
 ['MAN', P('Manali','Naggar','Apple Orchard Bungalow','Bungalow',5400,7,['Garden','Mountain View','Parking','Kitchen','WiFi'],true,true)],
 ['MAN', P('Manali','Old Manali','Cedar Ridge Apartment','Apartment',3100,3,['Balcony','Mountain View','Kitchen','WiFi'],false,false)],
 ['KER', P('Kerala','Munnar','Tea Mist Cottage','Cottage',4200,4,['Mountain View','Garden','Kitchen','WiFi'],true,true)],
 ['KER', P('Kerala','Thekkady','Spice Route Homestay','Homestay',2700,5,['Garden','Kitchen','Parking','WiFi'],true,true)],
 ['KER', P('Kerala','Alleppey','Backwater Haven Villa','Villa',8600,8,['Lake View','Swimming Pool','Balcony','Kitchen','WiFi','Parking'],false,true)],
 ['KER', P('Kerala','Kumarakom','Palmyra Lagoon Cottage','Cottage',5200,4,['Lake View','Garden','Kitchen'],true,true)],
 ['KER', P('Kerala','Munnar','Cardamom Hills Bungalow','Bungalow',6400,8,['Mountain View','Garden','Parking','Kitchen','WiFi'],true,true)],
 ['KER', P('Kerala','Alleppey','Canal Side Studio','Studio',2300,2,['Lake View','WiFi','Balcony'],false,false)]
];
const count = {}; const props = base.properties.map(p => ({ ...p, source: 'provided' }));
for (const [pre, p] of NEW) { count[pre] = (count[pre] || (pre === 'GOA' ? 8 : pre === 'BLR' ? 2 : pre === 'COO' ? 2 : 0)) + 1; props.push({ id: pre + String(count[pre]).padStart(3, '0'), ...p, source: 'generated' }); }
const ids = new Set(props.map(p => p.id)); if (ids.size !== props.length) throw new Error('duplicate ids');
const names = new Set(props.map(p => p.name)); if (names.size !== props.length) throw new Error('duplicate names');
const out = { ...base, properties: props, note: 'First 12 stays are the provided fictional dataset, unchanged. The rest are generated fictional stays in the same schema (source: "generated"). None are real properties.' };
fs.writeFileSync(path.join(root, 'data.js'), '/* Fictional sample data. source:"provided" = the supplied 12; source:"generated" = fictional stays added for the prototype. */\nwindow.STAY_DATA=' + JSON.stringify(out) + ';\n');
const areas = [...new Set(props.map(p => p.destination + '|' + p.area))];
fs.mkdirSync(path.join(__dirname, '_p'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '_p', 'areas.json'), JSON.stringify(areas));
console.log(props.length + ' stays, ' + [...new Set(props.map(p => p.destination))].length + ' destinations, ' + areas.length + ' areas');
