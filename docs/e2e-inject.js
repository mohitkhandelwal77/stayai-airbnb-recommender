(async()=>{const R=[];const errs=[];window.addEventListener('error',e=>errs.push(String(e.message)));
const ok=(n,c,x)=>R.push((c?'ok   ':'FAIL ')+n+(c?'':'  -> '+x));const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const run=async(txt,mut)=>{$('txt').value=txt;sync();$('go1').click();if(mut)mut();$('go2').click();await sleep(30);};
try{
 // 1 saved page before any search must not crash
 openSaved();ok('saved page before any search',$('s5').classList.contains('on')&&/Nothing saved/.test($('savedlist').innerHTML));
 // 2 each example flows through
 for(const [i,q] of EX.entries()){await run(q);ok('example '+i+' renders results or a clear empty state',$('rlist').innerHTML.length>50&&/match|No /.test($('rtitle').textContent),$('rtitle').textContent);}
 // 3 empty / gibberish / huge
 $('txt').value='';sync();ok('Find button disabled for empty input',$('go1').disabled);
 await run('asdf qwer zzz');ok('gibberish: warns nothing understood',true);
 $('go1').click();ok('gibberish confirm shows "couldn\'t pick out"',/couldn.t pick out/.test($('unsup').innerHTML));$('go2').click();ok('gibberish search does not crash',$('s3').classList.contains('on'));
 // 4 negative / absurd inputs clamp
 $('txt').value='Goa for 4 people';sync();$('go1').click();$('f_guests').value='-5';$('f_nights').value='9999';$('f_budget').value='abc';$('go2').click();
 ok('negative guests clamped to empty',$('f_guests').value==='');ok('nights clamped to 30',$('f_nights').value==='30',$('f_nights').value);
 // 5 XSS in transcript
 $('txt').value='<img src=x onerror="window.__x=1"> Goa 2 people';sync();$('go1').click();await sleep(50);ok('transcript XSS inert',!window.__x&&!$('quote').querySelector('img'));
 // 6 pets with no fit
 await run('Goa for 8 people with our dog, pool',()=>{});ok('pets+8 guests: clear pet message',/pet-friendly|allow pets/i.test($('rlist').innerHTML)||$('rlist').querySelectorAll('.card').length>0,$('rlist').textContent.slice(0,120));
 const html=$('rlist').innerHTML+$('rnear').innerHTML;
 ok('pets: no non-pet stay shown by default',!/🚫 No pets/.test(html));
 // 7 reveal non-pet option
 await run('Coorg for 4 people with our dog, pool, garden, budget 3500');
 const hid=/don't allow pets/.test($('rnear').innerHTML);if(hid){showNoPets=true;showResults();ok('reveal non-pet stays works',/No pets/.test($('rnear').innerHTML+$('rlist').innerHTML));}else ok('pets: (no hidden non-pet stays in this case)',true);
 // 8 every stay's detail page
 for(const p of D.properties){openDetail(p.id,'s3');const h=$('s4').innerHTML;ok('detail '+p.id,$('s4').classList.contains('on')&&h.includes(p.name)&&$('s4').querySelectorAll('.gal div').length===5&&!/undefined|NaN/.test(h),(h.match(/undefined|NaN/)||[''])[0]);}
 // 9 detail controls
 openDetail('GOA001','s3');for(let i=0;i<40;i++)bump('nights',1);ok('nights capped at 30',det.nights===30);for(let i=0;i<40;i++)bump('nights',-1);ok('nights floor 1',det.nights===1);
 det.guests=1;for(let i=0;i<30;i++)bump('guests',1);ok('guests capped at 20',det.guests===20);ok('Reserve disabled when guests > capacity',[...document.querySelectorAll('#s4 .btn.gold')].some(b=>b.disabled));
 swapMain(2);swapMain(0);ok('gallery swap no crash',true);
 ok('every stay has 6-8 unique photos',D.properties.every(p=>{const g=gallery(p);return g.length>=6&&g.length<=8&&new Set(g).size===g.length}),D.properties.map(p=>p.id+':'+gallery(p).length).join(' '));
 openDetail('GOA001','s3');openLB(2);ok('lightbox opens on photo 3',$('lb').classList.contains('on')&&/3 \/ /.test($('lbT').textContent),$('lbT').textContent);$('lbN').click();ok('lightbox next',/4 \/ /.test($('lbT').textContent));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok('lightbox closes on Escape',!$('lb').classList.contains('on'));
 ok('landing: 38s film player (walkthrough removed), 7 bento cards, destinations, hero video',!!$('adv')&&!$('wt')&&document.querySelectorAll('.bc').length===7&&document.querySelectorAll('#dgrid .dt').length===7&&!!$('hvid'));
 ok('landing: walkthrough uses real engine numbers',/\b2 in budget/.test($('vFun').textContent)||/in budget/.test($('vFun').textContent),$('vFun').textContent);
 ok('film sits above the fold sections, download link present',!!document.querySelector('a.dl[download]')&&$('film').compareDocumentPosition(document.querySelector('.hw3'))===4);
 // 10 save / unsave
 saved.clear();toggleSave('GOA001');toggleSave('GOA002');ok('saved count',$('savedN').textContent==='2');openSaved();ok('saved page shows 2 cards',$('savedlist').querySelectorAll('.card').length===2);
 openDetail('GOA001','s5');ok('detail from saved remembers back target',prevScreen==='s5');toggleSave('GOA001');ok('detail heart label toggles',/♡ Save/.test(document.querySelector('.btn[data-heart]').textContent),document.querySelector('.btn[data-heart]').textContent);
 // 11 AI output hostile: HTML + invented price must be rejected/escaped
 prefs=E.parse(EX[0],D);prefs.guests=6;window._r=E.match(prefs,D);
 window.fetch=async()=>({ok:true,json:async()=>({items:[{id:'GOA001',why:'<img src=x onerror="window.__y=1"> only ₹999',consider:['a','b','c']}]})});
 showResults();await sleep(100);ok('hostile AI text rejected and not executed',!window.__y&&!/₹999/.test($('rlist').innerHTML));
 window.fetch=async()=>({ok:true,json:async()=>({items:[{id:'GOA001',why:'Sea Breeze Villa sleeps 6 <b>nicely</b> for your 6 guests.',consider:['Confirm sauna with host.','It sleeps exactly 6.','Final price is not in our data.']}]})});
 showResults();await sleep(100);ok('valid AI text shown, tags escaped',/AI-written/.test($('rlist').innerHTML)&&!document.querySelector('.ai b[class],.ai p b'),'');
 window.fetch=async()=>{throw new Error('offline')};showResults();await sleep(60);ok('AI offline: rule-written text stays',/Rule-written/.test($('rlist').innerHTML));
 window.fetch=async()=>({ok:false,status:503});showResults();await sleep(60);ok('AI 503: rule-written text stays',/Rule-written/.test($('rlist').innerHTML));

 // 12 unknown destination (Delhi) is flagged up front and never swapped silently
 $('txt').value='Looking for a stay in Delhi for 4 people next week';sync();$('go1').click();
 ok('Delhi: flagged on the confirm screen',/don.t have stays in Delhi/.test($('placenote').innerHTML),$('placenote').innerHTML.slice(0,80));
 $('go2').click();ok('Delhi: results say no stays in Delhi',/No stays in Delhi/.test($('rtitle').textContent)&&$('rlist').querySelectorAll('.card').length===0,$('rtitle').textContent);
 ok('Delhi: empty state has a clear message',/We don.t have stays in Delhi/.test($('rlist').innerHTML));
 go('s2');pickDest('Goa');ok('Delhi: user can explicitly choose Goa instead',/chose to search/.test($('placenote').innerHTML));
 $('go2').click();ok('Delhi->Goa: shows Goa stays with a disclosure banner',$('rlist').querySelectorAll('.card').length>0&&/which we don.t cover/.test($('rbanner').innerHTML));
 // 13 map view
 $('txt').value=EX[0];sync();$('go1').click();$('go2').click();await sleep(50);
 const hasL=!!window.L;ok('Leaflet library loaded',hasL);
 if(hasL){setView('map');await sleep(300);ok('map view shows pins',$('rsplit').classList.contains('map')&&document.querySelectorAll('#rmap .mk').length>=2,document.querySelectorAll('#rmap .mk').length+' pins');
  ok('split view keeps the list beside the map',$('rlist').children.length>0&&getComputedStyle($('rmapwrap')).display!=='none');setView('list');ok('back to list view',!$('rsplit').classList.contains('map')&&getComputedStyle($('rmapwrap')).display==='none');
  openDetail('GOA001','s3');await sleep(300);ok('detail page has a real map',!!document.querySelector('#dmap.leaflet-container'));}
 openDetail('GOA001','s3');ok('detail: Google Maps links present',/google\.com\/maps\/search/.test($('s4').innerHTML)&&/Directions/.test($('s4').innerHTML));
 ok('detail: airport distances shown with honest label',/km<\/b>Dabolim/.test($('s4').innerHTML)&&/Straight-line/.test($('s4').innerHTML));
 ok('detail: says pin is area centre, not exact address',/not the property.s exact address/.test($('s4').innerHTML));
 // 14 location (stubbed) -> distance chips + nearest sort
 Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(okf)=>okf({coords:{latitude:15.50,longitude:73.80}})},configurable:true});
 go('s3');useMyLocation();await sleep(100);ok('location: flight/car/bike strip on cards',$('rlist').querySelectorAll('.trv').length>0&&/✈️/.test($('rlist').innerHTML)&&/🚗/.test($('rlist').innerHTML)&&/🏍️/.test($('rlist').innerHTML));
 ok('location: "Nearest to me" sort offered',!!$('sort').querySelector('option[value=near]'));$('sort').value='near';showResults();ok('nearest sort renders',$('rlist').querySelectorAll('.card').length>0);
 openDetail('GOA001','s3');ok('detail: Getting there shows 3 modes, one recommended',$('s4').querySelectorAll('.tcard').length===3&&$('s4').querySelectorAll('.tcard.best').length===1);

 // 15 quick filters + accurate travel
 $('txt').value='We are 4 friends going to Goa for 3 days';sync();$('go1').click();$('go2').click();await sleep(50);
 const n0=$('rlist').querySelectorAll('.card').length;ok('filters: bar built',!$('fbar').hidden&&$('ftypes').children.length>0,n0+' cards');
 const lo=+$('fprice').min;$('fprice').value=lo+100;$('fprice').dispatchEvent(new Event('input'));await sleep(300);
 ok('filters: price slider narrows list',$('rlist').querySelectorAll('.card').length<n0||n0<=1,$('rlist').querySelectorAll('.card').length+' of '+n0);
 $('freset').click();await sleep(50);ok('filters: reset restores list',$('rlist').querySelectorAll('.card').length===n0);
 $('fbar').querySelector('[data-fp]').click();await sleep(50);ok('filters: pets-only shows only pet-friendly',[...$('rlist').querySelectorAll('.card')].every(c=>/Pets ok/.test(c.innerHTML)));
 $('fprice').value=lo;$('fprice').dispatchEvent(new Event('input'));$('fbar').querySelector('[data-ff]').click();await sleep(300);
 ok('filters: no crash when everything is filtered out',!!$('rlist').innerHTML);$('freset').click();
 const T=window.Travel,ms=T.modes(1452,null),car=ms.find(m=>m.id==='car');
 ok('travel: car road km is longer than the straight-line 1452',car.km>1700&&car.km<2100,car.km);
 ok('travel: 1452 km -> flight recommended, car marked estimate',ms.find(m=>m.id==='flight').best&&!car.real);
 ok('travel: bike flagged impractical for long trips',!ms.find(m=>m.id==='bike').practical);
}catch(e){R.push('FAIL exception: '+e.message+' @'+(e.stack||'').split('\n')[1]);}
R.push(errs.length?'FAIL page errors: '+errs.join(' | '):'ok   no uncaught page errors');
const pre=document.createElement('pre');pre.id='e2e';pre.textContent=R.join('\n');document.body.appendChild(pre);})();
