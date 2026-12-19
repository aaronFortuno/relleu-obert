import {clearOfLandforms} from './catalogue-landforms.js';
import {MIN_TREE_MM} from './tree-scale.js';

// Match the precision of the pole read back from the viewer's Float32 mesh.
export const treePositionKey=(x,y)=>`${Math.round(Math.fround(x)*10)},${Math.round(Math.fround(y)*10)}`;
const indexes=new WeakMap();
function placementIndex(placements){
  if(!placements)return new Map();
  if(!indexes.has(placements))indexes.set(placements,new Map(placements.map(t=>[treePositionKey(t.x,t.y),t])));
  return indexes.get(placements);
}

// Each edit is one undoable gesture. Only the latest version of a row is
// planted. A missing slot stays missing even when the endpoints are moved.
export function treeEdits(strokes,scale){
  const rows=new Map();
  for(const p of strokes){
    if(p.mode==='row'){
      const id=p.rowId??p.gesture;
      let row=rows.get(id);
      if(!row){row={id,excluded:new Set()};rows.set(id,row);}
      if(!row.points||row.gesture!==p.gesture){
        row.gesture=p.gesture;row.points=[];row.line=p.line;
      }
      row.points.push(p);
    }else if(p.mode==='remove-tree'&&p.rowId!=null)rows.get(p.rowId)?.excluded.add(p.slot);
  }
  const legacy=new Map();
  for(const row of rows.values()){
    if(row.line||!scale||!row.id)continue;
    row.line=rowLine(row,scale);
    const {x,y,spacing}=row.line;
    row.points=row.points.map(p=>{
      const slot=Math.round(Math.hypot(p.x-x,p.y-y)*scale/(1000*spacing));
      const point={...p,slot,rowId:row.id,line:row.line};
      legacy.set(p,point);
      return point;
    });
  }
  const active=(legacy.size?strokes.map(p=>legacy.get(p)??p):strokes).filter(p=>{
    if(p.mode!=='row')return true;
    const row=rows.get(p.rowId??p.gesture);
    return row.gesture===p.gesture&&!row.excluded.has(p.slot);
  });
  return {rows,active};
}

