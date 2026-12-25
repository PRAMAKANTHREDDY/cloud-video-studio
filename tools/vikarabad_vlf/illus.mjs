import {chromium} from 'playwright-core';import fs from 'fs';import path from 'path';const H=path.dirname(new URL(import.meta.url).pathname);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();await p.goto('file://'+H+'/illus.html');
for(const k of['palm','eiffel'])fs.writeFileSync(`${H}/build/${k}_raw.png`,Buffer.from((await p.evaluate(k=>window[k](),k)).split(',')[1],'base64'));await b.close();
