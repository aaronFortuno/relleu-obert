import earcut from 'earcut';

// Clip the STL directly. Rebuilding the whole model as a Boolean solid
// can simplify thin shells and alter the surfaces we want to keep.
export function checkClosed(positions,joinFaces){
  // Cancel opposite oriented edges using their exact Float32 endpoints.
  // Store offsets instead of allocating string keys for millions of edges.
  const bits=new Uint32Array(positions.buffer,positions.byteOffset,positions.length);
  const count=positions.length/3,heads=new Int32Array(count+1),next=new Int32Array(count);
  const word=i=>positions[i]===0?0:bits[i]; // -0 and +0 are the same point.
  const hash=i=>(Math.imul(word(i),73856093)^Math.imul(word(i+1),19349663)^Math.imul(word(i+2),83492791))>>>0;
  const same=(a,b)=>positions[a]===positions[b]&&positions[a+1]===positions[b+1]&&positions[a+2]===positions[b+2];
  const end=i=>i%9===6?i-6:i+3;
  let unmatched=0;
  for(let i=0;i<positions.length;i+=3){
    const j=end(i);
    if(same(i,j))continue;
    const slot=(hash(i)+hash(j))%heads.length;
    let prev=-1,found=false;
    for(let ref=heads[slot];ref;ref=next[ref-1]){
      const other=(ref-1)*3;
      if(same(i,end(other))&&same(j,other)){
        if(prev<0)heads[slot]=next[ref-1];else next[prev]=next[ref-1];
        joinFaces?.(Math.floor(i/9),Math.floor(other/9));
        unmatched--;found=true;break;
      }
      prev=ref-1;
    }
    if(!found){next[i/3]=heads[slot];heads[slot]=i/3+1;unmatched++;}
  }
  if(unmatched)throw Error('mesh');
}

function sectionLoops(edges){
  const loops=[];
  for(const start of edges.keys()){
    while(edges.get(start).length){
      const path=[],seen=new Map();
      let p=start;
      do{
        if(seen.has(p)){
          const loop=path.splice(seen.get(p));
          for(const q of loop)seen.delete(q);
          if(loop.length>2)loops.push(loop);
        }
        seen.set(p,path.length);path.push(p);
        p=edges.get(p)?.pop();
        if(!p)throw Error('mesh');
      }while(p!==start);
      if(path.length>2)loops.push(path);
    }
  }
  return loops;
}

function contains({ring,bounds:[x0,y0,x1,y1]},[x,y]){
  if(x<x0||x>x1||y<y0||y>y1)return false;
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [u,v]=ring[i],[a,b]=ring[j];
    if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)inside=!inside;
  }
  return inside;
}

// Keep separate islands independent, even when two shells touch in XY.
// Triangulating all islands together can bridge unrelated hills across a hole.
function capTriangles(api,loops){
  const groups=[],holes=[],triangles=[];
  let offset=0;
  for(const ring of loops){
    let signed=0,x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [x,y]=ring[i];
      signed+=ring[j][0]*y-ring[j][1]*x;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    const item={ring,offset,signed,bounds:[x0,y0,x1,y1],holes:[]};
    (signed<0?holes:groups).push(item);
    offset+=ring.length;
  }
  groups.sort((a,b)=>a.signed-b.signed);
  for(const hole of holes){
    const parent=groups.find(g=>g.signed>=-hole.signed&&contains(g,hole.ring[0]));
    if(parent)parent.holes.push(hole);
    else groups.push(hole); // Preserve the winding of a separate inner shell.
  }
  for(const g of groups){
    const ids=[],rings=[],starts=[];
    for(const {ring,offset} of [g,...g.holes]){
      if(ids.length)starts.push(ids.length);
      rings.push(ring.map(([x,y],i)=>{ids.push(offset+i);return [x,y];}));
    }
    if(g.signed<0){rings[0].reverse();ids.reverse();}
    const flat=earcut(rings.flat(2),starts);
    // Earcut can discard collinear points. Every boundary segment must
    // survive so the cap and the side have exactly matching STL edges.
    const add=(a,b,c)=>triangles.push(g.signed<0?[ids[c],ids[b],ids[a]]:[ids[a],ids[b],ids[c]]);
    if(flat.length===3*(ids.length+2*starts.length-2)){
      for(let j=0;j<flat.length;j+=3)add(flat[j],flat[j+1],flat[j+2]);
    }else{
      for(const [a,b,c] of api.triangulate(rings,1e-10,false))add(a,b,c);
    }
  }
  return triangles;
}

