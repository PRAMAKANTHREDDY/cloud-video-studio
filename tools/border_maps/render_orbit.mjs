// Headless render of orbit_3d.html -> MP4 (1080x1920, 30 fps). Starts serve.mjs itself.
// WebGL runs on swiftshader (CPU): ~2.6 s per frame, so 14 s of video takes ~18 min. Cloud / CI only.
// node render_orbit.mjs [--out out/border_orbit.mp4] [--stills 0,4,8,13.9]
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path'; import {spawn,execFileSync} from 'child_process';
const HERE=path.dirname(new URL(import.meta.url).pathname);
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d};
const OUT=path.resolve(arg('out','out/border_orbit.mp4')), DUR=+arg('dur',14), FPS=30, PORT=8765;
const stills=arg('stills',null)?.split(',').map(Number);
const srv=spawn('node',[path.join(HERE,'serve.mjs')],{env:{...process.env,PORT:String(PORT)},stdio:'ignore'});
await new Promise(r=>setTimeout(r,800));
const frames=path.join(HERE,'frames_orbit'); fs.rmSync(frames,{recursive:true,force:true}); fs.mkdirSync(frames,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
  const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(`http://localhost:${PORT}/orbit_3d.html`); await p.waitForFunction(()=>window.READY,null,{timeout:120000});
  await p.evaluate(()=>document.fonts.ready);
  const ts=stills||Array.from({length:DUR*FPS},(_,i)=>i/FPS); const t0=Date.now();
  for(const [i,t] of ts.entries()){ await p.evaluate(t=>renderFrame(t),t);
    await p.screenshot({path:`${frames}/f_${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93});
    if((i+1)%30===0) console.log(`${i+1}/${ts.length} frames, ${((Date.now()-t0)/1000)|0}s`); }
  fs.mkdirSync(path.dirname(OUT),{recursive:true});
  if(stills){ execFileSync('ffmpeg',['-loglevel','error','-y','-i',`${frames}/f_%04d.jpg`,'-vf',`scale=360:640,tile=${ts.length}x1`,OUT.replace(/\.mp4$/,'')+'_stills.jpg']); console.log('stills ->',OUT.replace(/\.mp4$/,'')+'_stills.jpg'); }
  else { execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(FPS),'-i',`${frames}/f_%04d.jpg`,'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',OUT]); console.log('video ->',OUT); }
} finally { await b.close(); srv.kill(); }
