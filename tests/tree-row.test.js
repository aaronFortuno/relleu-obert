import test from 'node:test';
import assert from 'node:assert/strict';
import {planTreeMove,planTreeRow,rowTree,treeEdits,rowLine} from '../src/tree-row.js';
import {withoutLastGesture} from '../src/brush-coverage.js';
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
test('la plantació individual pren la cota del paviment i no relaxa els límits de la renglera',()=>{
  const point={x:40,y:20},mesh={id:'roads',vertices:[39,19,7,41,19,7,40,22,10],faces:[0,1,2]};
  const road={...ctx,base:[mesh]};
  assert.equal(planTreeRow(road,point,point,10).length,0);
  const [single]=planTreeRow(road,point,point,10,{single:true});
  assert.equal(single.ground,8);
  assert.equal(rowTree(road,{mode:'single',x:56,y:20}),undefined);
  assert.equal(rowTree(road,{mode:'single',x:76,y:20}),undefined);
});
test('edita una renglera en un gest, sense duplicats ni recuperar els arbres descartats',()=>{
  const bbox=[0,0,.002,.002],dem=[{z:0,x:0,y:0,size:2,elev:new Float32Array(4).fill(20)}];
  const base=buildModel({meta:{bbox},features:[],dem},{size:100,resolution:8,trees:true});
  const save=(plan,gesture)=>plan.map(({x,y,rx,slot})=>({mode:'row',x,y,radius:rx,gesture,rowId:1,slot}));
  const first=save(planTreeRow(base.context,start,end,10),1);
  const planted=updateVegetation(base,{strokes:first});
  const preview=planTreeRow(planted.context,start,end,10,{rowId:1});
  assert.equal(preview.length,first.length);
  const {x,y,slot}=first[2];
  const strokes=[...first,{mode:'remove-tree',x,y,radius:1,gesture:2,rowId:1,slot}];
  const cut=updateVegetation(planted,{strokes});
  assert.equal(cut.treeCount,first.length-1);
  const changed=planTreeRow(cut.context,{x:20,y:25},{x:85,y:32},15,{rowId:1,excluded:[slot]});
  const edit=[...strokes,...save(changed,3)];
  assert.equal(treeEdits(edit).rows.size,1);
  const result=updateVegetation(cut,{strokes:edit});
  assert.equal(result.treeCount,changed.length);
  assert(result.context.placements.every(t=>t.slot!==slot&&t.rowId===1&&t.y>=25));
  assert.deepEqual(updateVegetation(result,{strokes}).context.placements,cut.context.placements);
  const extra={mode:'single',x:45,y:45,radius:1,gesture:4};
  const withOne=updateVegetation(result,{strokes:[...edit,extra]});
  assert.equal(withOne.treeCount,result.treeCount+1);
  const without=updateVegetation(withOne,{strokes:[...edit,extra,{...extra,mode:'remove-tree',gesture:5}]});
  assert.deepEqual(without.context.placements,result.context.placements);
});
test('recupera els extrems i la separació de les rengleres antigues',()=>{
  const points=[10,20,25].map(x=>({x,y:40,gesture:7,mode:'row'}));
  assert.deepEqual(rowLine(treeEdits(points).rows.get(7),2000),{x:10,y:40,endX:25,endY:40,spacing:10});
  const normalized=treeEdits(points,2000);
  assert.deepEqual(normalized.active.map(p=>p.slot),[0,2,3]);
  const removal={mode:'remove-tree',gesture:8,rowId:7,slot:2,x:20,y:40,radius:1};
  assert.deepEqual(treeEdits([...points,removal],2000).active.filter(p=>p.mode==='row').map(p=>p.x),[10,25]);
});
test('moure un arbre manté la capçada, respecta obstacles i recalcula el peu sobre el camí',()=>{
  const tree={x:22,y:16,rx:2.9,ry:3.1,rz:4.7,rotation:1,phase:2,crownTaper:.8};
  const road={...ctx,placements:[tree,{...tree,x:25}],base:[{id:'roads',vertices:[39,19,7,41,19,7,40,22,10],faces:[0,1,2]}]};
  for(const p of [{x:25,y:16},{x:56,y:20},{x:71,y:20},{x:2,y:18},tree]){
    assert.deepEqual(planTreeMove(road,tree,p),[]);
  }
  const destination={x:40,y:20,z:7.99};
  assert.equal(planTreeMove(road,tree,destination,true)[0].ground,7.99);
  const [moved]=planTreeMove(road,tree,destination);
  assert.equal(moved.ground,8);
  for(const key of ['rx','ry','rz','phase','rotation','crownTaper'])assert.equal(moved[key],tree[key]);
  const resized=rowTree({...ctx,scale:.25},{mode:'single',x:20,y:20,crown:moved.crown});
  assert.equal(resized.rz,tree.rz/2);
  assert.equal(resized.ground,ctx.ground(20,20));
});
test('desplaçar un membre deixa lliure la seva posició i es desfà com una sola acció',()=>{
  const bbox=[0,0,.002,.002],dem=[{z:0,x:0,y:0,size:2,elev:new Float32Array(4).fill(20)}];
  const base=buildModel({meta:{bbox},features:[],dem},{size:100,resolution:8,trees:true});
  const line={...start,endX:end.x,endY:end.y,spacing:10};
  const strokes=planTreeRow(base.context,start,end,10).map(({x,y,rx,slot})=>
    ({mode:'row',x,y,radius:rx,gesture:1,rowId:1,slot,line}));
  const original=updateVegetation(base,{strokes});
  const source=original.context.placements[3],target={x:38,y:36};
  const [moved]=planTreeMove(original.context,source,target);
  const changes=[...strokes,
    {mode:'remove-tree',gesture:2,x:source.x,y:source.y,radius:1,rowId:1,slot:3},
    {...target,mode:'single',gesture:2,radius:moved.rx,crown:moved.crown}];
  const edited=updateVegetation(original,{strokes:changes});
  assert.equal(edited.treeCount,original.treeCount);
  assert.deepEqual(edited.context.placements.slice(0,-1),original.context.placements.filter(t=>t!==source));
  assert.equal(edited.context.placements.at(-1).x,target.x);
  assert.equal(edited.context.placements.at(-1).phase,source.phase);
  const {excluded}=treeEdits(changes).rows.get(1);
  const next=planTreeRow(edited.context,start,end,10,{rowId:1,excluded});
  assert.equal(next.length,strokes.length-1);
  assert(!next.some(t=>t.slot===3));
  const undone=updateVegetation(edited,{strokes:withoutLastGesture(changes)});
  assert.deepEqual(undone.context.placements,original.context.placements);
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
