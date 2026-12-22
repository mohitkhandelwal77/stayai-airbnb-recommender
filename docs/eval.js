global.window={};const fs=require('fs');eval(fs.readFileSync(__dirname+'/../data.js','utf8'));
const E=require('../engine.js');const D=window.STAY_DATA;
for(const q of [
"Hi, I am traveling with my 5 friends, planning to visit Goa next week for 3 days, we need a smoking room, jacuzzi and sauna, budget of 5000 per night, near the beach in North Goa",
"We are 4 people going to Coorg for the weekend with a garden, under 4k, family trip with kids",
"two of us Bangalore 2 nights with workspace under 3000",
"Goa for 8 people with pool total budget 60000 for 3 nights"]){
const p=E.parse(q,D);console.log(JSON.stringify(p));const r=E.match(p,D);
console.log(r.ranked.map(x=>x.s.name+' '+x.score).join(' | '),'|| near:',r.nearMiss.map(x=>x.s.name+'+'+x.over).join(','),'\n');}
// --- must-have / hard filter cases ---
{const p=E.parse("4 people Goa 3 nights need a pool, budget 6000",D);p.must=['Swimming Pool'];const r=E.match(p,D);
 console.log('MUST pool ->',r.ranked.map(x=>x.s.name).join(', '),'| blocked:',r.blocked.map(x=>x.s.name).join(', '));}
{const p=E.parse("2 people Goa 2 nights budget 6000 with pets",D);p.pets=true;p.must=['Swimming Pool','Garden'];const r=E.match(p,D);
 console.log('PETS+pool+garden ->',r.ranked.length,'ranked; closest:',r.blocked.slice(0,3).map(x=>x.s.name+' ('+x.block.join('; ')+')').join(' | '));}
// --- alternatives (the three rules the PM set) ---
{const p=E.parse("6 people Goa 3 nights pool budget 4000",D);const r=E.match(p,D);
 console.log('\nBUDGET 4000 for 6 ->',r.ranked.length,'ranked');r.alternatives.slice(0,3).forEach(x=>console.log(' ALT:',x.note));}
{const p=E.parse("12 people Goa 3 nights budget 9000",D);const r=E.match(p,D);console.log('NO ONE FITS 12 ->',r.ranked.length,'ranked,',r.alternatives.length,'alts');}
