import {gunzipSync} from 'fflate';
import Pbf from 'pbf';
import {polygonOps} from './polygon-ops.js';
import {footprintBlocks,footprintDate,footprintDates} from './footprint-coverage.js';

const pc=polygonOps(1e-10);
const provider='Microsoft Global ML Building Footprints';
function bounds(ring){
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const [x,y] of ring){w=Math.min(w,x);e=Math.max(e,x);s=Math.min(s,y);n=Math.max(n,y);}
  return [w,s,e,n];
}
const overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const area=ring=>{
  let sum=0;
  const [x,y]=ring[0];
  for(let i=1;i<ring.length;i++)sum+=(ring[i-1][0]-x)*(ring[i][1]-y)-(ring[i][0]-x)*(ring[i-1][1]-y);
  return Math.abs(sum)/2;
};
export function decodeFootprints(bytes,[key,,,,,count],bbox){
  const p=new Pbf(gunzipSync(bytes)),items=[];
  if(p.readVarint()!==1||p.readVarint()!==count||count>16384)throw Error('Bloc incompatible.');
  let x=0,y=0;
  for(let i=0;i<count;i++){
    const length=p.readVarint(),height=p.readVarint()/10,ring=[];
    if(length<3||length>10000||height>1200)throw Error('Petjada invàlida.');
    for(let j=0;j<length;j++){
      x+=p.readSVarint();y+=p.readSVarint();
      ring.push([x/1e6,y/1e6]);
    }
    const box=bounds(ring);
    if(!overlaps(box,bbox))continue;
    ring.push(ring[0]);
    if(area(ring)>1e-12)items.push({id:key+i,ring,box,height});
  }
  if(p.pos!==p.length)throw Error('Bloc incomplet.');
  return items;
}

// Index individual outer rings, not the bounding box of an entire vector tile.
// A mapped courtyard must remain empty even when a detection spans the block.
function footprintGrid(bbox){
  const cells=new Map();
  function visit(box,fn){
    const x1=Math.floor(Math.max(box[0],bbox[0])*1000),x2=Math.floor(Math.min(box[2],bbox[2])*1000);
    const y1=Math.floor(Math.max(box[1],bbox[1])*1000),y2=Math.floor(Math.min(box[3],bbox[3])*1000);
    for(let x=x1;x<=x2;x++)for(let y=y1;y<=y2;y++)fn(x*200000+y);
  }
  return {
    add(ring){
      const item={ring,box:bounds(ring)};
      if(overlaps(item.box,bbox))visit(item.box,k=>{
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(item);
      });
    },
    conflicts(box){
      const hits=new Set();
      visit(box,k=>{for(const other of cells.get(k)||[])if(overlaps(box,other.box))hits.add(other);});
      return [...hits].map(hit=>[[hit.ring]]);
    }
  };
}

export function supplementBuildings(osm,items,bbox){
  const grid=footprintGrid(bbox),features=[...osm];
  let omitted=0,matched=0,added=0,heightCount=0;
  for(const {geometry:g,properties} of osm){
    if(properties.hide_3d)continue;
    const polygons=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
    for(const [ring] of polygons)if(ring?.length>=4)grid.add(ring);
  }
  for(const {id,ring,height} of items){
    try{
      const hits=grid.conflicts(bounds(ring)),original=area(ring);
      // Reject duplicate detections and residual strips around better OSM outlines.
      const parts=hits.length?pc.difference([[ring]],...hits):[[ring]];
      const usable=parts.filter(([outer,...holes])=>area(outer)-holes.reduce((sum,h)=>sum+area(h),0)>=Math.max(4e-10,original*.5));
      if(!usable.length){matched++;continue;}
      for(const [outer] of usable)grid.add(outer);
      features.push({type:'Feature',id:'ms-'+id,geometry:{type:'MultiPolygon',coordinates:usable},
        properties:{sourceLayer:'building',provider,render_height:height||6,height_estimated:true,
          height_method:height?'Microsoft ML':'6 m fallback'}});
      added++;if(height)heightCount++;
    }catch{omitted++;}
  }
  return {features,metadata:{provider:'OpenStreetMap + '+provider,license:'ODbL 1.0 (OSM) + CDLA Permissive 2.0 (Microsoft)',
    url:'https://github.com/microsoft/GlobalMLBuildingFootprints',sourceDate:footprintDate,
    count:features.length,microsoftAdded:added,microsoftHeights:heightCount,microsoftFallback:added-heightCount,
    detections:items.length,filtered:matched,omitted},warnings:omitted?['Microsoft: '+omitted+' deteccions amb geometria conflictiva omeses.']:[]};
}

export async function fetchDetections(bbox,fetcher=fetch){
  const blocks=footprintBlocks(bbox);
  if(!blocks.length)throw Error('Microsoft: fora de cobertura. Tria OpenStreetMap.');
  const items=[];
  for(const block of blocks){
    const url=(import.meta.env?.BASE_URL||'./')+'data/footprints/'+block[0]+'.bin';
    const response=await fetcher(url,{signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error('Microsoft: no s’ha pogut carregar un bloc d’edificis.');
    const candidates=decodeFootprints(new Uint8Array(await response.arrayBuffer()),block,bbox);
    if(items.length+candidates.length>20000)throw Error('Microsoft: més de 20.000 deteccions. Apropa el mapa o tria OpenStreetMap.');
    items.push(...candidates);
  }
  return {blocks,items,sourceDate:footprintDates[blocks[0][0].slice(0,2)]};
}

export async function fetchMicrosoftBuildings(bbox,osm,fetcher=fetch){
  const {blocks,items,sourceDate}=await fetchDetections(bbox,fetcher);
  const layer=supplementBuildings(osm,items,bbox);
  layer.metadata.sourceDate=sourceDate;
  layer.metadata.blocks=blocks.map(b=>b[0]);
  return layer;
}
