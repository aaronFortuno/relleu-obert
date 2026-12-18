import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync,strFromU8} from 'fflate';
import {api,withSolid,intersects,solid} from './frame-stl.js';
import {buildFrameKit,butterflyKey,displayDefaults} from '../src/frame-kit.js';
import {binarySTL} from '../src/export.js';
import {frameArchive} from '../src/frame-plates.js';
import {frameText} from '../src/locales/frame.js';

const display={...displayDefaults,display:true};
test('butterfly clearance offsets every flank and end without changing existing sockets',()=>{
  const pair={...display,cols:2,rows:1};
  const standard=buildFrameKit(api,pair);
  assert.equal(standard.plan.keyGap,.1);
  const tray=binarySTL(standard.pieces[0].part);
  for(const keyGap of [0,.03,.05,.1,.15,.2,.3]){
    const kit=buildFrameKit(api,{...pair,keyGap});
    assert.ok(Buffer.from(binarySTL(kit.pieces[0].part)).equals(tray));
    const archive=unzipSync(frameArchive(kit,frameText.ca));
    assert.ok(strFromU8(archive['README.txt']).includes(frameText.ca.keyGap+' · '+keyGap+' mm'));
    assert.ok(Buffer.from(binarySTL(butterflyKey(api,keyGap))).equals(archive['extra/clau.stl']));
    const key=solid(archive['extra/clau.stl']);
    try{
      const {min,max}=key.boundingBox();
      assert.ok(Math.abs(min[0]+6-keyGap)<1e-5&&Math.abs(max[0]-6+keyGap)<1e-5);
      assert.ok(!min[2]&&Math.abs(max[2]-2.4)<1e-5);
      const v=kit.insert.vertices;
      for(let i=0;i<v.length;i+=3){
        const distance=(3.3+.45*Math.abs(v[i])-Math.abs(v[i+1]))/Math.hypot(1,.45);
        assert.ok(Math.abs(distance-keyGap)<1e-5);
      }
      // Socket locations on a legacy 97.8 mm tray. Check both orientations.
      withSolid(tray,body=>{
        for(const [x,y,angle] of [[0,24.45,0],[24.45,0,90],[97.8,73.35,0],[73.35,97.8,90]]){
          const rotated=key.rotate([0,0,angle]),placed=rotated.translate([x,y,.1]),overlap=body.intersect(placed);
          try{assert.ok(overlap.volume()<.001);}finally{overlap.delete();placed.delete();rotated.delete();}
        }
      });
    }finally{key.delete();}
  }
  for(const gap of [-.01,.31,NaN,Infinity,null])assert.throws(()=>butterflyKey(api,gap),/invalid/);
});

test('split frames use the selected butterfly clearance for all connections',()=>{
  const kit=buildFrameKit(api,{bed:200,keyGap:.05});
  assert.ok(Buffer.from(binarySTL(kit.insert)).equals(binarySTL(butterflyKey(api,.05))));
  checkSockets(kit);
});
function validateZip(kit){
  const files=unzipSync(frameArchive(kit,frameText.ca));
  assert.equal(Object.keys(files).length,kit.plates.length+(kit.plan.display?3:2));
  if(kit.plan.display)withSolid(files['extra/clau.stl'],key=>assert.ok(key.volume()>0));
  assert.match(strFromU8(files['README.txt']),/100 %/);
  assert.equal(strFromU8(files['muntatge.svg']).match(/<path /g)?.length??0,kit.joins.length);
  const guide=strFromU8(files['README.txt']);
  let keys=0,tabs=0;
  for(const plate of kit.plates){
    const n=plate.items.filter(i=>i.part===kit.insert).length;
    const sets=plate.items.filter(i=>i.part===kit.keys).length;
    keys+=n;tabs+=sets;
    const line=guide.split('\n').find(row=>row.startsWith(plate.name));
    assert.ok(line);
    if(n)assert.ok(line.includes(frameText.ca.joints+' × '+n));
    if(sets)assert.ok(line.includes(frameText.ca.tabsFile+' × 4'));
    withSolid(files[plate.name],m=>{
      const {min,max}=m.boundingBox();
      assert.ok(min.every(v=>Math.abs(v)<1e-4));
      assert.ok(Math.max(max[0],max[1])<=kit.plan.bed+.0001);
      const parts=m.decompose();
      try{
        // A panoramic frame tile may contain two disconnected rails.
        assert.ok(parts.length>=plate.items.length+3*sets);
        if(kit.plan.display)assert.equal(parts.length,plate.items.length);
        for(let i=0;i<parts.length;i++)for(const other of parts.slice(i+1)){
          const overlap=parts[i].intersect(other);
          try{assert.ok(overlap.isEmpty());}finally{overlap.delete();}
        }
      }finally{parts.forEach(p=>p.delete());}
    });
  }
  assert.equal(keys,kit.joins.length);
  assert.equal(tabs,kit.keys?1:0);
}

