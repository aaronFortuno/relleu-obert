import {solidPart} from './accessory-solids.js';

// All distances in mm. XY is the wall plane, Y points up and Z faces the room.
// The back is printed directly on the bed. The sample terrain is never a solid here.
export const frameRanges = {
  width:[50,1000], height:[50,1000], edge:[1,70], rim:[5,40], depth:[2,80],
  gap:[0.1,5], plate:[2,20],
};
export const frameDefaults = {
  width:200, height:200, edge:5, rim:12, depth:12, gap:0.4, plate:7,
  backing:'open', mount:'glue', hanger:'double',
};
export function framePlan(options = {},tray=false) {
  const p = {...frameDefaults,...options};
  for (const [k,[min,max]] of Object.entries(frameRanges)) {
    const lower=tray&&k==='rim'?3:min;
    if (!Number.isFinite(p[k]) || p[k]<lower || p[k]>max) throw new RangeError('invalid');
  }
  if (!['open','solid'].includes(p.backing) || !['glue','tabs'].includes(p.mount)
    || !['none','single','double'].includes(p.hanger)) throw new RangeError('invalid');
  if (p.hanger!=='none' && p.plate<7) throw new RangeError('thick');
  if (p.mount==='tabs' && p.depth<p.edge+5-1e-6) throw new RangeError('shallow');
  const inside = [p.width+2*p.gap,p.height+2*p.gap];
  const [w,h] = inside.map(n=>n+2*p.rim);
  const x = p.hanger==='double' ? [w/2-p.width/4,w/2+p.width/4] : p.hanger==='single' ? [w/2] : [];
  return {
    ...p, inside, outer:[w,h,p.plate+p.depth], ledge:10,
    hangers:x.map(cx=>[cx,h-11]), // centre of the neck in hanging position
    slots:p.mount==='tabs' ? [h/2-p.height/4,h/2+p.height/4] : [],
    slotZ:p.plate+p.edge+0.3,
  };
}

export function buildWallFrame(api, options) {
  return buildFrameBody(api,framePlan(options));
}

export function buildFrameBody(api, plan, divide) {
  const {Manifold:M}=api, owned=[];
  const keep=obj=>{owned.push(obj);return obj;};
  const move=(obj,x,y,z)=>keep(obj.translate([x,y,z]));
  const box=(x,y,z,a,b,c)=>move(keep(M.cube([a,b,c])),x,y,z);
  const part=(solid,id)=>solidPart(solid,id,id,'#365d45');
  try {
    const {outer:[w,h,d],rim,plate,inside,slots,hangers,ledge,slotZ,gap}=plan;
    const cutters=[box(rim,rim,plate,...inside,plan.depth+1)];
    if (plan.backing==='open') {
      // Retain a continuous seat and a local boss behind each screw, even on a narrow rim.
      const lip = rim+gap+ledge;
      let window=box(lip,lip,-1,w-2*lip,h-2*lip,plate+2);
      for (const [cx] of hangers) {
        window=keep(window.subtract(box(cx-10,h-30,-2,20,31,plate+4)));
      }
      cutters.push(window);
    }
    for (const [cx,cy] of hangers) {
      // The head enters at the bottom, slides UP inside the back when the frame
      // is lowered, and is retained by 2 mm of material beneath the hidden pocket.
      const disc=(y,z,r,len)=>move(keep(M.cylinder(len,r,r,48)),cx,y,z);
      const capsule=(z,r,len)=>keep(M.hull([disc(cy-10,z,r,len),disc(cy,z,r,len)]));
      cutters.push(disc(cy-10,-1,4.5,4),capsule(-1,2.25,4),capsule(2,4.5,3.5));
    }
    for (const y of slots) {
      cutters.push(box(-1,y-5,slotZ,rim+2,10,2.4),box(w-rim-1,y-5,slotZ,rim+2,10,2.4));
    }
    const cut=keep(M.union(cutters));
    const body=keep(box(0,0,0,w,h,d).subtract(cut));
    // Cut sockets before converting to the single-precision coordinates of STL.
    const result=divide?divide(body):{frame:part(body,'marc')};
    if (!slots.length) return {plan,...result};

    // Four independent flat keys. A gently tapered shoulder wedges into the
    // 10 mm slot. The wide outer grip stops the tab and lets it be pulled out.
    const tip=rim+2*gap+5;
    const outline=[[-4,-7],[0,-7],[0,-5.1],[4,-4.75],[tip-1,-4.75],[tip,-3.75],
      [tip,3.75],[tip-1,4.75],[4,4.75],[0,5.1],[0,7],[-4,7]];
    const key=keep(M.extrude([outline],2));
    const keys=keep(M.union([0,1,2,3].map(i=>move(key,4,7+17*i,0))));
    return {plan,...result,key:part(key,'pestanya'),keys:part(keys,'pestanyes')};
  } finally {
    for (const item of owned.reverse()) item.delete();
  }
}