// On a long straight rim the triangulator can return a flat ear. Move its
// diagonal into the adjacent triangle without removing any rim vertex.
function repairFlatEars(triangles,points){
  const orient=(a,b,c)=>{
    const p=points[a],q=points[b],r=points[c];
    return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  };
  let flat=triangles.filter(t=>orient(...t)<=0);
  if(!flat.length)return;
  const edges=new Map(),key=(a,b)=>a*points.length+b;
  function record(t){
    for(let i=0;i<3;i++)edges.set(key(t[i],t[(i+1)%3]),t);
  }
  for(const t of triangles)record(t);
  for(let pass=0;flat.length&&pass<16;pass++){
    const left=[];
    for(const t of flat){
      let repaired=false;
      for(let j=0;j<3;j++){
        const a=t[j],b=t[(j+1)%3],c=t[(j+2)%3];
        const other=edges.get(key(b,a));
        if(!other)continue;
        const d=other[(other.indexOf(a)+1)%3];
        if(orient(a,d,c)<=0||orient(d,b,c)<=0)continue;
        edges.delete(key(a,b));edges.delete(key(b,a));
        t.splice(0,3,a,d,c);other.splice(0,3,d,b,c);
        record(t);record(other);repaired=true;break;
      }
      if(!repaired)left.push(t);
    }
    if(left.length===flat.length)break;
    flat=left;
  }
}

const coincident=(p,q)=>p[0]===q[0]&&p[1]===q[1]&&p[2]===q[2];

export function clipUpper(api,positions,z,scale){
  // Always traverse crossing edges from low to high for an identical
  // intersection in both adjacent triangles, including after scaling.
  const cut=Math.fround(z),edges=new Map(),points=new Map();
  const point=(x,y,id)=>{
    x=Math.fround(x);y=Math.fround(y);
    const key=id??(x+','+y);
    if(!points.has(key)){
      if(points.size>=400000)throw Error('complex');
      points.set(key,[x,y,0]);
    }
    return points.get(key);
  };
  const intersect=(a,b)=>{
    if(a[2]>b[2])[a,b]=[b,a];
    const t=(cut-a[2])/(b[2]-a[2]);
    return point((a[0]+t*(b[0]-a[0]))*scale,(a[1]+t*(b[1]-a[1]))*scale,a.join()+'/'+b.join());
  };
  const edge=(a,b)=>{
    if(a===b||a[2]!==0||b[2]!==0)return;
    const reverse=edges.get(b),k=reverse?.indexOf(a)??-1;
    if(k>=0){reverse.splice(k,1);return;}
    if(!edges.has(a))edges.set(a,[]);
    edges.get(a).push(b);
  };
  let capacity=0;
  for(let i=0;i<positions.length;i+=9){
    const a=positions[i+2],b=positions[i+5],c=positions[i+8];
    if(Math.max(a,b,c)>cut)capacity+=Math.min(a,b,c)>cut?9:18;
  }
  if(!capacity)return null;
  let out=new Float32Array(capacity),n=0;
  const put=p=>{out[n++]=p[0];out[n++]=p[1];out[n++]=p[2];};
  for(let i=0;i<positions.length;i+=9){
    const a=positions[i+2],b=positions[i+5],c=positions[i+8];
    if(Math.max(a,b,c)<=cut)continue;
    if(Math.min(a,b,c)>cut){
      for(let j=i;j<i+9;j+=3){
        out[n++]=positions[j]*scale;out[n++]=positions[j+1]*scale;out[n++]=(positions[j+2]-cut)*scale;
      }
      continue;
    }
    const poly=[];
    for(let j=0;j<3;j++){
      const k=i+j*3,next=i+(j+1)%3*3;
      const p=positions.subarray(k,k+3),q=positions.subarray(next,next+3);
      if(p[2]===cut)poly.push(point(p[0]*scale,p[1]*scale));
      if(p[2]>cut)poly.push([p[0]*scale,p[1]*scale,(p[2]-cut)*scale]);
      if(p[2]<cut&&q[2]>cut||p[2]>cut&&q[2]<cut)poly.push(intersect(p,q));
    }
    for(let j=0;j<poly.length;j++)edge(poly[j],poly[(j+1)%poly.length]);
    for(let j=2;j<poly.length;j++){
      if(coincident(poly[0],poly[j-1])||coincident(poly[0],poly[j])||coincident(poly[j-1],poly[j]))continue;
      put(poly[0]);put(poly[j-1]);put(poly[j]);
    }
  }
  const loops=sectionLoops(edges);
  let area=0;
  if(loops.length){
    const indices=capTriangles(api,loops);
    const pts=loops.flat();
    repairFlatEars(indices,pts);
    if(n+indices.length*9>out.length){
      const full=new Float32Array(n+indices.length*9);
      full.set(out.subarray(0,n));out=full;
    }
    for(const [a,b,c] of indices){
      const x=pts[a],y=pts[b],w=pts[c];
      if(coincident(x,y)||coincident(y,w)||coincident(w,x))continue;
      area+=((y[0]-x[0])*(w[1]-x[1])-(y[1]-x[1])*(w[0]-x[0]))/2;
      put(x);put(w);put(y);
    }
  }
  const vertices=out.subarray(0,n);
  checkClosed(vertices);
  return {vertices,faces:Uint32Array.from({length:n/3},(_,i)=>i),area};
}
