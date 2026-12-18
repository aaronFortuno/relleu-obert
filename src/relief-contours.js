import {fractionalBounds,reliefBoundsClipper,sampleBounds} from './relief-bounds.js';
import {visitReliefCell} from './relief-cells.js';
import earcut from 'earcut';
import {polygonOps} from './polygon-ops.js';

export const RELIEF_SKIN_DEPTH=.65;
const pc=polygonOps();

// A regional overview is useful on a panorama, but its cells become patches
// several millimetres across when used for a close-up.
export function printableReliefCoverage(coverage,project){
  const maximumPixelMM=2;
  return coverage.filter(({overview,bbox,width,height})=>{
    if(!overview)return true;
    const [west,south,east,north]=bbox;
    const [x,y]=project([west,south]);
    const [u,v]=project([west+(east-west)/width,south]);
    const [p,q]=project([west,south+(north-south)/height]);
    return Math.max(Math.hypot(u-x,v-y),Math.hypot(p-x,q-y))<=maximumPixelMM;
  });
}

// Interpolate class weights on the raster. Each grid vertex receives three
// scores, with a tiny deterministic bias for exact categorical ties.
export function sampleCoverage(coverage,lon,lat,out,offset){
  out[offset]=1;
  for(const {bbox:[w,s,e,n],width,height,values} of coverage){
    if(lon<w||lon>=e||lat<=s||lat>n)continue;
    const x=Math.max(0,Math.min(width-1,(lon-w)/(e-w)*width-.5));
    const y=Math.max(0,Math.min(height-1,(n-lat)/(n-s)*height-.5));
    const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
    const right=Math.min(ix+1,width-1),below=Math.min(iy+1,height-1);
    out[offset]=0;
    const add=(col,row,weight)=>{
      const value=values[row*width+col];
      out[offset+(value===60?1:value===70?2:0)]+=weight;
    };
    add(ix,iy,(1-u)*(1-v));add(right,iy,u*(1-v));
    add(ix,below,(1-u)*v);add(right,below,u*v);
    break;
  }
  out[offset+1]+=.0001;
  out[offset+2]+=.0002;
}

function clip(poly,score){
  const result=[];
  let a=poly.at(-1),da=score(a);
  for(const b of poly){
    const db=score(b);
    if((da>=0)!==(db>=0)){
      const t=da/(da-db);
      result.push(a.map((value,i)=>value+(b[i]-value)*t));
    }
    if(db>=0)result.push(b);
    a=b;da=db;
  }
  return result;
}

function grow(array,minimum){
  if(minimum<=array.length)return array;
  const bigger=new array.constructor(Math.max(minimum,array.length*2));
  bigger.set(array);
  return bigger;
}

