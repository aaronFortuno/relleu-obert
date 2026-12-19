import {fetchArcgisPolygons} from './historical-arcgis.js';

const endpoint='https://services.arcgis.com/1dSrzEWVQn5kHHyK/arcgis/rest/services/Edificado_e_Vias/FeatureServer/0/query';
const provider='Município de Lisboa · Edificado';
const url='https://dados.cm-lisboa.pt/pt_PT/dataset/edificado-e-vias';

function validGeometry(geometry){
  const polygons=geometry?.type==='Polygon'?[geometry.coordinates]:
    geometry?.type==='MultiPolygon'?geometry.coordinates:null;
  return Array.isArray(polygons)&&polygons.length>0&&polygons.every(polygon=>
    Array.isArray(polygon)&&polygon.length>0&&polygon.every(ring=>
      Array.isArray(ring)&&ring.length>=4&&ring.every(point=>Array.isArray(point)&&
        Number.isFinite(point[0])&&Math.abs(point[0])<=180&&Number.isFinite(point[1])&&Math.abs(point[1])<=90)&&
      ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]));
}

export async function fetchPortugueseBuildings(bbox,fetcher=fetch){
  if(!Array.isArray(bbox)||bbox.length!==4||!bbox.every(Number.isFinite)||bbox[0]>=bbox[2]||bbox[1]>=bbox[3]){
    throw Error('Lisboa: límits de consulta invàlids.');
  }
  // Select IDs once, then verify every group of 250. The shared reader caps the selection at 6,000.
  let pages=0;
  const layer=await fetchArcgisPolygons(endpoint,{
    bbox,where:'1=1',idField:'OBJECTID',fields:['GlobalID'],
    fetcher:(request,options)=>{
      if(!request.searchParams.has('objectIds'))return fetcher(request.href,options);
      // Long lists of encoded IDs can exceed the server's query-string limit.
      pages++;
      return fetcher(endpoint,{...options,method:'POST',body:request.searchParams});
    }
  });
  const features=[],ids=new Set();
  for(const {properties,geometry} of layer.features){
    const id='pt-lisboa-'+(properties.GlobalID||properties.OBJECTID);
    if(ids.has(id)||!validGeometry(geometry))continue;
    ids.add(id);
    // The address register records neither storeys nor relative heights.
    features.push({type:'Feature',id,geometry,properties:{sourceLayer:'building',provider,
      render_height:6,height_estimated:true,height_method:'6 m fallback'}});
  }
  const omitted=layer.features.length-features.length;
  return {features,metadata:{provider,url,license:'CC BY',count:features.length,
    estimatedHeights:features.length,omitted,pages},warnings:omitted?
    [`Lisboa: ${omitted} petjades repetides o amb geometria invàlida omeses.`]:[]};
}
