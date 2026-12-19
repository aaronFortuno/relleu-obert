import {alpineCrownHeightFactor} from './relief-forest-trees.js';

// Every crown has five complete rings and two poles. Share the topology,
// not the positions: each tree keeps its original dimensions and phase.
const rings=6,segments=8;
const vertexCount=(rings-1)*segments+2;
const vertex=(i,j)=>i===0?0:i===rings?vertexCount-1:1+(i-1)*segments+j%segments;
const topology=[];
for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){
  const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
  if(b!==c)topology.push(a,b,c);
  if(a!==d)topology.push(a,c,d);
}
// The first vertex of each crown is its top pole, directly above the trunk.
export const crownVertices=vertexCount,crownIndices=topology.length;
const directions=Array.from({length:segments},(_,j)=>{
  const u=j/segments*Math.PI*2;
  return {x:Math.cos(u),y:Math.sin(u),phase:3*u};
});
const levels=Array.from({length:rings+1},(_,i)=>{
  const t=i/rings,v=t*Math.PI;
  return {round:Math.sin(v),cone:Math.min(t*1.5,(1-t)*3),z:Math.cos(v)};
});

function writeVertices({x,y,ground,rx,ry,rz,rotation=0,phase=0,crownTaper=0},out,offset){
  const z=ground+rz-Math.min(.3,rz*.35),stretch=alpineCrownHeightFactor(crownTaper);
  const cos=Math.cos(rotation),sin=Math.sin(rotation);
  for(let i=0;i<=rings;i++){
    const level=levels[i],radius=level.round+(level.cone-level.round)*crownTaper;
    const elevation=z+rz*level.z;
    const h=stretch>1&&elevation>ground?ground+(elevation-ground)*stretch:elevation;
    const count=i===0||i===rings?1:segments;
    for(let j=0;j<count;j++){
      const dir=directions[j],w=1+.05*Math.cos(dir.phase+phase)*radius;
      const dx=rx*radius*dir.x*w,dy=ry*radius*dir.y*w;
      out[offset++]=x+dx*cos-dy*sin;
      out[offset++]=y+dx*sin+dy*cos;
      out[offset++]=h;
    }
  }
}

export function treeMesh(tree){
  const vertices=[];
  writeVertices(tree,vertices,0);
  return {vertices,faces:topology.slice()};
}

export function forestMesh(placements,onProgress,onBatch){
  const vertices=new Float32Array(placements.length*vertexCount*3);
  const faces=new Uint32Array(placements.length*topology.length);
  let start=0,last=performance.now();
  function flush(end){
    if(!onBatch||end===start)return;
    const complete=start===0&&end===placements.length;
    const indices=complete?faces:faces.slice(start*topology.length,end*topology.length);
    if(start)for(let k=0;k<indices.length;k++)indices[k]-=start*vertexCount;
    onBatch({vertices:complete?vertices:vertices.slice(start*vertexCount*3,end*vertexCount*3),faces:indices});
    start=end;
    last=performance.now();
  }
  for(let i=0;i<placements.length;i++){
    if(onProgress&&i%128===0){
      onProgress(i,placements.length);
      if(performance.now()-last>=180)flush(i);
    }
    const offset=i*vertexCount,base=i*topology.length;
    writeVertices(placements[i],vertices,offset*3);
    for(let j=0;j<topology.length;j++)faces[base+j]=offset+topology[j];
  }
  flush(placements.length);
  return {vertices,faces};
}
