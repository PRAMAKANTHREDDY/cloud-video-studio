// Headless frame-by-frame render of flat_border.html -> MP4 (1080x1920, 30 fps, rendered at 2x then scaled).
// node render_flat.mjs [--out out/border_flat.mp4] [--stills 0,1.2,4,9.6] [--dsf 2]
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const HERE=path.dirname(new URL(import.meta.url).pathname);
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d};
const OUT=path.resolve(arg('out','out/border_flat.mp4')), DSF=+arg('dsf',2), DUR=+arg('dur',12), FPS=30;
const stills=arg('stills',null)?.split(',').map(Number);
const frames=path.join(HERE,'frames_flat'); fs.rmSync(frames,{recursive:true,force:true}); fs.mkdirSync(frames,{recursive:true});
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:DSF});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.join(HERE,'flat_border.html')); await p.evaluate(()=>document.fonts.ready);
const ts=stills||Array.from({length:DUR*FPS},(_,i)=>i/FPS);
for(const [i,t] of ts.entries()){ await p.evaluate(t=>renderFrame(t),t);
  await p.screenshot({path:`${frames}/f_${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93}); }
await b.close(); fs.mkdirSync(path.dirname(OUT),{recursive:true});
if(stills){ execFileSync('ffmpeg',['-loglevel','error','-y','-i',`${frames}/f_%04d.jpg`,'-vf',`scale=360:640,tile=${ts.length}x1`,OUT.replace(/\.mp4$/,'')+'_stills.jpg']); console.log('stills ->',OUT.replace(/\.mp4$/,'')+'_stills.jpg'); }
else { execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(FPS),'-i',`${frames}/f_%04d.jpg`,'-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',OUT]); console.log('video ->',OUT); }
