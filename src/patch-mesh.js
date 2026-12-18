import {joinMeshes} from './materials.js';

// A grid triangle extrudes to six vertices and eight faces. Keep the same
// winding, vertex order and rounding as Surface.polygon + Surface.solid.
const prismFaces=[0,1,2, 3,4,5, 0,5,4, 0,4,1, 1,4,3, 1,3,2, 2,3,5, 2,5,0];
const round=x=>Math.round(x*1e4)/1e4;
const cross=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);

// Small footprints start with only a few prisms. Larger surfaces grow by
// independent blocks, without repeatedly copying the previous coordinates.
export class PatchMesh {
  constructor(){
    this.blocks=[];
    this.vertices=new Float32Array(0);
    this.faces=new Uint32Array(0);
    this.nv=this.nf=0;
  }
  flush(){
    if(this.nf)this.blocks.push({vertices:this.vertices.subarray(0,this.nv),faces:this.faces.subarray(0,this.nf)});
    this.nv=this.nf=0;
  }
  reserve(nv,nf){
    if(this.nv+nv<=this.vertices.length&&this.nf+nf<=this.faces.length)return;
    this.flush();
    const capacity=Math.min(2048,4*2**Math.min(9,this.blocks.length));
    this.vertices=new Float32Array(Math.max(nv,18*capacity));
    this.faces=new Uint32Array(Math.max(nf,24*capacity));
  }
  append({vertices,faces}){
    if(!faces.length)return;
    this.reserve(vertices.length,faces.length);
    this.vertices.set(vertices,this.nv);
    const offset=this.nv/3;
    for(let i=0;i<faces.length;i++)this.faces[this.nf++]=faces[i]+offset;
    this.nv+=vertices.length;
  }
  prism(ax,ay,az,bx,by,bz,cx,cy,cz,ab,bb,cb){
    this.reserve(18,24);
    const offset=this.nv/3;
    this.vertices.set([ax,ay,az,bx,by,bz,cx,cy,cz,cx,cy,cb,bx,by,bb,ax,ay,ab],this.nv);
    this.nv+=18;
    for(let i=0;i<24;i++)this.faces[this.nf++]=offset+prismFaces[i];
  }
  finish(){
    this.flush();
    return joinMeshes(this.blocks);
  }
}

// Fall back to the full triangulator for holes, clipped n-gons, or anything
// close to a degeneracy (including a winding change at Float32 precision).
export function appendTrianglePatch(out,polygon,height,bottom,support){
  const ring=polygon[0];
  if(polygon.length!==1||ring.length!==4)return false;
  const ax=round(ring[1][0]),ay=round(ring[1][1]);
  let bx=round(ring[2][0]),by=round(ring[2][1]),cx=round(ring[0][0]),cy=round(ring[0][1]);
  const det=cross(ax,ay,bx,by,cx,cy);
  if(Math.abs(det)<1e-7)return false;
  if(det<0){[bx,cx]=[cx,bx];[by,cy]=[cy,by];}
  if(cross(Math.fround(ax),Math.fround(ay),Math.fround(bx),Math.fround(by),Math.fround(cx),Math.fround(cy))<=0)return false;
  const az=height(ax,ay),bz=height(bx,by),cz=height(cx,cy);
  const cb=bottom(cx,cy,cz),bb=bottom(bx,by,bz),ab=bottom(ax,ay,az);
  if(![ax,ay,az,bx,by,bz,cx,cy,cz,ab,bb,cb].every(Number.isFinite)
    ||Math.min(az-ab,bz-bb,cz-cb)<1e-5)return false;
  out.prism(ax,ay,az,bx,by,bz,cx,cy,cz,ab,bb,cb);
  if(support)support.prism(ax,ay,ab,bx,by,bb,cx,cy,cb,0,0,0);
  return true;
}
