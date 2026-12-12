import test from 'node:test';
import assert from 'node:assert/strict';
import {buildModel,updatePureRelief} from '../src/geometry.js';
import {physicalBBox} from '../src/selection.js';
import {localRasterSampler} from '../src/local-raster.js';

const bbox=physicalBBox([42,2],1,1),size=100,side=65;
const at=(x,y)=>[bbox[0]+x/size*(bbox[2]-bbox[0]),bbox[1]+y/size*(bbox[3]-bbox[1])];
const raster={epsg:4326,width:side,height:side,pixelIsArea:false,
  affine:[(bbox[2]-bbox[0])/(side-1),0,bbox[0],0,(bbox[3]-bbox[1])/(side-1),bbox[1]],
  values:Float32Array.from({length:side*side},(_,i)=>100+18*Math.sin(i%side*.4)+11*Math.cos(Math.floor(i/side)*.34))};
const options={size,pureRelief:true,resolution:24,exaggeration:1,trees:false};
const region={meta:{bbox},terrainRaster:raster};
const line=(id,y,properties)=>({id,properties,geometry:{type:'LineString',coordinates:[at(0,y),at(100,y)]}});

function sampleTop(part){
  const {vertices,faces}=part,triangles=[];
  for(let i=0;i<faces.length;i+=3){
    const [a,b,c]=Array.from(faces.subarray(i,i+3),index=>vertices.subarray(index*3,index*3+3));
    const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(det>1e-8)triangles.push({a,b,c,det});
  }
  return (x,y)=>{
    let height=-Infinity;
    for(const {a,b,c,det}of triangles){
      const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det;
      const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/det;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
        height=Math.max(height,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
    }
    return height;
  };
}

test('pure extra detail uses fresh source elevations and keeps its sampled field during layer edits',()=>{
  const before=buildModel(region,options),after=buildModel(region,{...options,refineTerrain:true});
  assert.equal(before.reliefGrid.resolution,24);
  assert.equal(before.provenance.terrainSampling.requested,false);
  assert(after.reliefGrid.resolution>24);
  assert(after.provenance.terrainSampling.refined);
  assert.equal(after.provenance.reliefSampling.columns,after.reliefGrid.resolution);
  const source=localRasterSampler(raster);
  function rms(model){
    const sample=sampleTop(model.categories.find(p=>p.id==='terrain'));
    let squared=0,count=0;
    for(let y=0;y<27;y++)for(let x=0;x<29;x++){
      const px=(x+.37)/29*size,py=(y+.61)/27*size;
      const expected=5+(source(...at(px,py))-model.provenance.verticalReference.originMeters)*.1;
      squared+=(sample(px,py)-expected)**2;count++;
    }
    return Math.sqrt(squared/count);
  }
  assert(rms(after)<rms(before)*.7,'Extra detail must reduce source error at independent off-grid points.');
  const edited=updatePureRelief(after,{waterwayDetail:'permanent'});
  assert.strictEqual(edited.reliefGrid.heights,after.reliefGrid.heights);
  assert.strictEqual(edited.reliefVegetationContext.metres,after.reliefVegetationContext.metres);
  assert.equal(edited.provenance.options.refineTerrain,true);
});

test('water selection updates only layer geometry while keeping elevation data, river and unknown flow status',()=>{
  const flat={...raster,values:new Float32Array(side*side).fill(100)};
  const waterways=[line('river',20,{class:'river'}),line('permanent-stream',45,{class:'stream',intermittent:0}),
    line('torrent',70,{class:'stream',intermittent:1}),line('unknown-status',85,{class:'stream'})];
  const initial=buildModel({...region,terrainRaster:flat,waterways},{...options,waterwayDetail:'all'});
  assert.equal(initial.provenance.streamCount,4);
  const permanent=updatePureRelief(initial,{waterwayDetail:'permanent'});
  assert.equal(permanent.provenance.streamCount,3);
  const rivers=updatePureRelief(permanent,{waterwayDetail:'rivers'});
  assert.equal(rivers.provenance.streamCount,1);
  for(const edited of [permanent,rivers]){
    assert.strictEqual(edited.reliefGrid.heights,initial.reliefGrid.heights);
    assert.strictEqual(edited.reliefVegetationContext.metres,initial.reliefVegetationContext.metres);
    assert.deepEqual(edited.provenance.verticalReference,initial.provenance.verticalReference);
  }
  const water=sampleTop(rivers.categories.find(p=>p.id==='inland-water'));
  const terrain=sampleTop(rivers.categories.find(p=>p.id==='terrain'));
  assert(Math.abs(water(50,20)-5)<1e-4,'A watercourse at the lowest elevation must preserve the configured minimum model height.');
  assert(Math.abs(terrain(50,20)-4.35)<1e-4,'A solid earth bed must remain under the water.');
  assert(Math.abs(terrain(50,70)-5)<1e-4,'Removing a torrent must restore the original surface.');
  const thinBase=buildModel({...region,terrainRaster:flat,waterways},{...options,baseThickness:2});
  assert(Math.abs(sampleTop(thinBase.categories.find(p=>p.id==='inland-water'))(50,20)-2)<1e-4,
    'Water must preserve a custom base thickness at the lowest elevation.');
  const removed=updatePureRelief(rivers,{streams:false});
  assert(!removed.categories.some(p=>p.id==='inland-water'));
  assert(Math.abs(sampleTop(removed.categories.find(p=>p.id==='terrain'))(50,20)-5)<1e-4);
  assert.throws(()=>updatePureRelief(removed,{waterwayDetail:'imaginary'}));
});
