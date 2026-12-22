// node drive.cjs frames 2,4,6  |  node drive.cjs render
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const V=process.argv.includes('--v');const mode=process.argv[2],arg=process.argv[3];const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const srv=spawn('node',['serve.mjs'],{cwd:__dirname,stdio:'inherit'});await sleep(800);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-')),port=9600+Math.floor(Math.random()*150);
 const br=spawn(exe,['--headless=new','--enable-gpu-rasterization','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});
 try{let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(400);try{tgt=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch(e){}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async(x)=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)return 'EXC '+JSON.stringify(r.result.exceptionDetails).slice(0,600);return r.result.result.value};
 await send('Page.enable');await send('Page.navigate',{url:'http://127.0.0.1:8765/film.html'+(V?'?v=1':'')});for(let i=0;i<60;i++){await sleep(500);if(await ev('window.READY===true'))break}
 const opts=mode==='frames'?`{frames:[${arg}]}`:mode==='posters'?'{posters:true}':'{}';
 const p=ev(`window.run(${opts})`);
 if(mode==='render'){const t0=Date.now();let done=false;p.then(()=>done=true);while(!done){await sleep(15000);console.log(Math.round((Date.now()-t0)/1000)+'s',(await ev("document.getElementById('log').textContent.split('\\n').slice(-2).join(' | ')")))}}
 console.log('RESULT',await p);console.log(await ev("document.getElementById('log').textContent"));
 ws.close()}catch(e){console.log('ERR',e.message)}finally{br.kill();srv.kill()}process.exit(0)})();
