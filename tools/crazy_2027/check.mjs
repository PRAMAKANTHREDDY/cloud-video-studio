// node check.mjs : prints the cut list as JSON (start of every shot, end of video)
import fs from 'fs';import vm from 'vm';const w={};const src=['build/lines.js','place.js','shots.js'].map(f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
const L=(lo,la)=>[lo,la];const c={window:w,LL:L,AP:[0,0],console};c.TL=undefined;vm.createContext(c);vm.runInContext(src.replace('window.TL=','var TL=window.TL=')+';window.O={cuts:window.CUTS,T:TL.T}',c);console.log(JSON.stringify(w.O));