function skinBuilder(bounds,grid,toBase=false,bottomAt){
  const {left,bottom}=bounds,{resolution:n,rows=n,width,height}=grid;
  const nodes=sampleBounds(bounds),stride=nodes.right-nodes.left+1;
  // Empty materials need no grid-sized vertex index.
  let integer;
  const trim=fractionalBounds(bounds)?reliefBoundsClipper(bounds):null;
  const intersections=new Map(),boundary=new Map(),edgeStride=2**24;
  let vertices=new Float32Array(1024),faces=new Uint32Array(1024),nv=0,nf=0;
  function vertex(point){
    let [x,y,z]=point;
    const vx=Math.fround((x-left)*width/n),vy=Math.fround((y-bottom)*height/rows);
    const ix=Math.round(x),iy=Math.round(y);
    if(vx===Math.fround((ix-left)*width/n))x=ix;
    if(vy===Math.fround((iy-bottom)*height/rows))y=iy;
    const lattice=Number.isInteger(x)&&Number.isInteger(y);
    if(lattice)integer??=new Uint32Array(stride*(nodes.top-nodes.bottom+1));
    const key=lattice?(y-nodes.bottom)*stride+x-nodes.left:vx+','+vy;
    const found=lattice?integer[key]:intersections.get(key);
    if(found)return found-1;
    vertices=grow(vertices,nv+6);
    const index=nv/3;
    vertices[nv++]=vx;vertices[nv++]=vy;vertices[nv++]=z;
    vertices[nv++]=vx;vertices[nv++]=vy;vertices[nv++]=bottomAt?bottomAt(point):toBase?0:z-RELIEF_SKIN_DEPTH;
    if(lattice)integer[key]=index+1;
    else intersections.set(key,index+1);
    return index;
  }
  function tri(a,b,c){
    if(a===b||b===c||c===a)return;
    faces=grow(faces,nf+3);
    faces[nf++]=a;faces[nf++]=b;faces[nf++]=c;
  }
  const wall=(a,b)=>{tri(a,a+1,b+1);tri(a,b+1,b);};
  function edge(a,b,face){
    const key=Math.min(a,b)*edgeStride+Math.max(a,b);
    if(boundary.has(key))boundary.delete(key);
    else boundary.set(key,a<b?face+1:-face-1);
  }
  function splitPinches(){
    const degree=new Map();
    for(const key of boundary.keys()){
      const a=Math.floor(key/edgeStride),b=key%edgeStride;
      degree.set(a,(degree.get(a)||0)+1);
      degree.set(b,(degree.get(b)||0)+1);
    }
    const pinches=new Map();
    for(const [id,count] of degree)if(count>2)pinches.set(id,[]);
    if(!pinches.size)return new Map();
    for(let face=0;face<nf;face+=6){
      for(let i=0;i<3;i++){
        const fan=pinches.get(faces[face+i]);
        if(fan)fan.push([face,faces[face+(i+1)%3],faces[face+(i+2)%3]]);
      }
    }
    const replacements=new Map();
    for(const [id,fan] of pinches){
      const neighbours=new Map();
      for(const corner of fan)for(const neighbour of corner.slice(1)){
        if(!neighbours.has(neighbour))neighbours.set(neighbour,[]);
        neighbours.get(neighbour).push(corner);
      }
      const pending=new Set(fan);
      let first=true;
      while(pending.size){
        const component=[pending.values().next().value];
        pending.delete(component[0]);
        for(const corner of component)for(const neighbour of corner.slice(1)){
          for(const next of neighbours.get(neighbour))if(pending.delete(next))component.push(next);
        }
        if(first){first=false;continue;}
        vertices=grow(vertices,nv+6);
        const copy=nv/3;
        vertices.copyWithin(nv,id*3,id*3+6);nv+=6;
        for(const [face] of component){
          for(let i=0;i<6;i++){
            if(faces[face+i]===id)faces[face+i]=copy;
            else if(faces[face+i]===id+1)faces[face+i]=copy+1;
          }
          if(!replacements.has(face))replacements.set(face,new Map());
          replacements.get(face).set(id,copy);
        }
      }
    }
    return replacements;
  }
  function patch(poly){
    if(poly.length<3)return;
    const a=vertex(poly[0]);
    let b=vertex(poly[1]);
    for(let i=2;i<poly.length;i++){
      const c=vertex(poly[i]);
      if(a!==b&&b!==c&&a!==c){
        edge(a,b,nf);edge(b,c,nf);edge(c,a,nf);
        tri(a,b,c);tri(a+1,c+1,b+1);
      }
      b=c;
    }
  }
  return {
    // Trim the same triangles as the uncut surface, including any nonplanar
    // vegetation. Retriangulating whole contours would change their heights.
    patch:trim?poly=>{
      for(let i=1;i+1<poly.length;i++)patch(trim([poly[0],poly[i],poly[i+1]]));
    }:patch,
    finish(){
      if(!nf)return null;
      // Build walls from actual open top edges. Independent clipping passes
      // can otherwise classify the same almost coincident edge twice.
      const replacements=splitPinches();
      for(const [key,face] of boundary){
        let a=Math.floor(key/edgeStride),b=key%edgeStride;
        const moved=replacements.get(Math.abs(face)-1);
        a=moved?.get(a)??a;b=moved?.get(b)??b;
        if(face>0)wall(a,b);
        else wall(b,a);
      }
      return {vertices:vertices.slice(0,nv),faces:faces.slice(0,nf)};
    }
  };
}

