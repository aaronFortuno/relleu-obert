import {polygonOps} from './polygon-ops.js';
import {buildingSources} from './building-coverage.js';
const pc=polygonOps(1e-10);
export const ICGC_BUILDINGS='https://geoserveis.icgc.cat/vector01/rest/services/topografia_territorial/MapServer/10';
export const inCatalonia=b=>buildingSources(b).includes('icgc');
const polys=f=>f.geometry?.type==='Polygon'?[f.geometry.coordinates]:f.geometry?.type==='MultiPolygon'?f.geometry.coordinates:[];
const ringArea=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1];},0)/2);
const area=m=>m.reduce((s,p)=>s+ringArea(p[0])-p.slice(1).reduce((s,r)=>s+ringArea(r),0),0);
function bounds(m){
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const polygon of m)for(const ring of polygon)for(const [x,y] of ring){
    w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y);
  }
  return [w,s,e,n];
}
// Index the official outlines once. The background vector tiles generally
// contain many more buildings than the requested crop, grouped by height.
function referenceGrid(entries){
  const cells=new Map(),large=[];
  function visit([w,s,e,n],fn){
    const x0=Math.floor(w*1000),y0=Math.floor(s*1000),x1=Math.floor(e*1000),y1=Math.floor(n*1000);
    if((x1-x0+1)*(y1-y0+1)>256)return false;
    for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)fn(i*200001+j);
    return true;
  }
  for(const row of entries)if(!visit(row.bbox,key=>{
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(row);
  }))large.push(row);
  return box=>{
    const hits=new Set(large);
    if(!visit(box,key=>{for(const r of cells.get(key)||[])hits.add(r);}))return entries;
    return hits;
  };
}
export function officialBuilding(f){
  const h=Number(f.properties.altura),valid=Number.isFinite(h)&&h>0&&h<=1200;
  return {...f,id:`icgc-${f.properties.OBJECTID}`,properties:{sourceLayer:'building',render_height:valid?h:6,height_estimated:!valid,provider:'ICGC RTT',official_id:f.properties.OBJECTID}};
}
export async function fetchOfficialBuildings(bbox,fetcher=fetch){
  const features=[],ids=new Set(),pageSize=1000;
  for(let offset=0;offset<10000;offset+=pageSize){
    const params=new URLSearchParams({f:'geojson',where:"tipus = 'edi' AND (estat IS NULL OR estat NOT IN ('prj', 'cns', 'rui'))",geometry:bbox.join(','),geometryType:'esriGeometryEnvelope',inSR:'4326',outSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'OBJECTID,tipus,estat,altura',returnGeometry:'true',returnZ:'false',orderByFields:'OBJECTID',resultRecordCount:String(pageSize),resultOffset:String(offset)});
    const response=await fetcher(ICGC_BUILDINGS+'/query?'+params,{signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error(`ICGC: error ${response.status} en carregar edificacions.`);
    const data=await response.json();if(data.error||!Array.isArray(data.features))throw Error('ICGC: la resposta no conté geometries vàlides.');
    for(const f of data.features)if(polys(f).length&&!ids.has(f.properties.OBJECTID)){features.push(officialBuilding(f));ids.add(f.properties.OBJECTID);}
    if(data.features.length<pageSize)return {type:'FeatureCollection',features,metadata:{provider:'ICGC · Referencial Topogràfic Territorial',url:ICGC_BUILDINGS,license:'CC BY 4.0',retrievedAt:new Date().toISOString()}};
  }
  throw Error('La consulta ICGC supera 10.000 elements. Selecciona una regió més petita.');
}
export function combineBuildings(features,official,{transferHeights=false,detections=[]}={}){
  const reference=official.features.map(f=>{
    const poly=polys(f);
    return {f,bbox:bounds(poly),poly,area:area(poly)};
  });
  const candidates=referenceGrid(reference);
  let replaced=0,retained=0,osmHeights=0,mlHeights=0,conflicts=0;
  function match(p,b,h,method){
    const a=area(p);
    let replaced=false;
    for(const r of candidates(b)){
      const [w,s,e,n]=r.bbox;
      if(w>=b[2]||e<=b[0]||s>=b[3]||n<=b[1])continue;
      let overlap;
      try{overlap=area(pc.intersection(p,r.poly));}catch{conflicts++;continue;}
      if(overlap>a*.05)replaced=true;
      // Require a majority in BOTH directions, so a grouped block or a
      // small outbuilding cannot lend its height to several different homes.
      if(!transferHeights||!h||r.f.properties.height_method!=='6 m fallback'||
        overlap<=Math.max(a,r.area)*.6)continue;
      const score=overlap/(a+r.area);
      if(r.best&&(r.best.method!==method||r.best.score>=score))continue;
      r.best={h,method,score};
    }
    return replaced;
  }
  const result=[];
  for(const f of features){
    if(f.properties.sourceLayer!=='building'){result.push(f);continue;}
    const keep=[];
    // Vector tiles can group hundreds of independent buildings in a MultiPolygon.
    // Replace matching footprints individually, never the entire grouped feature.
    for(const poly of polys(f)){
      const p=[poly],h=Number(f.properties.render_height);
      // OpenFreeMap also emits 5 m for untagged footprints.
      const usable=h>0&&h<=1200&&h!==5&&!f.properties.hide_3d&&!f.properties.render_min_height;
      if(match(p,bounds(p),usable?h:0,'OpenFreeMap'))replaced++;
      else{keep.push(poly);retained++;}
    }
    if(keep.length)result.push({...f,geometry:{type:'MultiPolygon',coordinates:keep}});
  }
  for(const {height,box,ring} of detections)if(height>=2.5)match([[ring]],box,height,'Microsoft ML');
  let fallback=0;
  for(const {f,best} of reference){
    if(!best){
      result.push(f);
      if(f.properties?.height_method==='6 m fallback')fallback++;
      continue;
    }
    if(best.method==='OpenFreeMap')osmHeights++;else mlHeights++;
    result.push({...f,properties:{...f.properties,render_height:best.h,height_method:best.method,height_estimated:true}});
  }
  return {features:result,metadata:{...official.metadata,officialCount:reference.length,osmRetained:retained,osmReplaced:replaced,
    ...(transferHeights?{osmHeights,mlHeights,fallback,conflicts}:{})}};
}
