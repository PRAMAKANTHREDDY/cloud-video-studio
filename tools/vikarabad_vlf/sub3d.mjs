import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import path from 'path';
// renders every submarine view to build/sub_<view>_raw.png
const V=path.dirname(new URL(import.meta.url).pathname)+'/',N=V+'node_modules/three/';
http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u.startsWith('/addons/')?N+'examples/jsm/'+u.slice(8):u.startsWith('/three')?N+'build'+u:V+u.slice(1);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':'text/javascript'});r.end(fs.readFileSync(f))}).listen(8123);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const p=await b.newPage({viewport:{width:2400,height:1200}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/sub3d.html');await p.waitForFunction('window.ok',{timeout:60000});
const A={};for(const v of await p.evaluate('views')){const[d,x,y]=await p.evaluate(v=>shot(v),v);A[v]=[x,y];fs.writeFileSync(V+`build/sub_${v}_raw.png`,Buffer.from(d.split(',')[1],'base64'))}fs.writeFileSync(V+'build/sub_tips.json',JSON.stringify(A));await b.close();process.exit()
