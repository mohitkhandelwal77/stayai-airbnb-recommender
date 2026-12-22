// Drives the LIVE site in a real headless browser via the DevTools protocol. Run: node docs/live-e2e.js [url]
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const URL_=process.argv[2]||'https://stayai-hotel-recommender.vercel.app/';
const inj=fs.readFileSync(path.join(__dirname,'e2e-inject.js'),'utf8');
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-'));const port=9300+Math.floor(Math.random()*500);
 const br=spawn(exe,['--headless=new','--disable-gpu','--no-first-run',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'--window-size=1280,1000',URL_],{stdio:'ignore'});
 try{
  let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(500);try{const l=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();tgt=l.find(t=>t.type==='page'&&t.url.startsWith('http'));}catch(e){}}
  if(!tgt)throw new Error('browser did not start');
  const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,300));return r.result.result.value;};
  await send('Runtime.enable');
  for(let i=0;i<40;i++){if(await ev("document.readyState==='complete'&&typeof StayAI!=='undefined'"))break;await sleep(500);}
  console.log('LIVE URL :',URL_);console.log('title    :',await ev('document.title'));
  console.log('\n-- Real AI path (no mocks) --');
  await ev("$('txt').value=EX[0];sync();$('go1').click();$('go2').click();true");
  let ai=false,t0=Date.now();for(let i=0;i<40&&!ai;i++){await sleep(500);ai=await ev("!!document.querySelector('.aitag.ai')");}
  console.log(ai?`ok   AI-written labels appeared after ${((Date.now()-t0)/1000).toFixed(1)}s`:'FAIL no AI-written label (fell back to rule-written)');
  console.log('sample   :',(await ev("(document.querySelector('.ai p')||{}).textContent"))||'(none)');
  const aiN=await ev("document.querySelectorAll('.aitag.ai').length"),ruleN=await ev("document.querySelectorAll('.aitag:not(.ai)').length");
  console.log(`cards    : ${aiN} AI-written, ${ruleN} rule-written`);
  console.log('\n-- Full UI suite on the live page --');
  await ev(inj.replace(/^\(async\(\)=>\{/,'(async()=>{')+';true');
  let out='';for(let i=0;i<120&&!out;i++){await sleep(500);out=await ev("(document.getElementById('e2e')||{}).textContent||''");}
  const lines=out.split('\n');console.log(lines.filter(l=>!/^ok   (detail|example)/.test(l)).join('\n'));
  const bad=lines.filter(l=>l.startsWith('FAIL')).length;console.log(`\nLIVE: ${lines.filter(l=>l.startsWith('ok')).length} passed, ${bad} failed${ai?'':' (+ AI path failed)'}`);
  ws.close();process.exitCode=(bad||!ai)?1:0;
 }catch(e){console.log('RUNNER ERROR',e.message);process.exitCode=2;}finally{br.kill();}
})();
