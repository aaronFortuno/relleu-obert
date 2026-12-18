// Run one case per process to isolate the peak RSS. No network, UI or slicer.
import {createHash} from 'node:crypto';
import {buildModel,updateVegetation} from '../src/geometry.js';
import {groupMaterials} from '../src/materials.js';

const mode=process.argv[2]??'terrain';
if(!['terrain','forest','mixed','pure','rajadell'].includes(mode))throw Error('Use terrain, forest, mixed, pure or rajadell');
const extent=.018,side=65,bbox=[0,0,extent,extent];
const localDEM={width:side,height:side,epsg:4326,pixelIsArea:false,metadata:{},
  affine:[extent/(side-1),0,0,0,extent/(side-1),0],
  values:Float32Array.from({length:side*side},(_,i)=>200+17*Math.sin(i%side*.6)+24*Math.cos(Math.floor(i/side)*.71))};
const polygon=(properties,ring)=>({type:'Feature',properties,geometry:{type:'Polygon',
  coordinates:[ring.map(([x,y])=>[x*extent/200,y*extent/200])]}});
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
const features=[];
if(mode!=='terrain')features.push(polygon({sourceLayer:'landcover',class:'wood'},
  mode==='forest'?rect(0,0,200,200):[[0,0],[199,0],[199,196],[0,0]]));
if(mode==='mixed'){
  features.push(polygon({sourceLayer:'water',class:'lake'},rect(60,40,43,38)));
  for(let i=0;i<100;i++)features.push(polygon({sourceLayer:'building',render_height:9},
    rect(6+i%10*8,105+Math.floor(i/10)*8,5.3,4.7)));
  features.push({type:'Feature',properties:{sourceLayer:'transportation',class:'secondary'},
    geometry:{type:'LineString',coordinates:[[0,.016],[.005,.014],[.017,.009]]}});
}
let api=null,data={meta:{bbox},localDEM,features};
let options={size:200,resolution:mode==='forest'?36:96,trees:mode!=='terrain',density:1,
  estimatedTunnels:false,majorRoads:false,exaggeration:1.5};
if(mode==='pure'){
  data.terrainRaster=localDEM;
  data.forests=features;
  options.pureRelief=true;
  options.resolution=384;
}
if(mode==='rajadell'){
  const {readFile}=await import('node:fs/promises');
  const {default:decode,init}=await import('@jsquash/webp/decode.js');
  const {loadRegion}=await import('../src/sources.js');
  const {decodeDEMTile}=await import('../src/dem-decoder.js');
  const {default:Module}=await import('manifold-3d');
  await init(await WebAssembly.compile(await readFile('node_modules/@jsquash/webp/codec/dec/webp_dec.wasm')));
  api=await Module();api.setup();
  const prior=globalThis.fetch;
  try{
    globalThis.fetch=async url=>new Response(await readFile(new URL('../public/'+String(url).replace(/^\.\//,''),import.meta.url)));
    data=await loadRegion({sample:'eix-diagonal',buildingSource:'osm',
      decodeElevation:async(blob,tile)=>decodeDEMTile(await blob.arrayBuffer(),tile,decode)});
  }finally{globalThis.fetch=prior;}
  options={size:150,widthMM:150,heightMM:150,resolution:24,trees:true,density:1,exaggeration:1.5};
}
const start=performance.now();
let surface;
const model=buildModel(data,options,()=>{},api,event=>{
  if(event.phase==='terrain.surfaces'&&event.event==='end')surface=event.milliseconds;
});
const built=performance.now();
const grouped=groupMaterials(model,1);
const merged=performance.now();
const strokes=Array.from({length:120},(_,i)=>({mode:i%31===0?'erase':'add',
  x:15+i*1.35,y:140+20*Math.sin(i/15),density:.5,radius:5,gesture:Math.floor(i/31)}));
const edited=options.trees?updateVegetation(model,{strokes}):null;
const end=performance.now();
const digest=parts=>{
  const hash=createHash('sha256');
  for(const p of parts)hash.update(p.id).update(p.vertices).update(p.faces);
  return hash.digest('hex').slice(0,20);
};
console.log(JSON.stringify({mode,triangles:model.triangles,trees:model.treeCount,build:Math.round(built-start),
  surfaces:surface===undefined?null:Math.round(surface),group:Math.round(merged-built),brush:Math.round(end-merged),
  rssMiB:Math.round(process.resourceUsage().maxRSS/1024),
  original:digest(model.categories),grouped:digest(grouped.parts),edited:edited&&digest(edited.categories)}));
