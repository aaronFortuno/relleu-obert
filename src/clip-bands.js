// The clipping engine walks every edge it receives. Cull entire rings
// strictly outside a closed strip before intersecting it. Never separate
// a courtyard from its polygon, and preserve the original sweep order.
const margin=1e-7;
function range(ring,axis){
  let lo=Infinity,hi=-Infinity;
  for(const point of ring){
    const value=point[axis];
    if(value<lo)lo=value;
    if(value>hi)hi=value;
  }
  return {lo,hi};
}

export function clipBands(polygons,axis){
  if(polygons.length<=1&&(!polygons.length||polygons[0].length===1))return ()=>polygons;
  const entries=polygons.map(polygon=>({
    polygon,...range(polygon[0],axis),
    holes:polygon.slice(1).map(ring=>range(ring,axis))
  }));
  return (a,b)=>{
    const lo=a-margin,hi=b+margin,result=[];
    for(const entry of entries){
      if(entry.lo>hi||entry.hi<lo)continue;
      const {polygon,holes}=entry;
      if(!holes.length){result.push(polygon);continue;}
      const selected=[polygon[0]];
      for(let i=0;i<holes.length;i++){
        if(holes[i].lo<=hi&&holes[i].hi>=lo)selected.push(polygon[i+1]);
      }
      result.push(selected);
    }
    return result;
  };
}

// Only use this after clipping to the cell. The output is already normalised.
// If the outside ring is strictly on one side of the diagonal, the complete
// polygon (including its holes) lies on one planar triangle.
export function withinTriangle(ring,x,y,x1,y1){
  const dx=x1-x,dy=y1-y,epsilon=margin*(dx+dy);
  let side=0;
  for(const [u,v] of ring){
    const det=(u-x)*dy-(v-y)*dx;
    if(Math.abs(det)<=epsilon||det*side<0)return false;
    side=det;
  }
  return true;
}
