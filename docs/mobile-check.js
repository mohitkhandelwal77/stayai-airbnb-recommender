// Emulates a phone (CDP device metrics) and reports horizontal overflow + screenshots. node docs/mobile-check.js [url] [outdir]
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const URL_=process.argv[2]||'file:///'+path.resolve(__dirname,'..','index.html').replace(/\\/g,'/'),OUT=process.argv[3]||os.tmpdir();
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-')),port=9800+Math.floor(Math.random()*150);
 const br=spawn(exe,['--headless=new','--disable-gpu',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});let bad=0;
 try{let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(400);try{tgt=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch(e){}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,300));return r.result.result.value};
 for(const [name,w,h] of [['iphone-se',375,667],['iphone-14',390,844],['small-android',360,740]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true});await send('Page.navigate',{url:URL_});await sleep(2500);
  await ev("Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(ok)=>ok({coords:{latitude:26.9,longitude:75.8}})},configurable:true});true");
  const steps={landing:"true",results:"$('txt').value='2 of us, Bangalore, budget 4000 per night, wifi';sync();$('go1').click();$('go2').click();useMyLocation();true",map:"setView('map');true",detail:"openDetail('BLR001','s3');true",jaipur:"$('txt').value='stay in Jaipur for 4';sync();$('go1').click();true"};
  for(const [k,code] of Object.entries(steps)){await ev(code);await sleep(k==='results'?3500:1800);
   const o=await ev("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,wide:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+2&&r.width>0&&!e.closest('.leaflet-container')&&!e.classList.contains('blob')&&!e.closest('.chips.scroll')&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>e.className||e.tagName)})");
   const ok=o.sw<=o.cw+1&&!o.wide.length;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+' '+k+' scrollWidth '+o.sw+'/'+o.cw+(o.wide.length?' offenders: '+o.wide.join(', '):''));
   if(name==='iphone-14'){const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,'mob-'+k+'.png'),Buffer.from(s.result.data,'base64'))}}}
 ws.close()}catch(e){console.log('ERR',e.message);bad++}finally{br.kill()}
 console.log(bad?bad+' mobile problems':'MOBILE OK');process.exit(bad?1:0)})();
