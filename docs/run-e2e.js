// Drives the real UI in headless Edge/Chrome and prints PASS/FAIL lines. Run: node docs/run-e2e.js
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.join(__dirname,'..'),inj=fs.readFileSync(path.join(__dirname,'e2e-inject.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('</body>',()=>'<script>'+inj+'</script></body>');
const tmp=path.join(root,'_e2e.html');fs.writeFileSync(tmp,html);
const browsers=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(fs.existsSync);
const r=spawnSync(browsers[0],['--headless','--disable-gpu','--virtual-time-budget=20000','--dump-dom','file:///'+tmp.replace(/\\/g,'/')],{encoding:'utf8',maxBuffer:1e8});
fs.unlinkSync(tmp);
const m=r.stdout.match(/<pre id="e2e">([\s\S]*?)<\/pre>/);
if(!m){console.log('NO OUTPUT: the page script died before reporting');process.exit(2)}
const out=m[1].replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const lines=out.split('\n');const bad=lines.filter(l=>l.startsWith('FAIL'));
console.log(lines.filter(l=>!/^ok   (detail|example)/.test(l)).join('\n'));
console.log(`\n${lines.filter(l=>l.startsWith('ok')).length} passed, ${bad.length} failed`);process.exit(bad.length?1:0);
