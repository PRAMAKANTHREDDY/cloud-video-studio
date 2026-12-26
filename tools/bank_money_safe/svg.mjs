// node svg.mjs in.svg out.png : draws a logo file at 1200 px wide on a transparent background
import {chromium} from 'playwright-core';import fs from 'fs';
const [i,o]=process.argv.slice(2);const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1200,height:1200}});
await p.setContent(`<body style="margin:0;background:transparent"><img id=l style="width:1200px;display:block" src="data:image/svg+xml;base64,${fs.readFileSync(i).toString('base64')}">`);await p.waitForTimeout(100);await p.locator('#l').screenshot({path:o,omitBackground:true});await b.close();