function checkSockets(kit){
  const key=solid(kit.insert),turned=key.rotate([0,0,90]);
  try{
    for(const {x,y,axis} of kit.joins){
      const neighbors=kit.pieces.filter(t=>x>=t.x-.001&&x<=t.x+t.width+.001&&y>=t.y-.001&&y<=t.y+t.height+.001);
      assert.equal(neighbors.length,2);
      for(const tile of neighbors)withSolid(tile.part,m=>{
        const a=x-tile.x,b=y-tile.y;
        const placed=(axis==='x'?key:turned).translate([a,b,.1]);
        const overlap=m.intersect(placed);
        try{
          assert.ok(overlap.isEmpty(),'insert fits from back');
          const dx=Math.sign(tile.width/2-a),dy=Math.sign(tile.height/2-b);
          assert.ok(intersects(m,a+dx,b+dy,2.7),'solid socket floor');
          assert.ok(!intersects(m,a+dx,b+dy,2.4));
        }finally{placed.delete();overlap.delete();}
      });
    }
  }finally{key.delete();turned.delete();}
}

test('20 interchangeable 90 mm trays and 62 keys on five 200 or 220 mm beds',()=>{
  for(const bed of [200,220]){
    const kit=buildFrameKit(api,{...display,bed});
    assert.deepEqual(kit.plan.outer,[391.2,489,9]);
    assert.equal(kit.plates.length,5);
    assert.equal(kit.joins.length,62);
    assert.equal(new Set(kit.pieces.map(p=>p.part)).size,1);
    for(const p of kit.plates){
      assert.ok(Math.abs(p.width-198.6)<.0001&&Math.abs(p.height-198.6)<.0001);
      assert.equal(p.items.filter(i=>i.part!==kit.insert).length,4);
    }
    validateZip(kit);
    if(bed===200)checkSockets(kit);
  }
});
test('a single tray can extend in all directions and accepts a loose model',()=>{
  const kit=buildFrameKit(api,{...display,rows:1,cols:1});
  assert.equal(kit.joins.length,0);
  withSolid(kit.pieces[0].part,m=>{
    assert.ok(!intersects(m,3.9,3.9,4.01,90,90,5));
    assert.ok(intersects(m,4,4,3.8));
    assert.ok(!intersects(m,14,14,0,69,69,4));
    for(const a of [1,96])for(const b of [24,73]){
      assert.ok(!intersects(m,a,b,1)&&!intersects(m,b,a,1));
      assert.ok(intersects(m,a,b,3)&&intersects(m,b,a,3));
    }
  });
  validateZip(kit);
});
test('small windows move spare keys to another plate, a smaller bed never shrinks the trays',()=>{
  const kit=buildFrameKit(api,{...display,width:50,height:50,cols:3,rows:3,bed:120});
  assert.equal(kit.plates.length,4);
  validateZip(kit);
  assert.equal(buildFrameKit(api,{...display,bed:198}).plates.length,20);
});
test('open frames use their windows without renumbering the walls or touching the screw bosses',()=>{
  for(const [width,height,bed,mount,count] of [
    [200,200,200,'glue',4],[200,200,200,'tabs',4],[400,450,200,'tabs',8],
    [220,50,120,'tabs',4], // not enough vertical space for the tab set
  ]){
    const kit=buildFrameKit(api,{width,height,bed,mount});
    assert.equal(kit.plates.length,count);
    kit.pieces.forEach(({part},i)=>assert.equal(kit.plates[i].items[0].part,part));
    validateZip(kit);
  }
});
test('solid frames keep the walls clear and group their hardware on a separate plate',()=>{
  for(const mount of ['glue','tabs']){
    const kit=buildFrameKit(api,{width:200,height:200,bed:200,backing:'solid',mount});
    assert.equal(kit.plates.length,5);
    assert.ok(kit.plates.slice(0,-1).every(p=>p.items.length===1));
    assert.equal(kit.plates.at(-1).items.length,kit.joins.length+(mount==='tabs'?1:0));
    validateZip(kit);
  }
});
test('split wall frames, solid backs, panoramic rails, screw holes and tabs',()=>{
  for(const options of [
    {width:400,height:450,bed:200},{width:800,height:140,bed:220,hanger:'single'},
    {width:320,height:320,bed:220,backing:'solid',mount:'tabs'},
    {width:290,height:410,bed:160,backing:'open',mount:'tabs',rim:6,gap:.3},
  ]){
    const kit=buildFrameKit(api,options);
    checkSockets(kit);
    validateZip(kit);
    for(const [x,y] of kit.plan.hangers){
      const tile=kit.pieces.find(t=>t.row===1&&t.x<=x&&t.x+t.width>=x);
      withSolid(tile.part,m=>{
        assert.ok(!intersects(m,x-tile.x-2,y-tile.y-10,0,4,.02,5.4));
        assert.ok(intersects(m,x-tile.x,y-tile.y,5.6));
      });
    }
    assert.equal(!!kit.keys,options.mount==='tabs');
  }
});
test('single frame is unchanged and incompatible settings fail explicitly',()=>{
  const kit=buildFrameKit(api,{bed:250,mount:'tabs'});
  assert.ok(kit.frame&&kit.keys&&!kit.plates);
  assert.throws(()=>buildFrameKit(api,{bed:200,plate:3,hanger:'none'}),/plateError/);
  assert.throws(()=>buildFrameKit(api,{...display,bed:200,width:200}),/moduleError/);
  for(const options of [{rows:2.5},{cols:11},{bed:60},{bed:NaN}])
    assert.throws(()=>buildFrameKit(api,{...display,...options}),/invalid/);
});
