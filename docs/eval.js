global.window={};const fs=require('fs');eval(fs.readFileSync(__dirname+'/../data.js','utf8'));
const E=require('../engine.js');const D=window.STAY_DATA;
for(const q of [
"Hi, I am traveling with my 5 friends, planning to visit Goa next week for 3 days, we need a smoking room, jacuzzi and sauna, budget of 5000 per night, near the beach in North Goa",
"We are 4 people going to Coorg for the weekend with a garden, under 4k, family trip with kids",
"two of us Bangalore 2 nights with workspace under 3000",
"Goa for 8 people with pool total budget 60000 for 3 nights"]){
const p=E.parse(q,D);console.log(JSON.stringify(p));const r=E.match(p,D);
console.log(r.ranked.map(x=>x.s.name+' '+x.score).join(' | '),'|| near:',r.nearMiss.map(x=>x.s.name+'+'+x.over).join(','),'\n');}
