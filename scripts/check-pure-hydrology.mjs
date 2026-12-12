// Real source/model checks only; deliberately no STL or 3MF exports.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import decodeWebp,{init} from '@jsquash/webp/decode.js';
import {decodeDEMTile} from '../src/dem-decoder.js';
import {loadRegion} from '../src/sources.js';
import {buildModel,updatePureRelief} from '../src/geometry.js';
import {scaledBBox,selectionPose} from '../src/selection.js';

const cases={rajadell:{center:[41.71792,1.78391],scale:10000},
  stromboli:{center:[38.79300803132271,15.214812383599703],scale:30000}};
const [id,quality='extra']=process.argv.slice(2);
assert(cases[id]&&['base','extra'].includes(quality),'Use: check-pure-hydrology.mjs rajadell|stromboli base|extra');
const {center,scale}=cases[id],widthMM=200,heightMM=200;
const pose=selectionPose(scaledBBox(center,widthMM,heightMM,scale,[100,500000]),0);
const originalFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{
  if(!String(url).startsWith('./'))return originalFetch(url,options);
  try{return new Response(await readFile(new URL('../public/'+String(url).slice(2),import.meta.url)));}
  catch(error){if(error.code!=='ENOENT')throw error;return new Response(null,{status:404});}
};
await init(await WebAssembly.compile(await readFile(new URL('../node_modules/@jsquash/webp/codec/dec/webp_dec.wasm',import.meta.url))));
const startSource=performance.now();
const data=await loadRegion({sample:false,bbox:pose.bbox,pureRelief:true,
  decodeElevation:async(blob,tile)=>decodeDEMTile(await blob.arrayBuffer(),tile,decodeWebp)},()=>{});
const sourceMilliseconds=performance.now()-startSource;
const options={size:200,widthMM,heightMM,selectionPose:pose,pureRelief:true,resolution:384,
  exaggeration:1,baseThickness:5,streams:true,streamWidth:1,waterwayDetail:'all',trees:false,refineTerrain:quality==='extra'};
const started=performance.now();
const model=buildModel(data,options,message=>console.log(id,message));
const geometryMilliseconds=performance.now()-started;
for(const part of model.categories){
  assert(part.vertices.every(Number.isFinite),part.id+': non-finite vertex');
  assert(part.faces.every(index=>index<part.vertices.length/3),part.id+': invalid index');
}
const sourceClasses={};
for(const {properties:p={}}of data.waterways||[]){const key=p.waterway||p.class||'unknown';sourceClasses[key]=(sourceClasses[key]||0)+1;}
const water=model.categories.find(part=>part.id==='inland-water');
if(id==='rajadell')assert(water?.faces.length,'Missing mapped flowing water in the Rajadell check');
const updateStart=performance.now(),filtered=updatePureRelief(model,{waterwayDetail:'permanent'});
const updateMilliseconds=performance.now()-updateStart;
assert.strictEqual(model.reliefGrid.heights,filtered.reliefGrid.heights);
assert.strictEqual(model.reliefVegetationContext.metres,filtered.reliefVegetationContext.metres);
assert(filtered.provenance.streamCount<=model.provenance.streamCount);
const report={id,quality,center,scale,widthMM,heightMM,resolution:options.resolution,
  terrain:data.meta.terrain,sourceClasses,sourceMilliseconds,geometryMilliseconds,updateMilliseconds,
  triangles:model.triangles,terrainSampling:model.provenance.terrainSampling,
  streams:{all:model.provenance.streamCount,withoutIntermittent:filtered.provenance.streamCount},
  layers:model.categories.map(part=>({id:part.id,triangles:part.faces.length/3})),
  sourceWarnings:data.meta.sourceWarnings};
const folder=new URL('../output/pure-hydrology/',import.meta.url);await mkdir(folder,{recursive:true});
await writeFile(new URL(id+'-'+quality+'.json',folder),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
