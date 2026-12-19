import http from 'http'; import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
// Static server for orbit_3d.html + Terrarium DEM tiles (cached in build/dem, fetched from AWS open data on a miss).
const ROOT=path.dirname(new URL(import.meta.url).pathname), CACHE=path.join(ROOT,'build','dem'); fs.mkdirSync(CACHE,{recursive:true});
http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]);
  const m=u.match(/^\/dem\/(\d+)\/(\d+)\/(\d+)\.png$/);
  let f;
  if(m){ f=`${CACHE}/${m[1]}_${m[2]}_${m[3]}.png`;
    if(!fs.existsSync(f)){ try{execFileSync('curl',['-sSf','-o',f,`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${m[1]}/${m[2]}/${m[3]}.png`])}catch(e){res.writeHead(404);return res.end()} } }
  else f=path.join(ROOT,u==='/'?'index.html':u);
  if(!path.resolve(f).startsWith(ROOT)||!fs.existsSync(f)){res.writeHead(404);return res.end()}
  const ext=path.extname(f); res.writeHead(200,{'Content-Type':{'.png':'image/png','.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'}[ext]||'application/octet-stream','Access-Control-Allow-Origin':'*'});
  fs.createReadStream(f).pipe(res);
}).listen(+(process.env.PORT||8765),()=>console.log('up'));
