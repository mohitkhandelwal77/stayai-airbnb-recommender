// Clicks "Play with sound" with a user gesture and verifies audio state. node docs/sound-check.js
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const URL_='file:///'+path.resolve(__dirname,'..','index.html').replace(/\\/g,'/');
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-')),port=9800+Math.floor(Math.random()*150);
 const br=spawn(exe,['--headless=new','--disable-gpu','--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});let bad=0;
 try{let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(400);try{tgt=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch(e){}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async(x,g)=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true,userGesture:!!g})).result.result.value;
 await send('Page.navigate',{url:URL_});await sleep(2500);
 const chk=(n,c)=>{console.log((c?'ok   ':'FAIL ')+n);if(!c)bad++};
 chk('sound off before any gesture',await ev('Snd.on===false'));
 await ev("document.getElementById('wtStart').click();true",true);await sleep(2500);
 chk('sound on after Play click',await ev('Snd.on===true'));
 chk('audio context running',await ev("Snd.ctx&&Snd.ctx.state==='running'"));
 chk('music scheduler running',await ev('Snd.playing===true'));
 chk('button shows sound on',await ev("document.getElementById('wtSnd').textContent==='🔊'"));
 await ev("document.getElementById('wtSnd').click();true",true);await sleep(300);
 chk('toggle turns sound off',await ev('Snd.on===false&&Snd.userOff===true'));
 await ev("document.getElementById('wtSnd').click();true",true);await sleep(300);
 chk('toggle turns sound back on',await ev('Snd.on===true'));
 ws.close()}catch(e){console.log('ERR',e.message);bad++}finally{br.kill()}console.log(bad?bad+' FAILED':'SOUND OK');process.exit(bad?1:0)})();
