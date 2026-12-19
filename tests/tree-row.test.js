import test from 'node:test';
import assert from 'node:assert/strict';
import {planTreeRow,rowTree} from '../src/tree-row.js';
import {buildModel,updateVegetation,updateBuildings} from '../src/geometry.js';
import {forestMesh} from '../src/tree-mesh.js';
import {rowSpacingMinimum} from '../src/tree-scale.js';

const ctx={width:100,height:100,scale:.5,options:{treeType:'mixed'},ground:(x,y)=>x*.1+y*.02,
  containsRoad:([x])=>x>=39&&x<=41,containsBuilding:([x,y])=>x>=55&&x<=58||y>21,
  containsLand:([x])=>x<70};
const start={x:10,y:20},end={x:80,y:20};
test('el mínim de separació protegeix les capçades petites a escales llunyanes',()=>{
  assert.equal(rowSpacingMinimum(2000),6);
  assert.equal(rowSpacingMinimum(30000),9);
});
test('la renglera segueix el pendent i conserva el ritme després de creuar un carrer, una casa i aigua',()=>{
  const trees=planTreeRow(ctx,start,end,10);
  assert.deepEqual(trees.map(t=>t.x),[10,15,20,25,30,35,45,50,60,65]);
  for(const tree of trees){
    assert(tree.row&&tree.manual);
    assert.equal(tree.ground,ctx.ground(tree.x,tree.y));
    assert.equal(tree.y,20);
    assert(tree.y+tree.ry>21,'la capçada pot arribar a la façana');
  }
  assert.equal(rowTree(ctx,{x:40,y:20}),undefined);
  assert.equal(rowTree(ctx,{x:48,y:22}),undefined);
  assert.equal(rowTree(ctx,{x:.1,y:20}),undefined);
  assert.equal(planTreeRow(ctx,start,start,10).length,1);
  assert.equal(planTreeRow(ctx,start,end,20).length,5);
  for(const step of [0,NaN,Infinity,-1,5,21])assert.deepEqual(planTreeRow(ctx,start,end,step),[]);
  assert.deepEqual(planTreeRow(ctx,start,{x:Infinity,y:20},10),[]);
});
test('les capçades que ja existeixen no es dupliquen a la previsualització',()=>{
  const placements=planTreeRow(ctx,start,end,10);
  assert.deepEqual(planTreeRow({...ctx,placements},start,end,10),[]);
});
test('la previsualització coincideix amb la malla, incloses les vores d’edificis, la goma i la reversió',()=>{
  const bbox=[0,0,.002,.002],dem=[{z:0,x:0,y:0,size:2,elev:new Float32Array(4).fill(20)}];
  const base=buildModel({meta:{bbox},features:[],dem},{size:100,resolution:8,trees:true});
  const trees=planTreeRow(base.context,{x:15,y:50},{x:85,y:50},10);
  assert(trees.length>10);
  const strokes=trees.map(({x,y,rx})=>({mode:'row',x,y,radius:rx,gesture:1}));
  const placed=updateVegetation(base,{strokes});
  assert.equal(placed.treeCount,trees.length);
  assert.equal(placed.context.terrain,base.context.terrain);
  const part=placed.categories.find(p=>p.id==='trees'),preview=forestMesh(trees);
  assert.deepEqual(part.vertices,preview.vertices);assert.deepEqual(part.faces,preview.faces);
  const house={type:'Feature',id:'house',properties:{sourceLayer:'building',render_height:9},
    geometry:{type:'Polygon',coordinates:[[[.0004,.00101],[.0016,.00101],[.0016,.0013],[.0004,.0013],[.0004,.00101]]]}};
  const nearby=updateBuildings(placed,{features:[house],meta:{bbox}});
  assert.equal(nearby.buildingCount,1);
  assert.equal(nearby.treeCount,trees.length);
  const erased=updateVegetation(placed,{strokes:[...strokes,{mode:'erase',gesture:2,x:15,y:50,radius:1}]});
  assert.equal(erased.treeCount,trees.length-1);
  assert.equal(updateVegetation(erased,{strokes:[]}).treeCount,0);
  assert.equal(updateVegetation(placed,{trees:false}).treeCount,0);
  assert.equal(updateVegetation(placed,{trees:true}).treeCount,trees.length);
});
