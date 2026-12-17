// Coordinates in the assembled frame, in mm. Each socket fits in a 12 × 12
// square. The open back leaves at least 15.1 mm of continuous material.
const halfSocket=6, wall=1.5, minSpan=38;

// Keep *all* feasible positions for each cut until we know the final piece
// also fits. A locally convenient shift can otherwise strand the next cut on
// the second hanger, or leave a strip narrower than a socket at one end.
function partition(length,bed,count,endSpan,obstacles,clearance){
  const stages=[[[0,0]]];
  for(let i=1;i<count;i++){
    const remaining=count-i, spans=[];
    for(const [a,b] of stages[i-1]){
      const lo=Math.max(a+(i===1?endSpan:minSpan),length-remaining*bed);
      const hi=Math.min(b+bed,length-endSpan-(remaining-1)*minSpan);
      if(lo>hi)continue;
      const last=spans.at(-1);
      if(last && lo<=last[1])last[1]=Math.max(hi,last[1]);
      else spans.push([lo,hi]);
    }
    let allowed=spans;
    for(const centre of obstacles){
      allowed=allowed.flatMap(([a,b])=>[
        [a,Math.min(b,centre-clearance)],[Math.max(a,centre+clearance),b],
      ].filter(([lo,hi])=>lo<=hi));
    }
    if(!allowed.length)return;
    stages.push(allowed);
  }
  const coords=[length];
  for(let i=count-1;i>0;i--){
    const next=coords.at(-1), target=next*i/(i+1);
    let closest;
    for(const [a,b] of stages[i]){
      const lo=Math.max(a,next-bed),hi=Math.min(b,next-(i===count-1?endSpan:minSpan));
      if(lo>hi+1e-8)continue;
      const candidate=Math.max(lo,Math.min(target,hi));
      if(closest===undefined || Math.abs(candidate-target)<Math.abs(closest-target))closest=candidate;
    }
    if(closest===undefined)return;
    coords.push(closest);
  }
  return [...coords,0].reverse();
}

function cuts(length,bed,lip,obstacles,preferred){
  if(length<=bed)return [0,length];
  // Keep the entire corner and the 30 mm hanger bosses on the outside tiles.
  const endSpan=Math.max(minSpan,lip+wall);
  for(let count=Math.ceil(length/bed);2*endSpan+(count-2)*minSpan<=length;count++){
    // Prefer to clear the whole reinforcement. In a tight layout the socket
    // can use solid material there, keeping 1.5 mm clear of the 10 mm slots.
    for(const clearance of [preferred,halfSocket+5+wall]){
      const coords=partition(length,bed,count,endSpan,obstacles,clearance);
      if(coords)return coords;
    }
  }
  throw new RangeError('splitError');
}

function socketPositions(edges,lip,open){
  if(open)return [lip/2,edges.at(-1)-lip/2];
  const positions=[];
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i],span=b-a;
    // At crossings leave room for both perpendicular sockets.
    const inset=Math.max(2*halfSocket+wall,span/4);
    if(span-2*inset>=2*halfSocket+wall)positions.push(a+inset,b-inset);
    else positions.push((a+b)/2);
  }
  return positions;
}

export function planFrameSplits(plan,bed){
  const {outer:[w,h],rim,gap,ledge,hangers,slots,backing}=plan;
  const lip=rim+gap+ledge,open=backing==='open';
  if(!Number.isFinite(bed)||bed<120||bed>450)throw new RangeError('splitError');
  const xs=cuts(w,bed,lip,hangers.map(([x])=>x),halfSocket+10+wall);
  const ys=cuts(h,bed,lip,slots,halfSocket+7+wall);
  const joins=[],tiles=[];
  if(open && (xs.length>2||ys.length>2) && lip<2*(halfSocket+wall))throw new RangeError('splitError');
  for(const x of xs.slice(1,-1))for(const y of socketPositions(ys,lip,open))joins.push({x,y,axis:'x'});
  for(const y of ys.slice(1,-1))for(const x of socketPositions(xs,lip,open))joins.push({x,y,axis:'y'});
  for(let j=ys.length-2;j>=0;j--)for(let i=0;i<xs.length-1;i++){
    // A single row can contain two detached rails on one plate. Each has
    // its own connector at both ends, including on panoramic frames.
    if(open && i>0 && j>0 && i<xs.length-2 && j<ys.length-2)continue;
    tiles.push({x:xs[i],y:ys[j],width:xs[i+1]-xs[i],height:ys[j+1]-ys[j],row:ys.length-1-j,col:i+1});
  }
  return {xs,ys,joins,tiles};
}
