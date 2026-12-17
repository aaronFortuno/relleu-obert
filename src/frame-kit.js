import {buildFrameBody,framePlan} from './wall-frame.js';
import {solidPart} from './accessory-solids.js';
import {planFrameSplits} from './frame-splits.js';
import {packFramePlates} from './frame-plates.js';

// A loose butterfly key sits flush inside two neighbouring blind sockets.
// The flat sides resist separation in XY. Adhesive is needed for hanging.
const socket=[[-6,-6],[0,-3.3],[6,-6],[6,6],[0,3.3],[-6,6]];
const key=[[-5.8,-5.7],[0,-3.1],[5.8,-5.7],[5.8,5.7],[0,3.1],[-5.8,5.7]];
export const displayDefaults={
  width:90,height:90,edge:5,rim:3.5,depth:5,plate:4,gap:.4,
  backing:'open',mount:'glue',hanger:'none',cols:4,rows:5,bed:200,
};
export const bedRange=[120,450];
export const countRange=[1,10];

function trayLayout(plan,cols,rows){
  const [width,height]=plan.outer;
  const tiles=[],joins=[],sockets=[];
  // Every side is socketed, even on perimeter trays. All trays are identical.
  for(const fraction of [.25,.75]){
    for(const side of [0,1]){
      sockets.push({x:side*width,y:fraction*height,axis:'x'},
        {x:fraction*width,y:side*height,axis:'y'});
    }
  }
  for(let row=1;row<=rows;row++)for(let col=1;col<=cols;col++){
    const x=(col-1)*width,y=(rows-row)*height;
    tiles.push({row,col,x,y,width,height});
    for(const fraction of [.25,.75]){
      if(col<cols)joins.push({x:x+width,y:y+fraction*height,axis:'x'});
      if(row>1)joins.push({x:x+fraction*width,y:y+height,axis:'y'});
    }
  }
  return {tiles,joins,sockets};
}

function splitBody(api,original,plan,layout,display){
  const {Manifold:M}=api;
  const keepers=[];
  const keep=s=>{keepers.push(s);return s;};
  const part=(solid,id)=>solidPart(solid,id,id,'#365d45');
  try{
    const shape=keep(M.extrude([socket],3.6));
    const rotated=keep(shape.rotate([0,0,90]));
    const cutters=(layout.sockets??layout.joins).map(({x,y,axis})=>
      keep((axis==='x'?shape:rotated).translate([x,y,-1])));
    const cut=keep(original.subtract(keep(M.union(cutters))));
    const insert=part(keep(M.extrude([key],2.4)),'clau');
    const tray=display?part(cut,'safata'):null;
    const pieces=layout.tiles.map(tile=>{
      if(tray)return {...tile,part:tray};
      const {x,y,width,height,row,col}=tile;
      // The exterior is already trimmed. Extend the mask past the exterior
      // to avoid coincident faces after the conversion to Float32.
      const [w,h,d]=plan.outer;
      const left=x===0?-1:x, bottom=y===0?-1:y;
      const right=x+width>=w-1e-6?w+1:x+width,top=y+height>=h-1e-6?h+1:y+height;
      const mask=keep(keep(M.cube([right-left,top-bottom,d+2])).translate([left,bottom,-1]));
      const local=keep(keep(cut.intersect(mask)).translate([-x,-y,0]));
      return {...tile,part:part(local,'F'+row+'-C'+col)};
    });
    return {pieces,insert};
  }finally{for(const s of keepers.reverse())s.delete();}
}

export function buildFrameKit(api,options){
  const {bed=250,display=false,cols=1,rows=1}=options;
  if(!Number.isFinite(bed)||bed<bedRange[0]||bed>bedRange[1])throw new RangeError('invalid');
  if(display&&![cols,rows].every(v=>Number.isInteger(v)&&v>=countRange[0]&&v<=countRange[1]))
    throw new RangeError('invalid');
  const cell=framePlan(display?{...options,hanger:'none',backing:'open',mount:'glue'}:options,display);
  const [w,h,d]=cell.outer;
  const fits=Math.max(w,h)<=bed+1e-6;
  if(display&&!fits)throw new RangeError('moduleError');
  if(!display&&fits)return buildFrameBody(api,cell);
  if(cell.plate<4)throw new RangeError('plateError');
  const layout=display?trayLayout(cell,cols,rows):planFrameSplits(cell,bed);
  const body=buildFrameBody(api,cell,solid=>splitBody(api,solid,cell,layout,display));
  const plan={...cell,display,bed,outer:display?[w*cols,h*rows,d]:cell.outer,
    cols:display?cols:layout.xs.length-1,rows:display?rows:layout.ys.length-1};
  const kit={...body,plan,joins:layout.joins};
  kit.plates=packFramePlates(kit);
  return kit;
}
