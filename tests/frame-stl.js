import assert from 'node:assert/strict';
import Module from 'manifold-3d';
import {binarySTL} from '../src/export.js';

export const api=await Module();api.setup();
export function solid(part) {
  // Read back the exact STL, welding only byte-identical XYZ triples.
  const bytes=part instanceof Uint8Array?part:binarySTL(part), view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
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
export function withSolid(part,check){
  const m=solid(part);
  try{check(m);}finally{m.delete();}
}
export function intersects(m,x,y,z,dx=.1,dy=.1,dz=.1){
  const box=api.Manifold.cube([dx,dy,dz]),probe=box.translate([x,y,z]),hit=m.intersect(probe);
  try{return hit.volume()>1e-6;}finally{hit.delete();probe.delete();box.delete();}
}
