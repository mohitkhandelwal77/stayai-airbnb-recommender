// Screenshots the landing walkthrough at several moments. node docs/wt-shots.js <w> <h> <outdir> [url]
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const [W,H,OUT]=[+process.argv[2]||1280,+process.argv[3]||820,process.argv[4]||os.tmpdir()],URL_=process.argv[5]||'file:///'+path.resolve(__dirname,'..','index.html').replace(/\\/g,'/');
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-')),port=9800+Math.floor(Math.random()*150);
 const br=spawn(exe,['--headless=new','--disable-gpu','--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});
 try{let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(400);try{tgt=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch(e){}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<700});await send('Page.navigate',{url:URL_});await sleep(3000);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,n+'.png'),Buffer.from(s.result.data,'base64'))};
 await shot('hero');
 await send('Runtime.evaluate',{expression:"document.documentElement.style.scrollBehavior='auto';document.getElementById('wt').scrollIntoView({block:'center'});true"});
 for(const i of [1,2,3,4,5]){await send('Runtime.evaluate',{expression:"document.querySelector('#wtSteps button[data-i=\""+i+"\"]').click();true"});await sleep(i==4?6500:7200);await shot('wt'+i)}
 ws.close()}catch(e){console.log('ERR',e.message)}finally{br.kill()}console.log('done');process.exit(0)})();
