import test from 'node:test';
import assert from 'node:assert/strict';
import {framePlan} from '../src/wall-frame.js';
import {planFrameSplits} from '../src/frame-splits.js';

const eps=1e-7;
function check(options,bed){
  const plan=framePlan(options),[w,h]=plan.outer;
  const result=planFrameSplits(plan,bed),{xs,ys,joins,tiles}=result;
  const lip=plan.rim+plan.gap+plan.ledge,open=plan.backing==='open';
  const nx=xs.length-1,ny=ys.length-1;
  for(const [edges,length] of [[xs,w],[ys,h]]){
    assert.equal(edges[0],0);
    assert.equal(edges.at(-1),length);
    for(let i=1;i<edges.length;i++){
      assert.ok(edges[i]-edges[i-1]<=bed+eps);
      assert.ok(edges[i]-edges[i-1]>=38-eps);
    }
  }
  assert.equal(tiles.length,nx*ny-(open?Math.max(0,nx-2)*Math.max(0,ny-2):0));
  assert.equal(new Set(tiles.map(t=>[t.row,t.col].join())).size,tiles.length);
  for(const {row,col,x,y,width,height} of tiles){
    assert.equal(x,xs[col-1]);
    assert.equal(y,ys[ny-row]);
    assert.equal(width,xs[col]-x);
    assert.equal(height,ys[ny-row+1]-y);
    if(open)assert.ok(x<lip||y<lip||x+width>w-lip||y+height>h-lip);
  }
  for(const [cx] of plan.hangers)for(const x of xs.slice(1,-1))assert.ok(Math.abs(x-cx)>=12.5-eps);
  for(const cy of plan.slots)for(const y of ys.slice(1,-1))assert.ok(Math.abs(y-cy)>=12.5-eps);
  for(const [axis,edges,cross] of [['x',xs,ys],['y',ys,xs]]){
    for(const cut of edges.slice(1,-1)){
      const points=joins.filter(j=>j.axis===axis && j[axis]===cut).map(j=>axis==='x'?j.y:j.x);
      if(open){
        assert.equal(points.length,2);
        assert.ok(points[0]<=lip-7.5 && points[1]>=cross.at(-1)-lip+7.5);
      }else for(let i=1;i<cross.length;i++){
        const n=points.filter(v=>v>=cross[i-1]+7.5&&v<=cross[i]-7.5).length;
        assert.ok(n>=(cross[i]-cross[i-1]>=41?2:1));
      }
    }
  }
  for(const [i,{x,y,axis}] of joins.entries()){
    assert.ok(Math.min(x,y,w-x,h-y)>=7.5-eps);
    for(const [cx] of plan.hangers)assert.ok(Math.abs(x-cx)>=12-eps || y<=h-33+eps);
    for(const other of joins.slice(i+1))assert.ok(Math.max(Math.abs(x-other.x),Math.abs(y-other.y))>=13.5-eps);
    const adjacent=tiles.filter(t=>axis==='x'
      ? (Math.abs(t.x-x)<eps||Math.abs(t.x+t.width-x)<eps)&&y>t.y&&y<t.y+t.height
      : (Math.abs(t.y-y)<eps||Math.abs(t.y+t.height-y)<eps)&&x>t.x&&x<t.x+t.width);
    assert.equal(adjacent.length,2);
  }
  return result;
}

test('one frame exactly on the usable bed needs no joints',()=>{
  const {tiles,joins}=check({width:195.2,height:195.2},220);
  assert.deepEqual(tiles,[{row:1,col:1,x:0,y:0,width:220,height:220}]);
  assert.deepEqual(joins,[]);
});
test('one central screw shifts the seam, adding a piece only if needed',()=>{
  assert.deepEqual(check({width:300,hanger:'single'},200).xs,[0,144.9,324.8]);
  assert.equal(check({width:215.2,hanger:'single'},120).xs.length,4);
});
test('one row of open panoramic backing connects both rails independently',()=>{
  const {tiles,joins}=check({width:1000,height:150,mount:'tabs'},220);
  assert.equal(tiles.length,5);
  assert.equal(joins.length,8);
});
test('open back omits empty plates, solid connects all plates across every cut',()=>{
  for(const backing of ['open','solid']){
    const {tiles}=check({width:530,height:550,backing,mount:'tabs'},200);
    assert.equal(tiles.length,backing==='open'?8:9);
    assert.deepEqual(tiles.map(t=>t.row*10+t.col),backing==='open'?[11,12,13,21,23,31,32,33]:[11,12,13,21,22,23,31,32,33]);
  }
});
test('fractional dimensions, extreme rims, screw pairs and tab slots keep their margins',()=>{
  for(const backing of ['solid','open'])for(const hanger of ['none','single','double'])
    for(const bed of [120,200,220.3,450])for(const [width,height,rim,gap] of [
      [50,50,40,5],[1000,1000,5,.1],[1000,200,40,5],[200,1000,40,5],
      [782.4,518.13,11.3,.35],[360,360,20,1],[838,850,40,.1],
    ])check({width,height,rim,gap,backing,hanger,mount:'tabs'},bed);
});
test('invalid usable sizes and a seat too thin for an open joint fail explicitly',()=>{
  for(const bed of [0,119.9,450.1,NaN,Infinity,'220'])assert.throws(()=>planFrameSplits(framePlan(),bed),RangeError);
  assert.throws(()=>planFrameSplits(framePlan({rim:3},true),200),/splitError/);
});
