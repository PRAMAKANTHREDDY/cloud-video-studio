import { chromium } from '/tmp/sf/anim/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const fps=30, end=+process.argv[2], from=+process.argv[3], to=+process.argv[4];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1920,height:1300}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///tmp/jh/a/anim.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
fs.mkdirSync('/tmp/v3/fr',{recursive:true});
const N=Math.round(end*fps);
for(let n=from;n<Math.min(N,to);n++){await p.evaluate(t=>window.seek(t),n/fps);await p.screenshot({path:`/tmp/v3/fr/${String(n).padStart(5,'0')}.jpg`,type:'jpeg',quality:92,clip:{x:0,y:0,width:1920,height:1080}});}
await b.close();