export function rowLine({line,points},scale){
  if(line)return line;
  // Old templates only saved the accepted trees. Gaps may span a crossing.
  const first=points[0],last=points.at(-1);
  let step=Infinity;
  for(let i=1;i<points.length;i++){
    step=Math.min(step,Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
  }
  return {x:first.x,y:first.y,endX:last.x,endY:last.y,
    spacing:Number.isFinite(step)?Math.max(6,Math.min(20,Math.round(step*scale/1000))):10};
}

// A road may have cut into a slope or be on a raised deck. Sample the
// actual pavement at the trunk, once per manual point and mesh revision.
const heights=new WeakMap();
function pavementHeight(part,x,y){
  if(!heights.has(part))heights.set(part,new Map());
  const cache=heights.get(part),key=x+','+y;
  if(cache.has(key))return cache.get(key);
  const {vertices:v,faces:f}=part;
  let top=-Infinity;
  for(let i=0;i<f.length;i+=3){
    const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
    if(x<Math.min(v[a],v[b],v[c])||x>Math.max(v[a],v[b],v[c])||
       y<Math.min(v[a+1],v[b+1],v[c+1])||y>Math.max(v[a+1],v[b+1],v[c+1]))continue;
    const bx=v[b]-v[a],by=v[b+1]-v[a+1],cx=v[c]-v[a],cy=v[c+1]-v[a+1],det=bx*cy-cx*by;
    if(det<=1e-12)continue;
    const u=((x-v[a])*cy-(y-v[a+1])*cx)/det,w=((y-v[a+1])*bx-(x-v[a])*by)/det;
    if(u>=-1e-6&&w>=-1e-6&&u+w<=1.000001)top=Math.max(top,(1-u-w)*v[a+2]+u*v[b+2]+w*v[c+2]);
  }
  cache.set(key,top);
  return top;
}

// Model coordinates in mm. Keep the planting point clear, while allowing
// a street tree's crown to extend over the kerb or touch a facade.
export function rowTree(ctx,{x,y,mode,rowId,slot,crown},treeType=ctx.options.treeType,previewZ){
  const single=mode==='single';
  const radius=Math.max(MIN_TREE_MM/2,ctx.scale*2.7);
  const rx=crown?crown.rx*ctx.scale:radius,ry=crown?crown.ry*ctx.scale:radius;
  const r=Math.max(rx,ry),edge=r*1.06;
  if(!Number.isFinite(x+y)||x<=edge||y<=edge||x>=ctx.width-edge||y>=ctx.height-edge||
    !ctx.containsLand([x,y])||ctx.containsBuilding([x,y])||(!single&&ctx.containsRoad([x,y]))||
    !clearOfLandforms(ctx.activeLandforms,x,y,edge))return;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,p=[x+r*.2*Math.cos(a),y+r*.2*Math.sin(a)];
    if(!ctx.containsLand(p)||(!single&&ctx.containsRoad(p)))return;
  }
  // During a drag the pointer already hit the visible surface. Only sample
  // the road mesh for the final position, never cache transient mouse paths.
  let ground=previewZ??ctx.ground(x,y);
  if(single&&ctx.base&&previewZ==null){
    const surface=Math.max(...ctx.base.filter(p=>p.id==='roads'||p.id==='railways').map(p=>pavementHeight(p,x,y)));
    if(Number.isFinite(surface))ground=surface;
  }
  if(!Number.isFinite(ground))return;
  return {x,y,manual:true,row:true,rowId,slot,ground,rx,ry,
    rz:crown?crown.rz*ctx.scale:r*(treeType==='tall'?2:treeType==='round'?1.25:1.55),
    phase:crown?.phase??(x+y)*3,rotation:crown?.rotation??x-y,crownTaper:crown?.crownTaper??0};
}

// Keep the original crown, including the shape of procedural and painted
// trees. Radii are stored in metres so resizing a project keeps their scale.
export function planTreeMove(ctx,source,destination,preview=false){
  if(!ctx||!source||!destination)return [];
  const occupied=placementIndex(ctx.placements);
  const original=occupied.get(treePositionKey(source.x,source.y));
  if(!original||occupied.has(treePositionKey(destination.x,destination.y)))return [];
  const {rx,ry,rz,rotation,phase,crownTaper}=original;
  const crown={rx:rx/ctx.scale,ry:ry/ctx.scale,rz:rz/ctx.scale,rotation,phase,crownTaper};
  const tree=rowTree(ctx,{x:destination.x,y:destination.y,mode:'single',crown},ctx.options.treeType,preview?destination.z:undefined);
  return tree?[{...tree,crown}]:[];
}

// Preserve the regular spacing through rejected positions instead of
// redistributing trees on either side of a crossing.
export function planTreeRow(ctx,start,end,spacingM,{rowId,excluded=[],single=false}={}){
  if(!ctx||!Number.isFinite(spacingM)||spacingM<6||spacingM>20||
    ![start,end].every(p=>p&&p.x>=0&&p.x<=ctx.width&&p.y>=0&&p.y<=ctx.height))return [];
  const dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy);
  const step=spacingM*ctx.scale;
  if(!(step>0))return [];
  const intervals=single?0:Math.floor(distance/step+1e-6);
  const holes=new Set(excluded);
  const placed=[],occupied=placementIndex(ctx.placements);
  for(let i=0;i<=intervals;i++){
    if(holes.has(i))continue;
    const t=distance?Math.min(1,i*step/distance):0;
    const tree=rowTree(ctx,{x:start.x+dx*t,y:start.y+dy*t,mode:single?'single':'row',rowId,slot:i});
    if(!tree)continue;
    const key=treePositionKey(tree.x,tree.y);
    if(!occupied.has(key)||(rowId!=null&&occupied.get(key).rowId===rowId))placed.push(tree);
  }
  return placed;
}
