import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjectBrushHistory} from '../src/project-brush-history.js';
import {withoutLastGesture} from '../src/brush-coverage.js';

const frame={widthMM:150,heightMM:150,selectionPose:{center:[41.7,1.8],widthM:1500,heightM:1500,rotation:0}};
const rotated={...frame,selectionPose:{...frame.selectionPose,rotation:25}};
const stroke={x:45,y:70,radius:5,mode:'add',gesture:1,density:.5};

test('redimensionar conserva els punts exactes i permet desfer la renglera sencera en un sol gest',()=>{
  const history=createProjectBrushHistory();
  const enlarged={...frame,widthMM:300,heightMM:300};
  const row=[30,40,50].map(x=>({...stroke,x,mode:'row',radius:.5,gesture:2}));
  const current=[stroke,...row];
  history.accept(history.prepare(frame,[]),[]);
  history.resize(frame,enlarged,current);
  const resized=history.accept(history.prepare(enlarged,current),current);
  assert.deepEqual(resized.slice(1),row.map(t=>({...t,x:2*t.x,y:2*t.y,radius:1})));
  const undone=withoutLastGesture(resized);
  assert.deepEqual(undone,[{...stroke,x:90,y:140,radius:10}]);
  history.resize(enlarged,frame,undone);
  assert.deepEqual(history.prepare(frame,undone).strokes,[stroke]);
});

test('una renglera retallada conserva pendent, identificadors, separació i l’eliminació d’un arbre concret',()=>{
  const history=createProjectBrushHistory();
  const line={x:0,y:15,endX:150,endY:90,spacing:9};
  const row=[0,50,100,150].map((x,slot)=>({...stroke,x,y:15+x/2,mode:'row',rowId:1,slot,line}));
  const removal={mode:'remove-tree',gesture:2,x:50,y:40,radius:.4,rowId:1,slot:1};
  const single={mode:'single',gesture:3,x:40,y:40,radius:.5};
  const current=[...row,removal,single];
  const narrower={...frame,widthMM:100,selectionPose:{...frame.selectionPose,widthM:1000}};
  history.accept(history.prepare(frame,[]),[]);
  history.resize(frame,narrower,current);
  const visible=history.accept(history.prepare(narrower,current),current);
  const clipped={x:0,y:27.5,endX:100,endY:77.5,spacing:9};
  assert.deepEqual(visible,[{...row[1],x:25,line:clipped},{...row[2],x:75,line:clipped},
    {...removal,x:25},{...single,x:15}]);
  history.resize(narrower,frame,visible);
  assert.deepEqual(history.prepare(frame,visible).strokes,current);
});

test('la projecció respecta l’ordre dels extrems i conserva un punt visible fins i tot a la cantonada',()=>{
  const history=createProjectBrushHistory();
  const line={x:75,y:150,endX:75,endY:0,spacing:12};
  const tree={...stroke,mode:'row',rowId:1,slot:0,x:75,y:75,line};
  const corner={...tree,x:25,y:25,rowId:2,gesture:2,line:{x:50,y:0,endX:0,endY:50,spacing:20}};
  const current=[tree,corner];
  history.accept(history.prepare(frame,[]),[]);
  const enlarged={...frame,widthMM:300,heightMM:300};
  history.resize(frame,enlarged,current);
  const projected=history.prepare(enlarged,current);
  assert.deepEqual(projected.strokes[0].line,{x:150,y:300,endX:150,endY:0,spacing:12});
  const smaller={...frame,widthMM:100,heightMM:100,selectionPose:{...frame.selectionPose,widthM:1000,heightM:1000}};
  history.resize(frame,smaller,current);
  assert.deepEqual(history.prepare(smaller,current).strokes,[
    {...tree,x:50,y:50,line:{x:50,y:100,endX:50,endY:0,spacing:12}},
    {...corner,x:0,y:0,line:{x:0,y:0,endX:0,endY:0,spacing:20}}
  ]);
});

test('a failed change of frame leaves the active brush edits and its next rebuild intact',()=>{
  const history=createProjectBrushHistory();
  history.accept(history.prepare(frame,[]),[]);
  const current=[stroke];
  const failed=history.prepare({...frame,widthMM:200},current);
  assert.deepEqual(failed.strokes,[]);
  const retry=history.prepare({...frame,roadRise:1},current);
  assert.deepEqual(retry.strokes,[stroke]);
  assert.deepEqual(history.accept(retry,current),[stroke]);
});

