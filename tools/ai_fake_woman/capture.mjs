// node capture.mjs out_dir : real pages at phone width, full-length PNG plus boxes.json (word boxes in CSS px) for the markers.
import {chromium} from 'playwright-core';import fs from 'fs';
const O=process.argv[2];fs.mkdirSync(O,{recursive:true});
const J={runway:['https://runway.com/research/theturingreel',['1,043','randomized order','57.1%','99 participants','9.5%','Turing']],
 dtnext:['https://www.dtnext.in/news/chennai/romance-fraud-tinder-swindler-couple-cheats-chennai-techie-of-rs-27-lakh-arrested',['Rs 27 lakh','27 lakh','AI-altered','software professional','Tinder','arrested']],
 kym:['https://knowyourmeme.com/memes/ai-will-smith-eating-spaghetti',['ModelScope','March 23rd, 2023','chaindrop']],
 wiki:['https://en.wikipedia.org/wiki/Will_Smith_Eating_Spaghetti_test',['ModelScope','2023']]};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',proxy:{server:process.env.HTTPS_PROXY},args:['--no-sandbox']}),B={};
await Promise.all(Object.entries(J).map(async([k,[u,Q]])=>{try{const p=await(await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:3})).newPage();const r=await p.goto(u,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(4000);
 await p.evaluate(async()=>{for(let y=0;y<9000;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,200))}scrollTo(0,0)});await p.waitForTimeout(1500);
 for(const n of [/reject all/i,/decline/i,/do not accept/i,/necessary only/i]){const e=p.getByRole('button',{name:n}).first();if(await e.isVisible().catch(()=>0)){await e.click();await p.waitForTimeout(1200);break}}
 await p.evaluate(()=>{for(const e of document.querySelectorAll('*')){const s=getComputedStyle(e);if(s.position=='fixed')e.style.display='none';if(s.position=='sticky')e.style.position='static'}});
 const res=await p.evaluate(Q=>{const o=[],w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())for(const q of Q){let i=-1;while((i=n.data.indexOf(q,i+1))>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+q.length);for(const c of r.getClientRects())if(c.width>3)o.push([q,c.x,c.y+scrollY,c.width,c.height,n.data.slice(Math.max(0,i-60),i+90)])}}return o},Q);
 const media=await p.evaluate(()=>[...document.querySelectorAll('video,video source,img,iframe')].map(e=>e.currentSrc||e.src).filter(Boolean));
 B[k]={status:r.status(),title:await p.title(),boxes:res,media};await p.screenshot({path:`${O}/${k}.png`,clip:{x:0,y:0,width:430,height:4200},fullPage:true})}catch(e){B[k]={error:String(e).slice(0,300)}}}));
fs.writeFileSync(O+'/boxes.json',JSON.stringify(B,null,1));await b.close();
