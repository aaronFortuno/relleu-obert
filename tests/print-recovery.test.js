import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'manifold-3d';
import {zipSync,unzipSync} from 'fflate';
import {binarySTL} from '../src/export.js';
import {readPlate,recoverPlate,prepareIslands,packIslands} from '../src/print-recovery.js';
import {clipUpper} from '../src/recovery-cut.js';
import {readLayers,layerHeight} from '../src/recovery-layers.js';
import {pieceSelection} from '../src/recovery-selection.js';
import {signedVolume} from '../src/solid-audit.js';

const api=await Module();api.setup();
function box(x,y,z,w,h,d){
  const block=api.Manifold.cube([w,h,d]),solid=block.translate([x,y,z]);
  const m=solid.getMesh();
  const bytes=binarySTL({vertices:m.vertProperties,faces:m.triVerts});
  solid.delete();block.delete();
  return bytes;
}
const file=(name,bytes)=>new File([bytes],name);
const load=async result=>readPlate([file(result.filename,result.bytes)]);
test('Manual selection reproduces the area filter and can retain non-consecutive islands',async()=>{
  const plate=await readPlate([file('terrain.stl',box(0,0,0,10,10,8)),
    file('middle.stl',box(20,0,0,4,4,6)),file('small.stl',box(30,0,0,1,1,4)),
    file('roof.stl',box(2,2,8,2,2,1))]);
  // Two disconnected shells share an STL and the largest has a separate roof.
  const [big,medium]=plate.parts;
  big.positions=Float32Array.from([...big.positions,...medium.positions]);
  plate.parts.splice(1,1);
  const cut=prepareIslands(api,plate,2);
  const choice=pieceSelection(cut.limits);
  assert.deepEqual([...choice.refresh(0)],[1,1,1]);
  choice.all(0);
  assert.throws(()=>packIslands(cut,0,choice.refresh(0)),/noIslands/);
  for(const i of [1,0]){choice.toggle(i);choice.refresh(0);}
  const auto=unzipSync(packIslands(cut,10).bytes);
  const manual=unzipSync(packIslands(cut,0,choice.mask).bytes);
  assert.deepEqual(Object.keys(manual),Object.keys(auto));
  for(const key of Object.keys(auto))assert.ok(Buffer.from(manual[key]).equals(auto[key]));
  choice.invert();
  assert.deepEqual([...choice.refresh(200)],[0,0,1]);
  choice.toggle(0);
  const out=await load(packIslands(cut,200,choice.refresh(200)));
  assert.equal(out.parts.length,3);
  assert.deepEqual(out.max,[31,10,7]);
  assert.equal(out.parts[0].top,6);
  checkCap(out.parts[0],100);
  choice.reset();
  assert.deepEqual([...choice.refresh(10)],[1,1,0]);
  choice.toggle(2);
  assert.deepEqual([...choice.refresh(20)],[1,0,1]);
  assert.throws(()=>packIslands(cut,0,Uint8Array.of(1)),/range/);
  assert.throws(()=>packIslands(cut,0,Uint8Array.of(1,1,2)),/range/);
});
test('Last complete layer cuts the same aligned solids as a manual measurement',async()=>{
  const plate=await readPlate([file('a.stl',box(0,0,0,5,10,1)),file('b.stl',box(5,0,0,3,10,1))]);
  const [job]=await readLayers(file('example.gcode',[.2,.36,.48,.6,.8,1].map(z=>';LAYER_CHANGE\n;Z:'+z).join('\n')));
  const automatic=unzipSync(recoverPlate(api,plate,layerHeight(job,3)).bytes);
  const manual=unzipSync(recoverPlate(api,plate,.48).bytes);
  assert.deepEqual(Object.keys(automatic),Object.keys(manual));
  for(const name of Object.keys(automatic))assert.ok(Buffer.from(automatic[name]).equals(manual[name]));
});
function volume(p){
  return signedVolume(p.positions,Uint32Array.from({length:p.positions.length/3},(_,i)=>i));
}
function checkCap(p,expected){
  const triangles=p.positions;
  let area=0;
  for(let i=0;i<triangles.length;i+=9){
    const [x,y,z,a,b,c,u,v,w]=triangles.subarray(i,i+9);
    assert.ok(Math.min(z,c,w)>=0);
    if(z===0&&c===0&&w===0)area+=((u-x)*(b-y)-(a-x)*(v-y))/2;
  }
  assert.ok(Math.abs(area-expected)<1e-4);
}