test('accepting another frame isolates its edits and returning restores the original strokes',()=>{
  const history=createProjectBrushHistory();
  history.accept(history.prepare(frame,[]),[]);
  const current=[stroke];
  const next=history.accept(history.prepare(rotated,current),current);
  assert.deepEqual(next,[]);
  next.push({...stroke,x:10,mode:'erase'});
  const restored=history.accept(history.prepare(frame,next),next);
  assert.deepEqual(restored,[stroke]);
  assert.deepEqual(history.prepare(rotated,restored).strokes,next);
});

test('resizing the same rotated territory stages scaled strokes without replacing the current frame',()=>{
  const history=createProjectBrushHistory();
  const enlarged={...rotated,widthMM:300,heightMM:300};
  history.accept(history.prepare(rotated,[]),[]);
  const current=[stroke];
  history.resize(rotated,enlarged,current);
  const candidate=history.prepare(enlarged,current);
  assert.deepEqual(candidate.strokes,[{...stroke,x:90,y:140,radius:10}]);
  assert.deepEqual(history.prepare(rotated,current).strokes,[stroke]);
  assert.deepEqual(history.accept(candidate,current),candidate.strokes);
});

test('a narrower draft or generated model keeps outside strokes for an expanded frame',()=>{
  const history=createProjectBrushHistory();
  const narrower={...frame,widthMM:100,selectionPose:{...frame.selectionPose,widthM:1000}};
  const enlarged={...frame,widthMM:300,heightMM:300};
  const outside={...stroke,x:10,gesture:2};
  history.accept(history.prepare(frame,[]),[]);
  const current=[stroke,outside];
  history.resize(frame,narrower,current);
  const narrowerCandidate=history.prepare(narrower,current);
  assert.deepEqual(narrowerCandidate.strokes,[{...stroke,x:20}]);

  history.resize(narrower,enlarged,current);
  assert.deepEqual(history.prepare(enlarged,current).strokes,[
    {...stroke,x:90,y:140,radius:10},{...outside,x:20,y:140,radius:10}
  ]);
  const resized=history.accept(narrowerCandidate,current);
  resized.push({...stroke,mode:'erase',x:40,gesture:3});
  history.resize(narrower,frame,resized);
  assert.deepEqual(history.prepare(frame,resized).strokes,[stroke,outside,{...stroke,mode:'erase',x:65,gesture:3}]);
});

test('an ordinary move does not transfer strokes from a resized frame',()=>{
  const history=createProjectBrushHistory();
  const enlarged={...frame,widthMM:300,heightMM:300};
  const moved={...enlarged,selectionPose:{...enlarged.selectionPose,center:[41.8,1.8]}};
  history.accept(history.prepare(frame,[]),[]);
  const current=[stroke];
  history.resize(frame,enlarged,current);
  history.resize(enlarged,moved,current);
  assert.deepEqual(history.prepare(moved,current).strokes,[]);
  assert.deepEqual(history.prepare(enlarged,current).strokes,[{...stroke,x:90,y:140,radius:10}]);
});

test('a capped radius never replaces the original radius when resizing again',()=>{
  const history=createProjectBrushHistory();
  const large={...frame,widthMM:450,heightMM:450};
  const medium={...frame,widthMM:300,heightMM:300};
  history.accept(history.prepare(frame,[]),[]);
  const current=[{...stroke,radius:12}];
  history.resize(frame,large,current);
  const resized=history.accept(history.prepare(large,current),current);
  assert.equal(resized[0].radius,30);
  history.resize(large,medium,resized);
  assert.equal(history.prepare(medium,resized).strokes[0].radius,24);
});

test('cropping a trail gesture never joins retained samples across an omitted section',()=>{
  const history=createProjectBrushHistory({breakOnClipped:true});
  const narrower={...frame,widthMM:100,selectionPose:{...frame.selectionPose,widthM:1000}};
  history.accept(history.prepare(frame,[]),[]);
  const current=[{...stroke,x:35},{...stroke,x:10},{...stroke,x:75}];
  history.resize(frame,narrower,current);
  const candidate=history.prepare(narrower,current);
  assert.deepEqual(candidate.strokes,[{...stroke,x:10},{...stroke,x:50,breakBefore:true}]);
  const trimmed=history.accept(candidate,current);
  assert.deepEqual(history.prepare(frame,trimmed).strokes,current);
});
