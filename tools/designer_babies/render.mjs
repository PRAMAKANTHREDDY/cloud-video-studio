import { chromium } from '/home/user/sf/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const fps=+process.argv[2]||30, only=process.argv[3], dur=44;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///home/user/pv/preview.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(800);
const dir=only?'chk':'fr'; fs.mkdirSync(dir,{recursive:true});
const D=await p.evaluate(()=>window.DUR);
const times = only ? only.split(',').map(Number) : Array.from({length:Math.round(D*fps)},(_,i)=>i/fps);
let n=0; const rng=process.argv[4]?process.argv[4].split('-').map(Number):null;
for(const t of times){ if(rng&&(n<rng[0]||n>rng[1])){n++;continue;} await p.evaluate(t=>window.seek(t),t); await p.screenshot({path:only?`chk/t_${t}.jpg`:`fr/${String(n++).padStart(5,'0')}.jpg`,type:'jpeg',quality:85}); }
await b.close();