test('A common cut preserves relative XY and floating material height, skipping buried material',async()=>{
  const zip=zipSync({'terrain.stl':box(10,-2,7,10,5,12),'water.stl':box(0,0,7,5,5,1),
    'summit.stl':box(15,0,19,3,2,2),'provenance.json':new TextEncoder().encode('{"name":"Private"}')});
  const plate=await readPlate([file('model.zip',zip)]);
  const memory=plate.parts[0].positions.slice();
  assert.equal(plate.provenance.name,'Private');
  const result=recoverPlate(api,plate,4.25);
  assert.equal(result.count,2);
  assert.equal(Object.keys(unzipSync(result.bytes)).length,2);
  const out=await load(result);
  assert.deepEqual(out.min,[10,-2,0]);assert.deepEqual(out.max,[20,3,9.75]);
  assert.equal(out.parts[1].bottom,7.75);
  checkCap(out.parts[0],50);
  assert.equal(volume(out.parts[0]),387.5);
  assert.equal(volume(out.parts[1]),12);
  assert.equal(out.provenance,null);
  assert.deepEqual(plate.parts[0].positions,memory);
  const second=await load(recoverPlate(api,plate,12));
  assert.equal(second.parts.length,1);checkCap(second.parts[0],6);
  assert.equal(volume(second.parts[0]),12);
});

test('Scale in slicer is applied once before subtracting the measured height',async()=>{
  const plate=await readPlate([file('a.stl',box(2,4,0,40,36,28))]);
  const result=await load(recoverPlate(api,plate,6.25,50));
  assert.deepEqual(result.min,[1,2,0]);assert.deepEqual(result.max,[21,20,7.75]);
  checkCap(result.parts[0],360);
  assert.equal(volume(result.parts[0]),2790);
});

test('An annular cut caps only the wall and keeps the central opening clear',async()=>{
  const a=api.Manifold.cube([10,10,12]),b=api.Manifold.cube([4,4,16]),hole=b.translate([3,3,-2]);
  const frame=a.subtract(hole),m=frame.getMesh();
  const plate=await readPlate([file('frame.stl',binarySTL({vertices:m.vertProperties,faces:m.triVerts}))]);
  const result=await load(recoverPlate(api,plate,7.5));
  checkCap(result.parts[0],84);
  assert.ok(Math.abs(volume(result.parts[0])-378)<1e-5);
  const inside=await readPlate([file('small.stl',box(4,4,0,1,1,10))]);
  plate.parts.push(inside.parts[0]);
  const islands=prepareIslands(api,plate,7.5);
  const selected=packIslands(islands,84);
  assert.equal(selected.kept,1);assert.equal(selected.removed,1);
  assert.throws(()=>packIslands(islands,85),/noIslands/);
  for(const s of [a,b,hole,frame])s.delete();
});

test('Filtering groups touching materials and discards disconnected details after the cut',async()=>{
  const plate=await readPlate([
    file('mountain.stl',box(0,0,0,10,10,6)),
    file('house.stl',box(3,3,6,2,2,3)),
    file('roof.stl',box(3.2,3.2,8.5,1,1,2)),
    file('tree.stl',box(7,7,0,1,1,8)),
    file('free.stl',box(0,0,6.1,1,1,2)),
    file('tiny.stl',box(11,0,0,1,1,9)),
    file('wall.stl',box(10,2,3,1,3,2)),
  ]);
  const cut=prepareIslands(api,plate,2);
  assert.deepEqual(cut.limits.map(g=>g.area),[100,1,0]);
  const result=packIslands(cut,10),out=await load(result);
  assert.equal(result.kept,1);assert.equal(result.removed,2);
  assert.equal(result.count,5);
  assert.deepEqual(out.max,[11,10,8.5]);
  assert.equal(out.parts[1].bottom,4);
  assert.equal(packIslands(cut,1).count,6);
  assert.throws(()=>packIslands(cut,101),/noIslands/);
});

test('Contact area is measured after scaling, across materials, without double counting overlaps',async()=>{
  const plate=await readPlate([
    file('a.stl',box(0,0,0,2,3,10)),file('b.stl',box(1,0,0,2,3,10)),
    file('c.stl',box(3,0,0,1,3,10)),file('d.stl',box(4,3,0,1,1,10))
  ]);
  const cut=prepareIslands(api,plate,2,50);
  assert.deepEqual(cut.limits.map(g=>g.area),[3,.25]);
  assert.equal(packIslands(cut,3).count,3);
  assert.throws(()=>packIslands(cut,3.1),/noIslands/);
});

