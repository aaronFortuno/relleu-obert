import {checkClosed} from './recovery-cut.js';

// The three corners of every STL triangle are stored independently. Pairing
// opposite edges partitions each material into closed shells without welding
// unrelated features that happen to share just one vertex.
function components(count){
  const parent=new Int32Array(count).fill(-1);
  function root(i){
    while(parent[i]>=0){
      if(parent[parent[i]]>=0)parent[i]=parent[parent[i]];
      i=parent[i];
    }
    return i;
  }
  function join(a,b){
    a=root(a);b=root(b);
    if(a===b)return;
    if(parent[a]>parent[b])[a,b]=[b,a];
    parent[a]+=parent[b];parent[b]=a;
  }
  return {root,join};
}

function bounds(){
  return [Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
}
function include(box,p,i){
  for(let k=0;k<9;k+=3)for(let d=0;d<3;d++){
    const v=p[i+k+d];
    if(v<box[d])box[d]=v;
    if(v>box[d+3])box[d+3]=v;
  }
}
function findShells(parts){
  const shells=[];
  for(const [part,{positions:p}] of parts.entries()){
    const uf=components(p.length/9),byRoot=new Map();
    checkClosed(p,uf.join);
    for(let i=0;i<p.length;i+=9){
      const id=uf.root(i/9);
      let shell=byRoot.get(id);
      if(!shell){
        if(shells.length>=100000)throw Error('complex');
        shell={part,p,box:bounds(),area:0,faces:[],id:shells.length};
        byRoot.set(id,shell);shells.push(shell);
      }
      shell.faces.push(i);
      include(shell.box,p,i);
      if(p[i+2]===0&&p[i+5]===0&&p[i+8]===0)
        shell.area+=((p[i+3]-p[i])*(p[i+7]-p[i+1])-(p[i+4]-p[i+1])*(p[i+6]-p[i]))/2;
    }
  }
  for(const s of shells)s.area=Math.abs(s.area);
  return shells;
}

// Compare actual surfaces, including coplanar contacts with different
// triangulations. A common projected footprint alone is not a connection.
const eps=1e-5;
function overlaps(a,b){
  for(let d=0;d<3;d++)if(a[d]>b[d+3]+eps||b[d]>a[d+3]+eps)return false;
  return true;
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function triangle(p,i){
  const vertices=[0,3,6].map(k=>[p[i+k],p[i+k+1],p[i+k+2]]);
  const edges=vertices.map((v,j)=>sub(vertices[(j+1)%3],v));
  const n=cross(edges[0],edges[1]),length=Math.hypot(...n);
  return {vertices,edges,normal:length?n.map(v=>v/length):null};
}
function facesTouch(a,b){
  if(!a.normal||!b.normal)return false;
  const distances=(u,v)=>v.vertices.map(p=>dot(u.normal,sub(p,u.vertices[0])));
  const ab=distances(a,b),ba=distances(b,a);
  if(ab.every(x=>Math.abs(x)<=eps)&&ba.every(x=>Math.abs(x)<=eps)){
    // Positive-area overlap, not a single point or a common rim.
    for(const t of [a,b])for(const e of t.edges){
      const axis=cross(t.normal,e);
      const left=a.vertices.map(p=>dot(axis,p)),right=b.vertices.map(p=>dot(axis,p));
      if(Math.min(Math.max(...left),Math.max(...right))-Math.max(Math.min(...left),Math.min(...right))<=eps*Math.hypot(...axis))return false;
    }
    return true;
  }
  // Non-coplanar faces must cross both planes, with no separating edge axis.
  if(Math.min(...ab)>=-eps||Math.max(...ab)<=eps||Math.min(...ba)>=-eps||Math.max(...ba)<=eps)return false;
  for(const u of a.edges)for(const v of b.edges){
    const axis=cross(u,v);
    const l=a.vertices.map(p=>dot(axis,p)),r=b.vertices.map(p=>dot(axis,p));
    if(Math.max(...l)<Math.min(...r)||Math.max(...r)<Math.min(...l))return false;
  }
  return true;
}

// Only index the surfaces of shells whose boxes have a candidate neighbour.
function tree(p,faces){
  const box=bounds();
  for(const i of faces)include(box,p,i);
  if(faces.length<=8)return {box,items:faces.map(i=>{
    const rect=bounds();include(rect,p,i);return {box:rect,i};
  })};
  let d=0;
  for(let k=1;k<3;k++)if(box[k+3]-box[k]>box[d+3]-box[d])d=k;
  const center=i=>p[i+d]+p[i+d+3]+p[i+d+6];
  faces.sort((a,b)=>center(a)-center(b));
  const mid=faces.length>>1;
  return {box,left:tree(p,faces.slice(0,mid)),right:tree(p,faces.slice(mid))};
}
function intersects(a,b,p,q){
  if(!overlaps(a.box,b.box))return false;
  if(a.left)return intersects(a.left,b,p,q)||intersects(a.right,b,p,q);
  if(b.left)return intersects(a,b.left,p,q)||intersects(a,b.right,p,q);
  for(const u of a.items)for(const v of b.items){
    if(overlaps(u.box,v.box)&&facesTouch(triangle(p,u.i),triangle(q,v.i)))return true;
  }
  return false;
}

// A closed cavity or an inlay completely embedded in another shell has no
// crossing edges. Use the signed solid angle at a vertex of the inner shell.
function enclosed(a,b){
  for(let d=0;d<3;d++)if(a.box[d]<b.box[d]||a.box[d+3]>b.box[d+3])return false;
  const i=a.faces[0],origin=a.p.subarray(i,i+3);
  let angle=0;
  for(const j of b.faces){
    const [u,v,w]=[0,3,6].map(k=>sub(b.p.subarray(j+k,j+k+3),origin));
    const x=Math.hypot(...u),y=Math.hypot(...v),z=Math.hypot(...w);
    angle+=2*Math.atan2(dot(u,cross(v,w)),x*y*z+dot(u,v)*z+dot(v,w)*x+dot(w,u)*y);
  }
  return Math.abs(angle)>2*Math.PI+eps;
}

function groupShells(shells){
  const uf=components(shells.length);
  shells.sort((a,b)=>a.box[0]-b.box[0]);
  for(let i=0;i<shells.length;i++){
    const a=shells[i];
    for(let j=i+1;j<shells.length;j++){
      const b=shells[j];
      if(b.box[0]>a.box[3]+eps)break;
      if(!overlaps(a.box,b.box)||uf.root(a.id)===uf.root(b.id))continue;
      a.tree??=tree(a.p,a.faces.slice());
      b.tree??=tree(b.p,b.faces.slice());
      if(intersects(a.tree,b.tree,a.p,b.p)||enclosed(a,b)||enclosed(b,a))uf.join(a.id,b.id);
    }
    a.tree=null;
  }
  const groups=new Map();
  for(const s of shells){
    const id=uf.root(s.id);
    if(!groups.has(id))groups.set(id,{shells:[],area:0});
    const group=groups.get(id);
    group.shells.push(s);group.area+=s.area;
  }
  return [...groups.values()];
}

// Several materials can occupy part of the same contact patch. Measure
// their union, leaving holes open and counting each square millimetre once.
function contactArea(api,group){
  if(group.shells.length===1)return group.area;
  const caps=[];
  for(const {faces,p,area} of group.shells){
    if(!area)continue;
    for(const i of faces){
      if(p[i+2]||p[i+5]||p[i+8])continue;
      if(caps.length>=400000)throw Error('complex');
      caps.push([0,3,6].map(k=>[p[i+k],p[i+k+1]]));
    }
  }
  if(!caps.length)return 0;
  const section=new api.CrossSection(caps,'NonZero');
  try{return section.area();}finally{section.delete();}
}

export function analyzeIslands(api,parts){
  const groups=groupShells(findShells(parts));
  for(const g of groups)g.area=contactArea(api,g);
  groups.sort((a,b)=>b.area-a.area);
  // Pack whole shells in descending contact area. Moving the threshold
  // then only changes the end of each buffer, never the geometry.
  const packed=parts.map(part=>({...part,positions:new Float32Array(part.positions.length)}));
  const ends=parts.map(()=>0);
  const limits=groups.map(g=>{
    let top=0;
    for(const {part,p,faces} of g.shells){
      const out=packed[part].positions;
      for(const i of faces){
        out.set(p.subarray(i,i+9),ends[part]);ends[part]+=9;
        top=Math.max(top,p[i+2],p[i+5],p[i+8]);
      }
    }
    return {area:g.area,ends:ends.slice(),top};
  });
  return {packed,limits};
}

export function selectIslands({packed,limits},minimum,selection){
  if(selection!=null){
    if(!(selection instanceof Uint8Array)||selection.length!==limits.length||selection.some(v=>v>1))throw Error('range');
    const kept=selection.reduce((count,n)=>count+n,0);
    if(!kept)throw Error('noIslands');
    const parts=[];
    for(const [k,part] of packed.entries()){
      let size=0;
      const ranges=[];
      for(let i=0;i<limits.length;i++){
        if(!selection[i])continue;
        const start=i?limits[i-1].ends[k]:0,end=limits[i].ends[k];
        if(end>start){ranges.push([start,end]);size+=end-start;}
      }
      if(!size)continue;
      const positions=new Float32Array(size);
      let offset=0;
      for(const [start,end] of ranges){
        positions.set(part.positions.subarray(start,end),offset);
        offset+=end-start;
      }
      parts.push({...part,positions});
    }
    return {parts,kept,removed:limits.length-kept};
  }
  if(!Number.isFinite(minimum)||minimum<=0)throw Error('range');
  let kept=0;
  while(kept<limits.length&&limits[kept].area>=minimum)kept++;
  if(!kept)throw Error('noIslands');
  const parts=packed.map((part,i)=>({...part,positions:part.positions.subarray(0,limits[kept-1].ends[i])}))
    .filter(part=>part.positions.length);
  return {parts,kept,removed:limits.length-kept};
}
