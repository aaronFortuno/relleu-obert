import test from 'node:test';
import assert from 'node:assert/strict';
import {polygonOps} from '../src/polygon-ops.js';
import {pierOverlap,roadOverlap} from '../src/road-obstacles.js';
import {planSurfaceRoad} from '../src/surface-road.js';

const pc=polygonOps();
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
function check(ring,mask){
  const footprint=[[ring.concat([ring[0]])]];
  const expected=pc.intersection(footprint,mask).length>0;
  assert.equal(pierOverlap(ring,mask),expected);
  assert.equal(roadOverlap(footprint,mask),expected);
  assert.equal(roadOverlap(mask,footprint),expected);
}

test('Pier clearances distinguish contact, thin crossings, courtyards and islands',()=>{
  const pier=rect(1,1,2,2).slice(0,4);
  const courtyard=[rect(0,0,6,6),rect(.5,.5,4,4).reverse()];
  for(const mask of [[],[courtyard],[courtyard,[rect(1.2,2,.1,.1)]],
    [[rect(3,1,1,1)]],[[rect(3,3,1,1)]],[[rect(2.99999,0,1,5)]],
    [[rect(1.34,0,.001,8)]],[[rect(-2,-2,9,9)]]])check(pier,mask);
});

test('Rotated supports and disconnected obstacles match full polygon clipping',()=>{
  const mask=[[rect(0,0,6,7),rect(1,1,4,5).reverse()],[rect(7,2,2,2)],[rect(2,2,.08,3)]];
  const before=JSON.stringify(mask);
  for(let i=0;i<100;i++){
    const c=Math.cos(i),s=Math.sin(i);
    const ring=rect(-.6,-.4,1.2,.8).slice(0,4).map(([x,y])=>[i%10+c*x-s*y,Math.floor(i/10)+s*x+c*y]);
    check(ring,mask);
  }
  assert.equal(JSON.stringify(mask),before);
});

test('Interior pavement and clipped ends retain the same triangle order as a full intersection',()=>{
  const crop=rect(0,0,100,100);
  const plan=ring=>planSurfaceRoad([{points:[[-1,20],[35,22],[69,32],[101,34]],width:1,sourceFeatureIds:[1]}],
    {rect:[[ring]],land:[[crop]],ground:(x,y)=>10+x*.02+y*.07,proj:{width:100,height:100}},0,.4);
  // Same window with a different starting corner forces the general clipper.
  const reference=plan([...crop.slice(1),crop[1]]);
  const actual=plan(crop);
  assert.ok(actual.routes[0].patches.length>4);
  assert.ok(JSON.stringify(actual)===JSON.stringify(reference));
});
