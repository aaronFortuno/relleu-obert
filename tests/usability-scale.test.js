import test from 'node:test';
import assert from 'node:assert/strict';
import {parseScaleInput,scaledBBox,selectionPose,MAX_PROJECT_SCALE} from '../src/selection.js';
import {regionTileCount,maxRegionScale,regionLimitMessage,MAX_REGION_TILES} from '../src/region-limits.js';
import {tileList,completeModelTiles} from '../src/sources.js';
import {treeDimensions} from '../src/tree-scale.js';
import {buildModel} from '../src/geometry.js';
test('one scale field accepts suggestions, custom values and Catalan thousands without a second control',()=>{
  for(const text of ['','Segons el mapa','auto'])assert.equal(parseScaleInput(text),null);
  for(const text of ['1000','1:1000','1:1.000'])assert.equal(parseScaleInput(text),1000);
  assert.equal(parseScaleInput('1:50.000'),50000);assert.equal(parseScaleInput('1:1500,5'),1500.5);
  for(const text of ['1:0','1:100001','abc','1:'])assert.throws(()=>parseScaleInput(text));
});
test('large scales are checked against the same load budget as the sources, with actionable limits',()=>{
  for(const center of [[41.918,3.2075],[65,10],[0,0]])for(const [w,h]of [[150,150],[150,200],[400,400]])for(const rotation of [0,45,90]){
    const max=maxRegionScale(center,w,h,rotation);assert(max>=100&&max<=100000);
    assert.equal(max,maxRegionScale(center,w,h,0));
    const small=selectionPose(scaledBBox(center,w,h,max),rotation);
    assert.equal(regionLimitMessage(small,w,h),'');
    assert.equal(completeModelTiles(small.bbox,small).length,regionTileCount(small.bbox));
    const large=selectionPose(scaledBBox(center,w,h,100000),rotation);assert(regionLimitMessage(large,w,h).includes('capacitat'));assert.throws(()=>tileList(large.bbox),/capacitat actual/);
  }
  assert.equal(regionTileCount([0,0,Infinity,1]),Infinity);
});

test('rotating a complete model keeps the scale and covers the entire rotated crop',()=>{
  const center=[38.79,15.213];
  for(const height of [150,200]){
    const base=scaledBBox(center,200,height,MAX_PROJECT_SCALE);
    assert(regionTileCount(base)<=MAX_REGION_TILES);
    for(const angle of [-135,-45,0,30,45,90,180]){
      const pose=selectionPose(base,angle);
      if(angle===45)assert(regionTileCount(pose.bbox)>MAX_REGION_TILES);
      assert(maxRegionScale(center,200,height,angle)>=MAX_PROJECT_SCALE);
      assert.equal(regionLimitMessage(pose,200,height),'');
      const tiles=completeModelTiles(pose.bbox,pose);
      assert.equal(tiles.length,regionTileCount(pose.bbox));
      assert(tiles.every(t=>t.z===14));
    }
  }
  const large=selectionPose(scaledBBox(center,500,500,MAX_PROJECT_SCALE),45);
  assert.throws(()=>completeModelTiles(large.bbox,large),{code:'REGION_LIMIT'});
});

test('a 20 cm complete-model island crop at 1:30,000 fits without lifting the source tile budget',()=>{
  const center=[38.79,15.213],denominator=MAX_PROJECT_SCALE;
  assert.equal(denominator,30000);
  const island=selectionPose(scaledBBox(center,200,200,denominator));
  assert(Math.abs(island.widthM-6000)<1e-6);
  assert(Math.abs(island.heightM-6000)<1e-6);
  assert(regionTileCount(island.bbox)<=MAX_REGION_TILES);
  assert.equal(regionLimitMessage(island,200,200),'');
  assert.equal(tileList(island.bbox).length,regionTileCount(island.bbox));

  // The new nominal scale does not authorize an oversized physical model.
  const oversized=selectionPose(scaledBBox(center,500,500,denominator));
  assert(regionTileCount(oversized.bbox)>MAX_REGION_TILES);
  assert.throws(()=>tileList(oversized.bbox),/capacitat actual/);
  const localLimit=Math.min(denominator,maxRegionScale(center,500,500));
  const bounded=selectionPose(scaledBBox(center,500,500,localLimit));
  assert(localLimit<denominator);
  assert.equal(regionLimitMessage(bounded,500,500),'');
});
test('procedural crowns scale in real metres instead of keeping a fixed printed diameter',()=>{
  const near=treeDimensions(.1),far=treeDimensions(.05);assert.equal(near.radius/far.radius,2);assert.equal(near.radius/.1,far.radius/.05);assert(near.visible);assert(!treeDimensions(.01).visible);
});
test('tiny crowns are omitted explicitly while forest colour and terrain remain exportable',()=>{
  const bbox=scaledBBox([0,0],150,150,100000),forest={type:'Feature',properties:{sourceLayer:'landcover',class:'wood'},geometry:{type:'Polygon',coordinates:[[[bbox[0],bbox[1]],[bbox[2],bbox[1]],[bbox[2],bbox[3]],[bbox[0],bbox[3]],[bbox[0],bbox[1]]]]}};
  const model=buildModel({meta:{bbox},features:[forest],dem:[{z:0,x:0,y:0,size:2,elev:new Float32Array(4)}]},{size:150,resolution:2,trees:true});assert.equal(model.treeCount,0);assert(model.categories.some(c=>c.id==='forest'));assert(model.categories.some(c=>c.id==='terrain'));assert(model.warnings.some(w=>w.includes('massa petits')));assert.equal(model.provenance.treeRepresentation.omittedBelowThreshold,true);
});
