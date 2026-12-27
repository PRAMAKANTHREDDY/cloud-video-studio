// node render.mjs --out frames_dir [--stills 0,1.2] [--from 0 --to 1650 --step 1 --q .93]   (frames as JPEG, canvas read directly)
import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const H=path.dirname(new URL(import.meta.url).pathname),arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d};
const O=arg('out');fs.mkdirSync(O,{recursive:true});const st=arg('stills',null)?.split(',').map(Number);
const T={html:'text/html',js:'text/javascript',jpg:'image/jpeg',png:'image/png',ttf:'font/ttf',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(H,q.url.split('?')[0]);if(!f.startsWith(H)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'x'});fs.createReadStream(f).pipe(r)}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.log('ERR',e.message)});
await p.goto(`http://localhost:${s.address().port}/scene.html`);await p.evaluate(()=>window.ready);
const L=st?st.map((t,i)=>[i,t]):Array.from({length:Math.ceil((+arg('to',1650)-+arg('from',0))/+arg('step',1))},(_,i)=>{const f=+arg('from',0)+i*+arg('step',1);return[f,f/30]});
for(const[i,t]of L){try{const d=await p.evaluate(([t,q])=>{renderFrame(t);return cv.toDataURL('image/jpeg',q)},[t,+arg('q',.93)]);fs.writeFileSync(`${O}/f_${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}catch(e){console.log('FRAME',t,e.message.slice(0,300))}}
await b.close();s.close();
