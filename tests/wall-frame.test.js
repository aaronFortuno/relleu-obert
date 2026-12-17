import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'manifold-3d';
import {framePlan,buildWallFrame} from '../src/wall-frame.js';
import {binarySTL} from '../src/export.js';
import {frameText} from '../src/locales/frame.js';

const api=await Module();api.setup();
function solid(part) {
  // Read back the exact STL, welding only byte-identical XYZ triples.
  const bytes=binarySTL(part), view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const count=view.getUint32(80,true);
  assert.equal(bytes.length,84+50*count);
  const verts=[],indices=[],lookup=new Map();
  for(let i=0;i<count;i++){
    const face=[];
    for(let j=0;j<3;j++){
      const v=[0,1,2].map(k=>view.getFloat32(84+50*i+12+12*j+4*k,true));
      assert.ok(v.every(Number.isFinite));
      const key=v.join(',');
      if(!lookup.has(key)){lookup.set(key,verts.length/3);verts.push(...v);}
      indices.push(lookup.get(key));face.push(lookup.get(key));
    }
    assert.equal(new Set(face).size,3,'degenerate STL face '+i);
  }
  const m=new api.Manifold(new api.Mesh({numProp:3,vertProperties:new Float32Array(verts),triVerts:new Uint32Array(indices)}));
  assert.equal(m.status(),'NoError');
  assert.ok(m.volume()>0);
  return m;
}
function withSolid(part,check){
  const m=solid(part);
  try{check(m);}finally{m.delete();}
}
function intersects(m,x,y,z,dx=.1,dy=.1,dz=.1){
  const box=api.Manifold.cube([dx,dy,dz]),probe=box.translate([x,y,z]),hit=m.intersect(probe);
  try{return hit.volume()>1e-6;}finally{hit.delete();probe.delete();box.delete();}
}

test('default STL has two level keyholes half a model width apart, with optional single or no hanger',()=>{
  const {plan,frame}=buildWallFrame(api,{width:200,height:150});
  const [w,h]=plan.outer;
  assert.equal(plan.hanger,'double');
  assert.deepEqual(plan.hangers,[[w/2-50,h-11],[w/2+50,h-11]]);
  withSolid(frame,m=>{
    for(const [x,y] of plan.hangers){
      assert.ok(!intersects(m,x,y-10,0,1,1,5.4));
      assert.ok(intersects(m,x+3,y,.1));
    }
    assert.ok(intersects(m,w/2,h-11,.1));
  });
  assert.deepEqual(framePlan({height:150,hanger:'single'}).hangers,[[w/2,h-11]]);
  assert.deepEqual(framePlan({hanger:'none'}).hangers,[]);
});

test('wall frame checks dimensions, material over the screw and space for removable tabs',()=>{
  assert.deepEqual(framePlan().outer,[224.8,224.8,19]);
  for(const p of [{gap:0},{width:NaN},{height:0},{edge:'5'},{rim:4},{hanger:'bad'},{mount:null},{backing:'bad'}])
    assert.throws(()=>framePlan(p),/invalid/);
  assert.throws(()=>framePlan({plate:6.9}),/thick/);
  assert.throws(()=>framePlan({depth:9.9,mount:'tabs'}),/shallow/);
  assert.equal(framePlan({plate:2,hanger:'none'}).plate,2);
});
for(const backing of ['open','solid'])for(const hanger of ['none','single','double'])for(const mount of ['glue','tabs']){
  test([backing,hanger,mount].join(' · ')+' prints one connected frame with a clear seat',()=>{
    const {plan:p,frame,keys}=buildWallFrame(api,{width:180.6,height:132.4,rim:8.2,backing,hanger,mount});
    const [w,h,d]=p.outer;
    withSolid(frame,m=>{
      const pieces=m.decompose();
      try{assert.equal(pieces.length,1);}finally{pieces.forEach(s=>s.delete());}
      const {min,max}=m.boundingBox();
      for(let i=0;i<3;i++){assert.equal(min[i],0);assert.ok(Math.abs(max[i]-p.outer[i])<.0001);}
      assert.equal(intersects(m,w/2,h/2,.2),backing==='solid');
      assert.ok(intersects(m,p.rim+5,h/2,.2));
      assert.ok(!intersects(m,p.rim+p.gap,p.rim+p.gap,p.plate,p.width,p.height,d));
      for(const [x,y] of p.hangers){
        // Fit a head of diameter 8 and a 4 mm neck through the entire travel.
        for(let shift=0;shift<=10;shift++){
          assert.ok(!intersects(m,x-2,y-shift,0,4,.02,5.4));
          assert.ok(!intersects(m,x-4,y-shift,2.1,8,.02,3.3));
        }
        assert.ok(!intersects(m,x-4,y-10,0,8,.01,5.4));
        assert.ok(intersects(m,x+3,y,.1));
        assert.ok(intersects(m,x,y-10,5.6));
      }
      for(const y of p.slots){
        assert.ok(!intersects(m,0,y-4.9,p.slotZ+.1,w,9.8,2.2));
        assert.ok(intersects(m,0,y,p.slotZ+2.6));
      }
    });
    if(mount==='tabs')withSolid(keys,m=>{
      const pieces=m.decompose();
      try{assert.equal(pieces.length,4);}finally{pieces.forEach(s=>s.delete());}
      assert.equal(m.boundingBox().max[2],2);
    });
    else assert.equal(keys,undefined);
  });
}
test('open back leaves sound screw pockets on small and panoramic frames',()=>{
  for(const options of [{width:50,height:50,rim:5,gap:.1},{width:1000,height:200,rim:40,gap:5},{width:150,height:150,rim:19.6}]){
    const {frame}=buildWallFrame(api,{...options,mount:'tabs',hanger:'double'});
    withSolid(frame,m=>assert.ok(m.volume()>0));
  }
});
test('all frame locales provide the same controls and guidance',()=>{
  for(const locale of ['ca','es','gl','eu','en']){
    assert.deepEqual(Object.keys(frameText[locale]).sort(),Object.keys(frameText.ca).sort());
    assert.ok(Object.values(frameText[locale]).every(v=>v.trim()));
  }
});
