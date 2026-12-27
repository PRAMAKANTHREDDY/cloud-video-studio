// node shotlist.mjs : prints the cut list, the length and the key-sound times as JSON, read from shots.js and build/data.js
import fs from 'fs';const R=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');const window={};
const o=new Function('window',R('build/data.js').replace('window.TL=','var TL=window.TL=')+';'+R('shots.js')+';return {cuts:window.CUTS.map(x=>+x.toFixed(3)),T:TL.T,cues:window.CUES,W:TL.W}');console.log(JSON.stringify(o(window)));
