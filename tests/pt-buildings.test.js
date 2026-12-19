import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchPortugueseBuildings} from '../src/pt-buildings.js';

const bbox=[-9.139,38.709,-9.136,38.712];
const ring=[[-9.138,38.71],[-9.137,38.71],[-9.137,38.711],[-9.138,38.71]];
function footprint(id){
  return {type:'Feature',properties:{OBJECTID:id,GlobalID:'global-'+id},
    geometry:{type:'Polygon',coordinates:[ring]}};
}
const selection=objectIds=>Response.json({objectIdFieldName:'OBJECTID',objectIds});
const page=features=>Response.json({type:'FeatureCollection',features});

test('Lisboa consulta només el retall, pagina per ID i marca les altures estimades',async()=>{
  const requests=[];
  const result=await fetchPortugueseBuildings(bbox,async (url,{method,body})=>{
    const request=new URL(url);
    if(!body){
      assert.equal(request.searchParams.get('geometry'),bbox.join(','));
      assert.equal(request.searchParams.get('returnIdsOnly'),'true');
      assert.equal(request.searchParams.get('inSR'),'4326');
      return selection(Array.from({length:264},(_,i)=>264-i));
    }
    assert.equal(method,'POST');
    assert.equal(body.get('outSR'),'4326');
    assert.equal(body.get('outFields'),'OBJECTID,GlobalID');
    const ids=body.get('objectIds').split(',').map(Number);
    requests.push(ids.length);
    return page(ids.map(footprint));
  });
  assert.deepEqual(requests,[250,14]);
  assert.equal(result.metadata.pages,2);
  assert.equal(result.metadata.license,'CC BY');
  assert.equal(result.metadata.count,264);
  assert.equal(result.metadata.estimatedHeights,264);
  assert.deepEqual(result.warnings,[]);
  assert.equal(result.features[0].id,'pt-lisboa-global-1');
  assert(result.features.every(({properties:p})=>p.sourceLayer==='building'&&
    p.provider===result.metadata.provider&&p.height_estimated&&p.render_height===6));
});

test('conserva els multipolígons i avisa de geometries invàlides o repetides',async()=>{
  const first=footprint(1),duplicate=footprint(2),invalid=footprint(3);
  first.geometry={type:'MultiPolygon',coordinates:[[ring]]};
  duplicate.properties.GlobalID=first.properties.GlobalID;
  invalid.geometry={type:'Polygon',coordinates:[ring.slice(1)]};
  const result=await fetchPortugueseBuildings(bbox,async (_,opts)=>
    opts.body?page([first,duplicate,invalid]):selection([1,2,3]));
  assert.deepEqual(result.features.map(f=>f.geometry),[first.geometry]);
  assert.equal(result.metadata.omitted,2);
  assert.equal(result.warnings.length,1);
});

test('no retorna una col·lecció parcial ni descarrega més de 6.000 edificis',async()=>{
  await assert.rejects(fetchPortugueseBuildings(bbox,async (_,opts)=>
    opts.body?page([footprint(1)]):selection([1,2])),/Incomplete ArcGIS geometry page/);
  await assert.rejects(fetchPortugueseBuildings(bbox,async (_,opts)=>{
    assert(!opts.body);
    return selection(Array.from({length:6001},(_,i)=>i));
  }),/Incomplete ArcGIS object list/);
  await assert.rejects(fetchPortugueseBuildings([0,0,0,1],()=>assert.fail()),/límits/);
  const empty=await fetchPortugueseBuildings(bbox,async ()=>selection(null));
  assert.equal(empty.metadata.pages,0);
  assert.deepEqual(empty.features,[]);
});