export function clippedReliefCore(grid,bounds,depth){
  const {left,bottom,right,top}=sampleBounds(bounds),stride=right-left+1;
  const {resolution:n,rows=n,width,height,heights,diagonals,centreHeights}=grid;
  const trim=reliefBoundsClipper(bounds),nodes=new Uint32Array(stride*(top-bottom+1));
  const seamNodes=new Map(),floorNodes=new Map();
  let vertices=new Float32Array(nodes.length*3),faces=new Uint32Array((right-left)*(top-bottom)*6),nv=0,nf=0;
  function vertex(x,y,z){
    vertices=grow(vertices,nv+3);
    vertices[nv++]=x;vertices[nv++]=y;vertices[nv++]=z;
    return nv/3-1;
  }
  function triangle(a,b,c){
    if(a===b||b===c||a===c)return;
    faces=grow(faces,nf+3);
    faces[nf++]=a;faces[nf++]=b;faces[nf++]=c;
  }
  const xMM=x=>Math.fround((x-bounds.left)*width/n),yMM=y=>Math.fround((y-bounds.bottom)*height/rows);
  const centre=vertex(xMM((bounds.left+bounds.right)/2),yMM((bounds.bottom+bounds.top)/2),0);
  const near=(a,b)=>Math.abs(a-b)<1e-10;
  function topIndex([x,y,z]){
    const px=xMM(x),py=yMM(y),ix=Math.round(x),iy=Math.round(y);
    if(px===xMM(ix)&&py===yMM(iy)){
      const key=(iy-bottom)*stride+ix-left;
      if(!nodes[key])nodes[key]=vertex(px,py,z)+1;
      return nodes[key]-1;
    }
    const key=px+','+py;
    if(!seamNodes.has(key))seamNodes.set(key,vertex(px,py,z));
    return seamNodes.get(key);
  }
  function floorIndex(i){
    if(!floorNodes.has(i))floorNodes.set(i,vertex(vertices[i*3],vertices[i*3+1],0));
    return floorNodes.get(i);
  }
  function patch(poly){
    if(poly.length<3)return;
    const ids=poly.map(topIndex);
    for(let i=1;i+1<ids.length;i++)triangle(ids[0],ids[i],ids[i+1]);
    for(let i=0;i<ids.length;i++){
      const j=(i+1)%ids.length,a=poly[i],b=poly[j],p=ids[i],q=ids[j];
      if(p===q)continue;
      if(!(near(a[0],bounds.left)&&near(b[0],bounds.left)||near(a[0],bounds.right)&&near(b[0],bounds.right)||
           near(a[1],bounds.bottom)&&near(b[1],bounds.bottom)||near(a[1],bounds.top)&&near(b[1],bounds.top)))continue;
      const pb=floorIndex(p),qb=floorIndex(q);
      triangle(p,pb,qb);triangle(p,qb,q);
      // The rectangular bottom only needs the perimeter and a centre fan.
      triangle(centre,qb,pb);
    }
  }
  const point=(x,y)=>[x,y,heights[y*(n+1)+x]-depth];
  const trianglePatch=(a,b,c)=>patch(trim([a,b,c]));
  for(let y=bottom;y<top;y++)for(let x=left;x<right;x++){
    const a=point(x,y),b=point(x+1,y),c=point(x+1,y+1),d=point(x,y+1);
    const i=y*n+x;
    visitReliefCell(a,b,c,d,diagonals[i],centreHeights?.[i]-depth,trianglePatch);
  }
  return {vertices:vertices.slice(0,nv),faces:faces.slice(0,nf)};
}

