import test from 'node:test';
import assert from 'node:assert/strict';
import {reliefParts,splitPureRelief} from '../src/pure-relief-mesh.js';
import {reliefStreamPart,reliefStreamStrips} from '../src/relief-streams.js';
import {tilePlan} from '../src/selection.js';
import {auditPart,signedVolume} from '../src/solid-audit.js';

const rectangle=(x0,y0,x1,y1)=>[[[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]]];
const near=(a,b,label)=>assert(Math.abs(a-b)<2e-4,`${label}: ${a} != ${b}`);
function gridWithChannel({forest=false,polygon=rectangle(0,12.75,40,13.25)}={}){
  const resolution=4,width=40,height=40;
  const grid={resolution,width,height,heights:new Float64Array(25).fill(10),
    diagonals:new Uint8Array(16),forestWeights:forest?new Float32Array(25).fill(1):null};
  grid.streamStrips=reliefStreamStrips([polygon],width,height,resolution);
  return grid;
}
function surfaceAt(part,x,y){
  if(!part)return null;
  const {vertices,faces}=part;let z=null;
  for(let i=0;i<faces.length;i+=3){
    const [a,b,c]=Array.from(faces.subarray(i,i+3),index=>vertices.subarray(index*3,index*3+3));
    const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(det<=1e-9)continue;
    const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det;
    const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/det;
    if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)z=Math.max(z??-Infinity,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
  return z;
}
const volume=parts=>parts.reduce((sum,p)=>sum+signedVolume(p.vertices,p.faces),0);

test('flowing water replaces an exact surface strip above a solid bed, with and without forest skins',()=>{
  for(const forest of [false,true]){
    const grid=gridWithChannel({forest}),parts=reliefParts(grid),find=id=>parts.find(p=>p.id===id);
    for(const part of parts)assert.deepEqual(auditPart(part).errors,[],part.id);
    const water=find('inland-water');
    near(surfaceAt(water,17,13),9.70,'recessed water surface');
    near(surfaceAt(find('terrain'),17,13),9.35,'solid terrain bed');
    if(forest)assert.equal(surfaceAt(find('forest'),17,13),null,'Forest must not cover the water.');
    near(surfaceAt(find(forest?'forest':'terrain'),17,12.4),10,'bank outside the exact strip');
    near(signedVolume(water.vertices,water.faces),40*.5*.35,'water volume');
    near(volume(parts),40*40*10-40*.5*.30,'only the shallow channel is excavated');
    const bounds=auditPart(water).bbox;
    near(bounds.min[2],9.35,'no water below the surface skin');near(bounds.max[2],9.7,'no raised water rim');
  }
});

test('an isolated water polygon inside one terrain triangle leaves a properly capped hole in the dry skin',()=>{
  const grid=gridWithChannel({polygon:rectangle(12,2,16,6)}),parts=reliefParts(grid);
  for(const part of parts)assert.deepEqual(auditPart(part).errors,[],part.id);
  near(surfaceAt(parts.find(p=>p.id==='terrain'),14,4),9.35,'bed through a skin hole');
  near(surfaceAt(parts.find(p=>p.id==='inland-water'),14,4),9.7,'water in a skin hole');
  near(volume(parts),16000-16*.3,'hole and water volume');
});

test('manual cuts through a sloping narrow channel share the same water and bank profiles',()=>{
  const grid=gridWithChannel();
  for(let j=0;j<=4;j++)for(let i=0;i<=4;i++)grid.heights[j*5+i]=10+i*.7+j*.4;
  grid.centreHeights=new Float64Array(16).fill(NaN);grid.centreHeights[5]=12.5;
  grid.diagonals=Uint8Array.from({length:16},(_,i)=>i%2);
  const model={width:40,height:40,reliefGrid:grid,provenance:{}};
  const plan=tilePlan(40,40,{columns:[17,23],rows:[40]});
  const pieces=splitPureRelief(model,plan);
  assert.equal(pieces.length,2);
  for(const piece of pieces)for(const part of piece.parts)assert.deepEqual(auditPart(part).errors,[],part.id);
  near(pieces.reduce((sum,p)=>sum+volume(p.parts),0),volume(reliefParts(grid)),'volume across a fractional cut');
  for(const id of ['terrain','inland-water']){
    const left=pieces[0].parts.find(p=>p.id===id),right=pieces[1].parts.find(p=>p.id===id);
    for(const y of id==='terrain'?[8,13,18]:[12.8,13,13.2])
      near(surfaceAt(left,17,y),surfaceAt(right,0,y),id+' profile at the print cut');
  }
});

test('drawing overlays keep their original relief and prevent a hidden channel beneath their priority area',()=>{
  const grid=gridWithChannel();
  grid.routeStrips=reliefStreamStrips([rectangle(19.5,0,20.5,40)],40,40,4);
  const parts=reliefParts(grid),find=id=>parts.find(p=>p.id===id);
  assert.equal(surfaceAt(find('inland-water'),20,13),null);
  near(surfaceAt(find('terrain'),20,13),10,'terrain remains beneath the route');
  near(surfaceAt(find('route'),20,13),10.36,'route relief is unchanged');
  const trail=reliefStreamPart(grid,{left:0,bottom:0,right:4,top:4},grid.routeStrips,.20);
  near(auditPart(trail).bbox.min[2],9.88,'drawing overlay keeps its original embed');
  near(auditPart(trail).bbox.max[2],10.20,'drawing overlay keeps its original raise');
  const bare={...grid,channelStrips:grid.streamStrips,channelExclusions:[grid.routeStrips],
    streamStrips:null,routeStrips:null};
  near(surfaceAt(reliefParts(bare).find(p=>p.id==='terrain'),20,13),10,'bare rendering retains the same exclusions');
});
