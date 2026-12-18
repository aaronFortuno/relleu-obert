import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync,strFromU8} from 'fflate';
import {defaultAssignments,defaultReliefAssignments} from '../src/materials.js';
import {stlZip} from '../src/export.js';
import {readProjectLink} from '../src/project-link.js';
import {recoveryLink} from '../src/recovery-settings.js';

const address='https://example.test/workshop/';
const pose={center:[41,2],rotation:-45,widthM:2000,heightM:1500};
const provenance={
  buildingSource:'osm',materials:{requested:4,assignments:defaultAssignments(4)},
  options:{pureRelief:false,selectionPose:pose,widthMM:200,heightMM:150,resolution:96,
    streams:true,streamWidth:1,exaggeration:1.5,roadRise:0,railRise:.5,estimatedTunnels:true,
    majorRoads:true,buildingMode:'source',maxBuildingHeight:5,trees:true,treeType:'mixed',brushDensity:.5},
};
const read=p=>readProjectLink(new URL(recoveryLink(address,p)).hash);

test('Legacy STL sidecar restores the oriented crop and materials, excluding annotations and unrelated URLs',()=>{
  const settings=read({...provenance,name:'Private place',url:'https://invalid.test/',
    options:{...provenance.options,strokes:[{x:1,y:2}],userRoute:[{lat:41,lon:2}]}});
  assert.deepEqual(settings.pose,pose);
  assert.equal(settings.sizePreset,'20x15');
  assert.equal(settings.options.exaggeration,1.5);
  assert.equal(settings.options.detail,56);
  assert.equal(settings.options.railRise,.5);
  assert.equal(settings.options.exportFormat,'stl');
  assert.deepEqual(settings.materials.assignments,defaultAssignments(4));
  assert.deepEqual(settings.strokes,[]);
  assert.equal(settings.userRoute,undefined);
  assert.equal(settings.placeName,undefined);
  assert.deepEqual(settings.print,{baseThickness:5,cuts:{}});
});

test('A relief tile restores the whole assembly with custom cuts, without changing its STL header',()=>{
  const part={id:'terrain',vertices:new Float32Array([0,0,0,1,0,0,0,1,0]),faces:new Uint32Array([0,1,2])};
  const cuts={columns:[300,300,200]};
  const source={...provenance,printCuts:cuts,tile:{width:300,height:200},buildingSource:null,
    materials:{requested:6,assignments:defaultReliefAssignments(6)},
    options:{...provenance.options,pureRelief:true,buildingMode:'none',widthMM:800,heightMM:200,
      selectionPose:{...pose,widthM:80000,heightM:20000},resolution:384,baseThickness:4.5}};
  const files=unzipSync(stlZip({parts:[part],provenance:source}));
  assert.ok(files['terrain.stl'].slice(0,80).every(x=>x===0));
  const settings=read(JSON.parse(strFromU8(files['provenance.json'])));
  assert.equal(settings.sizePreset,'80x20');
  assert.equal(settings.options.detail,36);
  assert.equal(settings.options.split,true);
  assert.deepEqual(settings.print,{baseThickness:4.5,cuts});
  assert.deepEqual(settings.reliefMaterials.assignments,defaultReliefAssignments(6));
});

test('Missing or inconsistent metadata does not invent an orientation from the bounding box',()=>{
  for(const p of [null,{},[],{...provenance,bbox:[1,2,3,4],options:{}},
    {...provenance,printCuts:{columns:[501]}},
    {...provenance,options:{...provenance.options,resolution:42}},
    {...provenance,options:{...provenance.options,selectionPose:{...pose,rotation:200}}}]){
    assert.equal(recoveryLink(address,p),null);
  }
});
