import {clearOfLandforms} from './catalogue-landforms.js';
import {MIN_TREE_MM} from './tree-scale.js';

export const treePositionKey=(x,y)=>`${Math.round(x*10)},${Math.round(y*10)}`;
const indexes=new WeakMap();
function placementIndex(placements){
  if(!placements)return new Set();
  if(!indexes.has(placements))indexes.set(placements,new Set(placements.map(t=>treePositionKey(t.x,t.y))));
  return indexes.get(placements);
}

// Model coordinates in mm. Keep the planting point clear, while allowing
// a street tree's crown to extend over the kerb or touch a facade.
export function rowTree(ctx,{x,y},treeType=ctx.options.treeType){
  const r=Math.max(MIN_TREE_MM/2,ctx.scale*2.7),edge=r*1.06;
  if(!Number.isFinite(x+y)||x<=edge||y<=edge||x>=ctx.width-edge||y>=ctx.height-edge||
    !ctx.containsLand([x,y])||ctx.containsBuilding([x,y])||ctx.containsRoad([x,y])||
    !clearOfLandforms(ctx.activeLandforms,x,y,edge))return;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,p=[x+r*.2*Math.cos(a),y+r*.2*Math.sin(a)];
    if(!ctx.containsLand(p)||ctx.containsRoad(p))return;
  }
  const ground=ctx.ground(x,y);
  if(!Number.isFinite(ground))return;
  return {x,y,manual:true,row:true,ground,rx:r,ry:r,rz:r*(treeType==='tall'?2:treeType==='round'?1.25:1.55),
    phase:(x+y)*3,rotation:x-y,crownTaper:0};
}

// Preserve the regular spacing through rejected positions instead of
// redistributing trees on either side of a crossing.
export function planTreeRow(ctx,start,end,spacingM){
  if(!ctx||!Number.isFinite(spacingM)||spacingM<6||spacingM>20||
    ![start,end].every(p=>p&&p.x>=0&&p.x<=ctx.width&&p.y>=0&&p.y<=ctx.height))return [];
  const dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy);
  const step=spacingM*ctx.scale;
  if(!(step>0))return [];
  const intervals=Math.floor(distance/step+1e-6);
  const placed=[],occupied=placementIndex(ctx.placements);
  for(let i=0;i<=intervals;i++){
    const t=distance?Math.min(1,i*step/distance):0;
    const tree=rowTree(ctx,{x:start.x+dx*t,y:start.y+dy*t});
    if(tree&&!occupied.has(treePositionKey(tree.x,tree.y)))placed.push(tree);
  }
  return placed;
}
