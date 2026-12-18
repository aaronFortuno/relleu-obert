import {polygonOps} from './polygon-ops.js';
import {polygonTester} from './polygon-index.js';

const pc=polygonOps(),indexes=new WeakMap();
const pad=1e-7;
function bounds(ring){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const [x,y] of ring){
    x0=Math.min(x,x0);x1=Math.max(x,x1);
    y0=Math.min(y,y0);y1=Math.max(y,y1);
  }
  return {x0,y0,x1,y1};
}
const overlaps=(a,b)=>a.x0<=b.x1+pad&&a.y0<=b.y1+pad&&a.x1>=b.x0-pad&&a.y1>=b.y0-pad;

// Masks are immutable after a union. Key the index by that particular
// geometry so that a new building layer never reuses old obstacles.
function index(mask){
  let entry=indexes.get(mask);
  if(!entry){
    const polygons=mask.map(poly=>({poly,box:bounds(poly[0]),holes:poly.slice(1).map(bounds)}));
    const box=polygons.reduce((a,{box:b})=>({
      x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),
      y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1)
    }),bounds([]));
    entry={box,polygons};
    indexes.set(mask,entry);
  }
  return entry;
}

function nearby(entry,box){
  const candidates=[];
  for(const p of entry.polygons){
    if(!overlaps(p.box,box))continue;
    if(!p.holes.length){candidates.push(p.poly);continue;}
    const rings=[p.poly[0]];
    for(let i=0;i<p.holes.length;i++)if(overlaps(p.holes[i],box))rings.push(p.poly[i+1]);
    candidates.push(rings);
  }
  return candidates;
}

export function roadOverlap(a,b){
  const left=index(a),right=index(b);
  if(!overlaps(left.box,right.box))return false;
  const first=nearby(left,right.box),second=nearby(right,left.box);
  return !!(first.length&&second.length&&pc.intersection(first,second).length);
}

function boundaryNear(ring,box){
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i];
    if(Math.max(a[0],b[0])>=box.x0-pad&&Math.min(a[0],b[0])<=box.x1+pad&&
       Math.max(a[1],b[1])>=box.y0-pad&&Math.min(a[1],b[1])<=box.y1+pad)return true;
  }
  return false;
}

// Probe strictly inside the pier's clearance rectangle. A positive hit
// proves overlap. A negative probe is conclusive only if no ring edge can
// reach the rectangle. Narrow crossings and contacts still use clipping.
export function pierOverlap(ring,mask){
  const entry=index(mask),box=bounds(ring);
  if(!overlaps(entry.box,box))return false;
  const candidates=nearby(entry,box);
  if(!candidates.length)return false;
  entry.contains??=polygonTester(mask);
  const x=(box.x0+box.x1)/2,y=(box.y0+box.y1)/2;
  if(entry.contains([x,y]))return true;
  if(!candidates.some(poly=>poly.some(r=>boundaryNear(r,box))))return false;
  for(const [u,v] of ring)if(entry.contains([u+(x-u)*1e-5,v+(y-v)*1e-5]))return true;
  return pc.intersection([[ring.concat([ring[0]])]],candidates).length>0;
}