test('Two peaks sharing a low base become separate only above the saddle',async()=>{
  const plate=await readPlate([file('terrain.stl',box(0,0,0,10,10,8)),
    file('peak.stl',box(13,0,0,1,1,8)),file('base.stl',box(0,0,0,14,10,2))]);
  const [big,small]=plate.parts;
  big.positions=Float32Array.from([...big.positions,...small.positions]);
  plate.parts.splice(1,1);
  const all=await load(recoverPlate(api,plate,1,100,undefined,10));
  assert.equal(all.max[0],14);
  const peak=await load(recoverPlate(api,plate,4,100,undefined,10));
  assert.equal(peak.max[0],10);
  checkCap(peak.parts[0],100);
  const a=recoverPlate(api,plate,4),b=recoverPlate(api,plate,4,100,undefined,0);
  assert.ok(Buffer.from(a.bytes).equals(b.bytes));
});

test('Several islands and a nearly coplanar ridge conserve volume across repeated cuts',async()=>{
  const plate=await readPlate([file('ridge.stl',box(12,9,0,20,10,8))]);
  const original=plate.parts[0].positions;
  for(let i=0;i<original.length;i+=3)if(original[i]===32&&original[i+2]>0)original[i+2]+=.0002;
  const two=new Float32Array(original.length*2);
  two.set(original);two.set(original,original.length);
  for(let i=original.length;i<two.length;i+=3)two[i]+=40;
  const inverted=two.map((v,i)=>i%3===1?v:-v);
  for(const z of [.01,3.21,7.99]){
    const upper=clipUpper(api,two,z,1),lower=clipUpper(api,inverted,-z,1);
    checkCap({positions:upper.vertices},400);
    const sum=signedVolume(upper.vertices,upper.faces)+signedVolume(lower.vertices,lower.faces);
    assert.ok(Math.abs(sum-volume({positions:two}))<.001);
    for(let i=0;i<upper.vertices.length;i+=9){
      const xs=[upper.vertices[i],upper.vertices[i+3],upper.vertices[i+6]];
      assert.ok(Math.max(...xs)<=32||Math.min(...xs)>=52);
    }
  }
});

test('Sloping sides retain their intersection and all original upper vertices',async()=>{
  const source=await readPlate([file('hill.stl',box(0,0,0,10,10,10))]);
  const p=source.parts[0].positions;
  for(let i=0;i<p.length;i+=3)if(p[i+2]===10)p[i+2]+=p[i];
  const result=clipUpper(api,p,15,1);
  assert.ok(Math.abs(signedVolume(result.vertices,result.faces)-125)<1e-5);
  checkCap({positions:result.vertices},50);
  for(let i=0;i<result.vertices.length;i+=3)assert.ok(result.vertices[i]>=5);
});

test('Reject mixed plates, malformed data, open shells and invalid heights',async()=>{
  const bytes=box(0,0,0,10,10,10),stl=file('a.stl',bytes);
  const plate=await readPlate([stl]);
  for(const h of [0,10,50,NaN])assert.throws(()=>recoverPlate(api,plate,h),/range/);
  assert.throws(()=>recoverPlate(api,plate,4,0),/range/);
  await assert.rejects(readPlate([file('bad.stl',bytes.slice(0,-1))]),/invalid/);
  await assert.rejects(readPlate([file('set.zip',zipSync({'plate.zip':bytes}))]),/plate/);
  await assert.rejects(readPlate([stl,stl]),/plate/);
  await assert.rejects(readPlate([file('set.zip',zipSync({'a/a.stl':bytes,'b/b.stl':bytes}))]),/plate/);
  const invalid=bytes.slice();new DataView(invalid.buffer).setFloat32(96,NaN,true);
  await assert.rejects(readPlate([file('bad.stl',invalid)]),/invalid/);
  const part=plate.parts[0];
  const i=part.positions.findIndex((v,i)=>i%9===2&&v===10);
  part.positions[i-2]+=.5;
  assert.throws(()=>recoverPlate(api,plate,2),/mesh/);
});

test('ASCII STL and broken optional metadata still allow a single-file recovery',async()=>{
  const p=(await readPlate([file('a.stl',box(0,0,0,10,10,10))])).parts[0].positions;
  const lines=['solid sample'];
  for(let i=0;i<p.length;i+=9){
    lines.push('facet normal 0 0 0','outer loop');
    for(let j=0;j<9;j+=3)lines.push('vertex '+p.subarray(i+j,i+j+3).join(' '));
    lines.push('endloop','endfacet');
  }
  const plate=await readPlate([file('ascii.stl',lines.concat('endsolid sample').join('\n')),file('provenance.json','bad')]);
  const result=recoverPlate(api,plate,6);
  assert.match(result.filename,/\.stl$/);
  assert.equal(volume((await load(result)).parts[0]),400);
});
