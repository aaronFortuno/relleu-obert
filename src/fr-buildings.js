const endpoint='https://data.geopf.fr/wfs/ows';
const provider='IGN France · BD TOPO®';
const limit=10000,pageSize=1000;

function horizontalRing(ring){
  if(!Array.isArray(ring)||ring.length<4)throw Error();
  const points=ring.map(([x,y])=>{
    if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>180||Math.abs(y)>90)throw Error();
    return [x,y];
  });
  if(points[0][0]!==points.at(-1)[0]||points[0][1]!==points.at(-1)[1])throw Error();
  return points;
}

export function frenchBuilding({properties:p,geometry:g,id}){
  const key=p.cleabs||id;
  if(!key||!['Polygon','MultiPolygon'].includes(g.type))throw Error();
  const parts=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  if(!parts.length||parts.some(part=>!part.length))throw Error();
  const coordinates=parts.map(part=>part.map(horizontalRing));
  // The third coordinate is an absolute elevation. Only hauteur is relative.
  const h=Number(p.hauteur),levels=Number(p.nombre_d_etages);
  const known=h>0&&h<=1200,byFloors=Number.isInteger(levels)&&levels>0&&levels<=250;
  return {type:'Feature',id:'fr-'+key,geometry:{type:'MultiPolygon',coordinates},
    properties:{sourceLayer:'building',provider,official_id:key,render_height:known?h:byFloors?levels*3:6,
      height_estimated:!known,height_method:known?'IGN hauteur':byFloors?'IGN floors':'6 m fallback'}};
}

export async function fetchFrenchBuildings(bbox,fetcher=fetch){
  const query=new URLSearchParams({SERVICE:'WFS',VERSION:'2.0.0',REQUEST:'GetFeature',
    TYPENAMES:'BDTOPO_V3:batiment',OUTPUTFORMAT:'application/json',SRSNAME:'EPSG:4326',
    BBOX:bbox.join(',')+',EPSG:4326',COUNT:String(pageSize),SORTBY:'cleabs'});
  const ids=new Set(),features=[],signal=AbortSignal.timeout(45000);
  let offset=0,omitted=0,pages=0;
  for(;;){
    query.set('STARTINDEX',String(offset));
    const r=await fetcher(endpoint+'?'+query,{signal});
    if(!r.ok)throw Error('IGN France: HTTP '+r.status);
    const data=await r.json(),rows=data.features,total=Number(data.numberMatched??data.totalFeatures);
    if(!Array.isArray(rows)||!Number.isSafeInteger(total)||total<0||rows.length>pageSize)throw Error('IGN France: resposta invàlida.');
    if(total>limit||offset+rows.length>limit)throw Error('IGN France: més de 10.000 edificis. Apropa el mapa.');
    const before=ids.size,invalidBefore=omitted;
    for(const row of rows){
      try{
        const f=frenchBuilding(row);
        if(ids.has(f.id))continue;
        ids.add(f.id);
        if(row.properties.etat_de_l_objet&&row.properties.etat_de_l_objet!=='En service')continue;
        features.push(f);
      }catch{omitted++;}
    }
    pages++;
    offset+=rows.length;
    if(offset>total||(!rows.length&&offset<total)||(rows.length&&ids.size===before&&omitted===invalidBefore))
      throw Error('IGN France: consulta incompleta.');
    if(offset===total)break;
    if(pages>=20)throw Error('IGN France: consulta incompleta.');
  }
  return {features,metadata:{provider,url:endpoint,license:'Licence Ouverte 2.0',
    retrievedAt:new Date().toISOString(),pages,omitted,count:features.length,
    sourceHeights:features.filter(f=>!f.properties.height_estimated).length,
    floorHeights:features.filter(f=>f.properties.height_method==='IGN floors').length},
    warnings:omitted?['IGN France: '+omitted+' geometries invàlides omeses.']:[]};
}
