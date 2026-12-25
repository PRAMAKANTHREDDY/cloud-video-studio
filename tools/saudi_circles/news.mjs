// node news.mjs : newspaper pages (news.html) -> build/img/np_<id>.png and headline boxes in build/news.js
import {chromium} from 'playwright-core';import fs from 'fs';import path from 'path';
const H=path.dirname(new URL(import.meta.url).pathname),b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1500,height:2000}});
await p.goto('file://'+H+'/news.html');const o={};for(const k of['oil','food','six','cut']){await p.evaluate(k=>show(k),k);await p.waitForTimeout(350);o[k]=await p.evaluate(k=>show(k),k);await p.waitForTimeout(250);await p.screenshot({path:`${H}/build/img/np_${k}.png`})}
fs.writeFileSync(H+'/build/news.js','window.NEWS='+JSON.stringify(o)+';');await b.close();console.log(JSON.stringify(o));
