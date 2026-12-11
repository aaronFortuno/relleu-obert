// Compare the generated triangle field with the same served elevation data.
// No real-model STL/3MF exports. Run one case at a time.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import decodeWebp,{init} from '@jsquash/webp/decode.js';
import {encode} from 'fast-png';
import {loadPreferredTerrain} from '../src/terrain-provider.js';
import {decodeDEMTile} from '../src/dem-decoder.js';
import {createElevationSampler,prepareElevationTiles,createTerrainField} from '../src/elevation.js';
import {localRasterSampler} from '../src/local-raster.js';
import {refineTerrainGrid} from '../src/terrain-refinement.js';
import {physicalBBox} from '../src/selection.js';

const cases={
  stromboli:{center:[38.79300803132271,15.214812383599703],span:5.92,width:200,height:200,marine:true},
  pedraforca:{center:[42.237,1.704],span:1.5,width:150,height:150}
};
const id=process.argv[2];assert(cases[id],'Use: measure-terrain-refinement.mjs stromboli|pedraforca');
const {center,span,width,height,marine}=cases[id],bbox=physicalBBox(center,span,span),zScale=width/(span*1000);
await init(await WebAssembly.compile(await readFile(new URL('../node_modules/@jsquash/webp/codec/dec/webp_dec.wasm',import.meta.url))));
const terrain=await loadPreferredTerrain(bbox,async(blob,tile)=>decodeDEMTile(await blob.arrayBuffer(),tile,decodeWebp),fetch,()=>{},()=>false,{zooms:[14]});
const source=terrain.raster?localRasterSampler(terrain.raster):createElevationSampler(prepareElevationTiles(terrain.tiles).tiles);
const at=(x,y)=>{
  const h=source(bbox[0]+x/width*(bbox[2]-bbox[0]),bbox[1]+y/height*(bbox[3]-bbox[1]));
  return marine?Math.max(0,h):h;
};
const samples=[];
for(let y=0;y<257;y++)for(let x=0;x<257;x++){
  const px=(x+.37)/257*width,py=(y+.61)/257*height,h=at(px,py);
  if(!marine||h>100)samples.push([px,py,h]);
}
const error=field=>{
  const values=samples.map(([x,y,h])=>Math.abs(h-field.sample(x,y))*zScale).sort((a,b)=>a-b);
  return {samples:values.length,rmsMM:Math.sqrt(values.reduce((sum,value)=>sum+value*value,0)/values.length),
    p95MM:values[Math.floor(values.length*.95)],maxMM:values.at(-1)};
};
const resolution=96,before=createTerrainField({width,height,resolution,at});
const start=performance.now();
const refined=refineTerrainGrid({width,height,resolution,at,zScale,toleranceMM:.08,maxCells:65536,maxAxis:384});
const milliseconds=performance.now()-start;
const after=createTerrainField({width,height,resolution,at,grid:refined.grid});
const result={id,bbox,width,height,scale:1e3/zScale,terrain:terrain.metadata,
  before:error(before),after:error(after),refinement:{...refined.metadata,milliseconds}};
assert(result.after.p95MM<result.before.p95MM*.7,'The independent p95 error must improve substantially');
assert((refined.grid.x.length-1)*(refined.grid.y.length-1)<=65536);
const directory=new URL('../output/terrain-refinement/',import.meta.url);await mkdir(directory,{recursive:true});
await writeFile(new URL(id+'.json',directory),JSON.stringify(result,null,2)+'\n');

// Top-down layer contours from the same piecewise-planar samplers. A small
// window on the southern slope makes the old diagonal pattern comparable.
const side=420,pixels=new Uint8Array(side*2*side*3),lo=[.25,.25],extent=.4;
for(const [panel,field] of [before,after].entries())for(let row=0;row<side;row++)for(let col=0;col<side;col++){
  const x=(lo[0]+extent*col/side)*width,y=(lo[1]+extent*(side-1-row)/side)*height;
  const heightMM=field.sample(x,y)*zScale;
  const near=field.sample(x+width*extent/side,y)*zScale;
  const below=field.sample(x,y+height*extent/side)*zScale;
  const edge=Math.floor(heightMM/.2)!==Math.floor(near/.2)||Math.floor(heightMM/.2)!==Math.floor(below/.2);
  pixels.set(edge?[24,57,38]:[95,156,111],(row*side*2+panel*side+col)*3);
}
await writeFile(new URL(id+'-contours.png',directory),encode({width:side*2,height:side,channels:3,data:pixels}));
console.log(JSON.stringify(result,null,2));
