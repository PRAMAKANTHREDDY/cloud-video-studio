// prints the cut times and the total length: node cuts.mjs
import fs from 'fs';import vm from 'vm';
const H=new URL('.',import.meta.url).pathname,w={};
vm.runInNewContext(fs.readFileSync(H+'build/map.js','utf8')+fs.readFileSync(H+'build/lines.js','utf8')+fs.readFileSync(H+'build/clips.js','utf8')+fs.readFileSync(H+'shots.js','utf8')+';window.T=TL.T;window.L=TL.L;window.W=TL.W',{window:w});
console.log(JSON.stringify({cuts:w.CUTS,T:w.T,L:w.L,W:w.W,CUES:w.CUES}));
