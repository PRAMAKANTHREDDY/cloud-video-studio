import { chromium } from 'playwright-core';
import fs from 'fs';
const fps=+process.argv[2]||15, only=process.argv[3];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/user/pv/preview.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(800);
fs.mkdirSync('fr',{recursive:true});
const times = only ? only.split(',').map(Number) : Array.from({length:Math.round((+process.env.DUR||50)*fps)},(_,i)=>i/fps);
let n=0;
for(const t of times){ await p.evaluate(t=>window.seek(t),t); await p.screenshot({path:only?`fr/t_${t}.jpg`:`fr/${String(n++).padStart(5,'0')}.jpg`,type:'jpeg',quality:82}); }
await b.close();
