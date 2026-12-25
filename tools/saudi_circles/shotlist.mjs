// node shotlist.mjs : prints the cut list as JSON (start of every shot, end of the video). Start times are read from shots.js and build/lines.js.
import fs from 'fs';const R=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),TL=JSON.parse(R('build/lines.js').replace('window.TL=','')),C=.07,t_=(i,j=0)=>TL.L[i].ph[Math.min(j,TL.L[i].ph.length-1)][0];
const cuts=[...R('shots.js').matchAll(/^\/\*\s*\d+\s*\*\/\[(.*?),t=>/gm)].map(m=>+Function('t_','C','return '+m[1])(t_,C).toFixed(3));console.log(JSON.stringify({cuts,T:TL.T}));
