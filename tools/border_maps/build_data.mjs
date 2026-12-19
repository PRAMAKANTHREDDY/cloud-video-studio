// Builds build/data.js for flat_border.html and orbit_3d.html.
// India = assets/maps/india_official.json (Survey of India outline, repo rule). China / Pakistan =
// assets/maps/neighbours_trimmed.json. Every other country, the LAC line, Aksai Chin outline, rivers
// and lakes come from Natural Earth 10m (public domain). No other polygon covers India's official area.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import * as d3 from 'd3'; import * as topo from 'topojson-server'; import * as tc from 'topojson-client';
const HERE=path.dirname(new URL(import.meta.url).pathname), ROOT=path.resolve(HERE,'../..');
const B=path.join(HERE,'build'), RAW=path.join(B,'raw'); fs.mkdirSync(RAW,{recursive:true});
const NE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const BBOX=[50,0,125,55];
for(const f of ['ne_10m_admin_0_countries','ne_10m_admin_0_disputed_areas','ne_10m_lakes','ne_10m_rivers_lake_centerlines']){
  const p=path.join(RAW,f+'.geojson'); if(!fs.existsSync(p)) execFileSync('curl',['-sSfL','-o',p,NE+f+'.geojson']);
}
const ms=(inp,out,extra)=>execFileSync('npx',['mapshaper','-i',path.join(RAW,inp+'.geojson'),'-clip',`bbox=${BBOX}`,...extra,'-o',path.join(B,out),'format=geojson','precision=0.0001'],{cwd:HERE,stdio:'pipe'});
ms('ne_10m_admin_0_countries','countries_ne.json',['-filter-fields','NAME,ADM0_A3']);
ms('ne_10m_admin_0_disputed_areas','disputed.json',['-filter-fields','NAME,BRK_NAME,NOTE_BRK']);
ms('ne_10m_lakes','lakes.json',['-filter','scalerank<=6','-filter-fields','name,scalerank']);
ms('ne_10m_rivers_lake_centerlines','rivers.json',['-filter','scalerank<=6','-filter-fields','name,scalerank']);
const rd=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const ne=rd(path.join(B,'countries_ne.json'));
const official=rd(path.join(ROOT,'assets/maps/india_official.json'));
const nb=rd(path.join(ROOT,'assets/maps/neighbours_trimmed.json'));
// d3 wants clockwise outer rings: reverse any ring whose spherical area is > hemisphere
function rewind(f){const g=f.geometry; if(!g) return f; const ps=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
  for(const poly of ps) poly.forEach(r=>{ if(d3.geoArea({type:'Polygon',coordinates:[r]})>2*Math.PI) r.reverse(); }); return f;}
const PROBES=[[74.31,35.92],[75.63,35.30],[79.30,35.20],[73.47,34.37],[77.58,34.16],[77.10,35.40]];
const india={type:'Feature',properties:{name:'India',ADM0_A3:'IND'},geometry:official.features[0].geometry};
const china={type:'Feature',properties:{name:'China',ADM0_A3:'CHN'},geometry:nb.features.find(f=>f.properties.name==='China').geometry};
const pak={type:'Feature',properties:{name:'Pakistan',ADM0_A3:'PAK'},geometry:nb.features.find(f=>f.properties.name==='Pakistan').geometry};
[india,china,pak].forEach(rewind); ne.features.forEach(rewind);
const others=ne.features.filter(f=>!['IND','CHN','PAK','KAS'].includes(f.properties.ADM0_A3));
const countries=[...others,pak,china,india];
for(const f of countries) if(f!==india) for(const p of PROBES) if(d3.geoContains(f,p)) throw new Error(`${f.properties.NAME||f.properties.name} covers India probe ${p}`);
for(const p of PROBES) if(!d3.geoContains(india,p)) throw new Error('official India misses '+p);
// LAC = de facto India/China line (Natural Earth admin-0 India vs China shared edge)
const sub=ne.features.filter(f=>['IND','CHN'].includes(f.properties.ADM0_A3));
const t=topo.topology({c:{type:'FeatureCollection',features:sub}},1e6);
const lac=tc.mesh(t,t.objects.c,(a,b)=>a!==b);
const disp=rd(path.join(B,'disputed.json')); const aksai=disp.features.filter(f=>['Aksai Chin','Shaksam Valley'].includes(f.properties.BRK_NAME)).map(rewind);
const lakes=rd(path.join(B,'lakes.json')); lakes.features.forEach(rewind);
const out={countries:{type:'FeatureCollection',features:countries},lac,aksai:{type:'FeatureCollection',features:aksai},rivers:rd(path.join(B,'rivers.json')),lakes};
fs.writeFileSync(path.join(B,'data.js'),'window.DATA='+JSON.stringify(out));
console.log('build/data.js', (fs.statSync(path.join(B,'data.js')).size/1e6).toFixed(1)+' MB; India = india_official, probes OK');
// Natural Earth intermediates show India without Gilgit-Baltistan / Aksai Chin: delete them so the repo
// India map scan (scripts/gate/repo_scan.py) never sees them, even in a working copy.
for(const f of ['countries_ne.json','disputed.json','lakes.json','rivers.json']) fs.rmSync(path.join(B,f),{force:true});
fs.rmSync(RAW,{recursive:true,force:true});
