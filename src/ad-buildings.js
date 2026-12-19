const url='https://sig.govern.ad/server/rest/services/IDE/bta5c1m2019/MapServer/4';
const provider='Govern d’Andorra · BTA 2019';
const license="Base topogràfica cedida pel Govern d'Andorra";
const licenseUrl='https://sig.govern.ad/portal/home/item.html?id=0a61716573754a00ae1d742da8bd9a6b';
const pageSize=1000,limit=10000;

function validRing(ring){
  return Array.isArray(ring)&&ring.length>=4&&ring.every(p=>Array.isArray(p)&&
    Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90)&&
    ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1];
}
const validPolygon=p=>Array.isArray(p)&&p.length>0&&p.every(validRing);
function validGeometry(g){
  if(g?.type==='Polygon')return validPolygon(g.coordinates);
  return g?.type==='MultiPolygon'&&Array.isArray(g.coordinates)&&g.coordinates.length>0&&g.coordinates.every(validPolygon);
}

export async function fetchAndorranBuildings(bbox,fetcher=fetch){
  const [west,south,east,north]=bbox;
  if(bbox.length!==4||!bbox.every(Number.isFinite)||west>=east||south>=north||
    west>=1.738||east<=1.437||south>=42.636||north<=42.429)throw Error('BTA Andorra: fora de cobertura.');
  const features=[],ids=new Set();
  let omitted=0;
  // The 3D base stores elevation, not building height above ground.
  const params=new URLSearchParams({f:'geojson',where:"fea_name='Pol. d''edifici'",
    geometry:bbox.join(','),geometryType:'esriGeometryEnvelope',spatialRel:'esriSpatialRelIntersects',
    inSR:'4326',outSR:'4326',returnGeometry:'true',returnZ:'false',outFields:'OBJECTID',
    orderByFields:'OBJECTID',resultRecordCount:String(pageSize)});
  for(let offset=0;offset<limit;offset+=pageSize){
    params.set('resultOffset',String(offset));
    const response=await fetcher(url+'/query?'+params,{signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error(`BTA Andorra: error ${response.status} en carregar edificis.`);
    const data=await response.json();
    if(data?.error||!Array.isArray(data?.features)||data.features.length>pageSize)
      throw Error('BTA Andorra: resposta invàlida.');
    for(const f of data.features){
      const id=f?.properties?.OBJECTID??f?.id;
      if(ids.has(id))continue;
      if(!Number.isSafeInteger(id)||!validGeometry(f.geometry)){omitted++;continue;}
      ids.add(id);
      features.push({type:'Feature',id:'ad-bta2019-'+id,geometry:f.geometry,
        properties:{sourceLayer:'building',provider,official_id:id,render_height:6,height_estimated:true,height_method:'6 m fallback'}});
    }
    // ArcGIS can return a short or empty page after spatial filtering.
    if(data.exceededTransferLimit||data.properties?.exceededTransferLimit)continue;
    return {features,metadata:{provider,url,license,licenseUrl,sourceDate:'2019',count:features.length,
      retrievedAt:new Date().toISOString(),omitted},
      warnings:omitted?[`BTA Andorra: ${omitted} edificis amb dades invàlides omesos.`]:[]};
  }
  throw Error('BTA Andorra: la consulta supera 10.000 elements. Apropa el mapa.');
}
