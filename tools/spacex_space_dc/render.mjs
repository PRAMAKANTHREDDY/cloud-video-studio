import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, out, spec, part='0', parts='1'] = process.argv;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>{ if(m.type()==='error') console.log('ERR',m.text())}); p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8765/index.html'+(process.env.FINAL?'?final':'')); await p.waitForFunction(()=>window.ready===true,null,{timeout:120000});
fs.mkdirSync(out,{recursive:true});
let times; if(spec.startsWith('fps')){const fps=+spec.slice(3); const dur=await p.evaluate(()=>window.DUR); times=Array.from({length:Math.ceil(dur*fps)},(_,i)=>i/fps);} else times=spec.split(',').map(Number);
const P=+part, N=+parts; const t0=Date.now();
for(let i=0;i<times.length;i++){ if(i%N!==P) continue; await p.evaluate(t=>window.seek(t),times[i]); await p.screenshot({path:`${out}/${spec.startsWith('fps')?String(i).padStart(5,'0'):'t_'+times[i].toFixed(2)}.jpg`,type:'jpeg',quality:88}); }
console.log('done',P,(Date.now()-t0)/1000);
await b.close();