export function coverageSkins(grid,bounds,coastal=false){
  const {left,bottom,right,top}=sampleBounds(bounds);
  const {resolution:n,heights,diagonals,scores,lakeWeights,forestWeights,oceanWeights,seaLevelMM,centreHeights}=grid;
  const channels=grid.channelStrips??grid.streamStrips;
  const hasChannels=channels?.some(column=>column.length);
  const layered=scores||lakeWeights||forestWeights||hasChannels;
  const exclusions=grid.channelExclusions??[grid.boundaryStrips,grid.routeStrips];
  // Match the exact vector strip used by the water solid. A sampled mask could
  // entirely miss a brook narrower than one terrain cell. Work by column, and
  // avoid clipping any material where a drawing overlay has priority.
  const channelColumns=hasChannels?channels.map((column,i)=>{
    if(!column.length)return [];
    const blocked=exclusions.flatMap(layer=>layer?.[i]?.length?[layer[i]]:[]);
    const visible=blocked.length?pc.difference(column,...blocked):column;
    return visible.map(polygon=>{
      let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
      const rings=polygon.map(ring=>ring.map(([px,py])=>{
        const x=px/grid.width*n,y=py/grid.height*(grid.rows??n);
        left=Math.min(left,x);right=Math.max(right,x);
        bottom=Math.min(bottom,y);top=Math.max(top,y);
        return [x,y];
      }));
      return {rings,left,right,bottom,top};
    });
  }):null;
  let activeChannels;
  const builders=!coastal||layered?Array.from({length:5},()=>skinBuilder(bounds,grid)):[];
  const sea=coastal?skinBuilder(bounds,grid,true):null;
  const core=coastal?skinBuilder(bounds,grid,true):null;
  const point=(x,y)=>{
    const i=y*(n+1)+x;
    return [x,y,heights[i],scores?.[i*3]??1,scores?.[i*3+1]??0,scores?.[i*3+2]??0,lakeWeights?.[i]??-1,forestWeights?.[i]??-1,oceanWeights?.[i]??-1];
  };
  const kindAt=p=>p[3]>p[4]?(p[3]>p[5]?0:2):(p[4]>p[5]?1:2);
  function dryPatch(kind,poly,a,b,c){
    if(!activeChannels?.length){builders[kind].patch(poly);return;}
    let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
    for(const [x,y]of poly){left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);}
    const crossing=activeChannels.filter(p=>p.left<right&&p.right>left&&p.bottom<top&&p.top>bottom);
    if(!crossing.length){builders[kind].patch(poly);return;}
    const polygons=pc.difference([[poly.map(p=>p.slice(0,2))]],crossing.map(p=>p.rings));
    if(!polygons.length)return;
    const determinant=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const sx=((b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]))/determinant;
    const sy=((c[2]-a[2])*(b[0]-a[0])-(b[2]-a[2])*(c[0]-a[0]))/determinant;
    for(const polygon of polygons){
      const xy=[],holes=[];
      for(const [index,ring]of polygon.entries()){
        if(index)holes.push(xy.length/2);
        for(let i=0;i<ring.length-1;i++)xy.push(ring[i][0],ring[i][1]);
      }
      const indices=earcut(xy,holes);
      for(let i=0;i<indices.length;i+=3){
        const points=indices.slice(i,i+3).map(index=>{
          const x=xy[index*2],y=xy[index*2+1];
          return [x,y,a[2]+sx*(x-a[0])+sy*(y-a[1])];
        });
        const [p,q,r]=points,area=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
        if(Math.abs(area)<1e-12)continue;
        if(area<0)[points[1],points[2]]=[points[2],points[1]];
        builders[kind].patch(points);
      }
    }
  }
  function triangle(a,b,c){
    let poly=[a,b,c];
    if(coastal){
      if(a[8]>0||b[8]>0||c[8]>0){
        const water=clip(poly,p=>p[8]);
        sea.patch(water.map(([x,y])=>[x,y,seaLevelMM]));
        poly=clip(poly,p=>-p[8]);
        if(poly.length<3)return;
      }
      // The two masks share the same shoreline; only the dry area has a core.
      core.patch(layered?poly.map(([x,y,z])=>[x,y,z-RELIEF_SKIN_DEPTH]):poly);
      if(!layered)return;
    }
    if(a[6]>0||b[6]>0||c[6]>0){
      if(a[6]>0&&b[6]>0&&c[6]>0){builders[3].patch(poly);return;}
      const water=clip(poly,p=>p[6]);
      if(water.length>=3)builders[3].patch(water);
      poly=clip(poly,p=>-p[6]);
      if(poly.length<3)return;
    }
    if(a[7]>0&&b[7]>0&&c[7]>0){dryPatch(4,poly,a,b,c);return;}
    if(forestWeights&&poly.some(p=>p[7]>0)){
      const forest=clip(poly,p=>p[7]);
      if(forest.length>=3)dryPatch(4,forest,a,b,c);
      poly=clip(poly,p=>-p[7]);
      if(poly.length<3)return;
    }
    const first=kindAt(a);
    if(first===kindAt(b)&&first===kindAt(c)){
      dryPatch(first,poly,a,b,c);
      return;
    }
    for(let kind=0;kind<3;kind++){
      let region=poly;
      for(let other=0;other<3&&region.length;other++)if(kind!==other)region=clip(region,p=>p[3+kind]-p[3+other]);
      if(region.length>=3)dryPatch(kind,region,a,b,c);
    }
  }
  // Adjacent cells share their samples. Keep one scanline, not four fresh
  // points per cell or a second copy of the entire elevation grid.
  const row=Array.from({length:right-left+1},(_,i)=>point(left+i,bottom));
  for(let y=bottom;y<top;y++){
    let a=row[0],d=row[0]=point(left,y+1);
    for(let x=left;x<right;x++){
      const column=channelColumns?.[x];
      activeChannels=column?.length?column.filter(p=>p.bottom<y+1&&p.top>y):null;
      const b=row[x-left+1],c=point(x+1,y+1);
      row[x-left+1]=c;
      const i=y*n+x;
      visitReliefCell(a,b,c,d,diagonals[i],centreHeights?.[i],triangle);
      a=b;d=c;
    }
  }
  const skins=builders.map(builder=>builder.finish());
  if(coastal){
    skins[5]=sea.finish();
    skins[6]=core.finish();
  }
  return skins;
}

