import test from 'node:test';
import assert from 'node:assert/strict';
import {Surface,levelBuildingSolid,buildModel,updateVegetation} from '../src/geometry.js';
import {PatchMesh,appendTrianglePatch} from '../src/patch-mesh.js';
import {focusedTerrainGrid} from '../src/elevation.js';
import {groupMaterials,joinMeshes} from '../src/materials.js';
import {modelChanges} from '../src/model-changes.js';
import {forestMesh,treeMesh} from '../src/tree-mesh.js';
import {signedVolume} from '../src/solid-audit.js';

const sameMesh=(a,b)=>{
  for(const key of ['vertices','faces']){
    const bytes=buffer=>Buffer.from(buffer.buffer,buffer.byteOffset,buffer.byteLength);
    assert.ok(bytes(a[key]).equals(bytes(b[key])),key);
  }
};

test('bulk triangular prisms match the generic solid in both windings, including clipped fragments',()=>{
  const top=(x,y)=>x*.7+y*.2+3,bottom=(x,y,z)=>z-.65;
  const mesh=new PatchMesh(),support=new PatchMesh(),ref=[],base=[];
  for(let i=0;i<80;i++){
    const a=[.012345+i,1],b=[1.52346+i,2.267891],c=[.94+i,3.8],poly=[i%2?[a,b,c,a]:[a,c,b,a]];
    assert.equal(appendTrianglePatch(mesh,poly,top,bottom,support),true);
    const cap=new Surface(),floor=new Surface();
    cap.polygon(poly,top);floor.polygon(poly,(x,y)=>top(x,y)-.65);
    ref.push(cap.solid(bottom));base.push(floor.solid(()=>0));
    if(i===41){mesh.append(ref[i]);ref.push(ref[i]);}
  }
  sameMesh(mesh.finish(),joinMeshes(ref));
  sameMesh(support.finish(),joinMeshes(base));
});

test('collapsed, pinched, invalid and polygonal patches retain the general path',()=>{
  const tri=[[0,0],[1,0],[0,1],[0,0]];
  for(const polygon of [[tri,tri],[tri.concat([[0,0]])],[[[0,0],[.00001,0],[0,1],[0,0]]]])
    assert.equal(appendTrianglePatch(new PatchMesh(),polygon,()=>2,()=>0),false);
  for(const bottom of [()=>NaN,()=>2,()=>2.5])
    assert.equal(appendTrianglePatch(new PatchMesh(),[tri],()=>2,bottom),false);
});

test('long diagonals on focused grids preserve the exact footprint and holes',()=>{
  const grid=focusedTerrainGrid(100,80,10,[{lo:[70,3],hi:[84,12],step:.85}]);
  const outer=[[2,2],[96,2],[96,77],[2,2]];
  const hole=[[72,4],[72,10],[82,10],[82,4],[72,4]];
  for(const rings of [[outer,hole],[outer.toReversed(),hole.toReversed()]]){
    const part=levelBuildingSolid([rings],3,()=>7,100,80,10,null,grid);
    assert.ok(Math.abs(signedVolume(part.vertices,part.faces)-(94*75/2-60)*3.3)<.03);
  }
});

test('regrouping combined and empty categories keeps offsets, labels and source arrays intact',()=>{
  const triangle=id=>({id,name:id,vertices:new Float32Array([1,0,1,1,1,1,0,0,1]),faces:new Uint32Array([0,1,2])});
  const roads=triangle('roads'),rail=triangle('railways');
  const model=groupMaterials({categories:[roads,{...triangle('forest'),faces:new Uint32Array()},rail]},1);
  assert.deepEqual(model.parts[0].labels,['roads','railways']);
  assert.deepEqual([...model.parts[0].faces],[0,1,2,6,7,8]);
  const single=groupMaterials({categories:[roads]},4).parts[0];
  single.vertices[0]=99;single.faces[0]=1;
  assert.equal(roads.vertices[0],1);assert.equal(roads.faces[0],0);
});

test('tree topology is stable, including the seam and the two poles',()=>{
  const trees=Array.from({length:260},(_,i)=>({x:i/5,y:i*2,ground:4,rx:.7,ry:.8,rz:.94,phase:i/4,rotation:i/10,crownTaper:(i%3)*.5}));
  const parts=trees.map(treeMesh);
  assert.ok(parts.every(p=>p.vertices.length===126&&p.faces.length===240));
  const previews=[];
  const complete=forestMesh(trees,()=>{},m=>previews.push(m));
  sameMesh(complete,joinMeshes(parts));
  sameMesh(complete,joinMeshes(previews));
});

test('erasing frees occupied brush positions for the next gesture',()=>{
  const model=buildModel({meta:{bbox:[0,0,.01,.01]},features:[],dem:[{z:0,x:0,y:0,size:2,elev:new Float32Array(4)}]},
    {size:100,resolution:4,trees:true});
  const add={x:50,y:50,radius:5,mode:'add',gesture:1};
  const once=updateVegetation(model,{strokes:[add]});
  const repeated=updateVegetation(model,{strokes:[add,{...add,gesture:2,mode:'erase',radius:8},{...add,gesture:3}]});
  const clean=updateVegetation(model,{strokes:[{...add,gesture:3}]});
  assert.ok(once.treeCount&&clean.treeCount);
  sameMesh(repeated.categories.find(p=>p.id==='trees'),clean.categories.find(p=>p.id==='trees'));
});

test('a discarded building response still resends rebuilt surfaces and removed layers on retry',()=>{
  const terrain={id:'terrain'},house={id:'buildings'},water={id:'water'},newTerrain={id:'terrain'};
  const a={categories:[terrain,house,water]},b={categories:[newTerrain,house]},c={categories:[newTerrain,{id:'buildings'}]};
  const skip=modelChanges(a,b);
  assert.deepEqual(skip.changedCategories,['terrain','water']);
  const delta=modelChanges(b,c,skip.changedCategories);
  const merged=[...a.categories.filter(p=>!delta.changedCategories.includes(p.id)),...delta.categories];
  assert.deepEqual(merged,c.categories);
  assert.deepEqual(modelChanges(b,c).changedCategories,['buildings']);
});