export function vegetationSkin(grid,bounds){
  const {vegetationTexture,heights,diagonals,resolution:n,rows=n,width,height,centreHeights}=grid;
  if(!vegetationTexture)return null;
  const {coverage,raise}=vegetationTexture,{left,bottom,right,top}=sampleBounds(bounds);
  const skin=skinBuilder(bounds,grid,false,point=>point[3]-.06);
  const trim=fractionalBounds(bounds)?reliefBoundsClipper(bounds):null;
  const point=(x,y,index)=>[x,y,heights[index],coverage[index],raise[index]];
  let area=0;
  function patch(a,b,c){
    if(a[3]<=0&&b[3]<=0&&c[3]<=0)return;
    const triangle=[a,b,c];
    const contour=triangle.every(p=>p[3]>=0)?triangle:clip(triangle,p=>p[3]);
    if(contour.length<3)return;
    const areaContour=trim?trim(contour):contour;
    for(let i=1;i+1<areaContour.length;i++){
      const [p,q,r]=[areaContour[0],areaContour[i],areaContour[i+1]];
      area+=((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2;
    }
    skin.patch(contour.map(([x,y,ground,weight,offset])=>{
      const fade=Math.max(0,Math.min(1,weight));
      return [x,y,ground+offset*fade*fade*(3-2*fade),ground];
    }));
  }
  for(let y=bottom;y<top;y++)for(let x=left;x<right;x++){
    const i=y*(n+1)+x,j=i+n+1;
    if(coverage[i]<=0&&coverage[i+1]<=0&&coverage[j]<=0&&coverage[j+1]<=0)continue;
    const a=point(x,y,i),b=point(x+1,y,i+1),c=point(x+1,y+1,j+1),d=point(x,y+1,j);
    const cell=y*n+x;
    visitReliefCell(a,b,c,d,diagonals[cell],centreHeights?.[cell],patch);
  }
  const mesh=skin.finish();
  return mesh&&{...mesh,areaMM2:area*width*height/(n*rows)};
}
