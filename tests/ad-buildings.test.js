import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchAndorranBuildings} from '../src/ad-buildings.js';

const bbox=[1.51,42.5,1.53,42.51];
const ring=[[1.512,42.501],[1.513,42.501],[1.512,42.502],[1.512,42.501]];
const feature=(id,geometry={type:'Polygon',coordinates:[ring]})=>({type:'Feature',properties:{OBJECTID:id},geometry});
const page=(features,extra={})=>Response.json({type:'FeatureCollection',features,...extra});

test('BTA 2019 conserva polígons, patis i identificadors sense convertir les cotes en alçades',async()=>{
  const hole=[[1.5121,42.5011],[1.5121,42.5012],[1.5122,42.5011],[1.5121,42.5011]];
  const multi=feature(2,{type:'MultiPolygon',coordinates:[[ring,hole]]});
  const offsets=[];
  const result=await fetchAndorranBuildings(bbox,async url=>{
    const {pathname,searchParams:p}=new URL(url);
    assert.match(pathname,/bta5c1m2019\/MapServer\/4\/query$/);
    assert.equal(p.get('where'),"fea_name='Pol. d''edifici'");
    assert.equal(p.get('geometry'),bbox.join(','));
    assert.equal(p.get('outSR'),'4326');
    assert.equal(p.get('returnZ'),'false');
    assert.equal(p.get('orderByFields'),'OBJECTID');
    offsets.push(Number(p.get('resultOffset')));
    if(offsets.length===1)return page([feature(1)],{properties:{exceededTransferLimit:true}});
    if(offsets.length===2)return page([],{exceededTransferLimit:true});
    return page([feature(1),multi]);
  });
  assert.deepEqual(offsets,[0,1000,2000]);
  assert.deepEqual(result.features.map(f=>f.id),['ad-bta2019-1','ad-bta2019-2']);
  assert.deepEqual(result.features[1].geometry,multi.geometry);
  assert.equal(result.metadata.license,"Base topogràfica cedida pel Govern d'Andorra");
  assert.equal(result.metadata.count,2);
  assert.deepEqual(result.warnings,[]);
  for(const {properties:p} of result.features){
    assert.equal(p.sourceLayer,'building');
    assert.equal(p.provider,result.metadata.provider);
    assert.equal(p.render_height,6);
    assert.equal(p.height_estimated,true);
    assert.equal(p.height_method,'6 m fallback');
  }
});

test('BTA avisa de geometries o identificadors invàlids i evita repetir edificis',async()=>{
  const {features,warnings,metadata}=await fetchAndorranBuildings(bbox,async()=>page([
    feature(1,null),feature(1),feature(1),feature(undefined),feature(2,{type:'Polygon',coordinates:[ring.slice(1)]})
  ]));
  assert.equal(features.length,1);
  assert.equal(metadata.omitted,3);
  assert.equal(warnings.length,1);
});

test('BTA limita les peticions i evita retornar resultats parcials si el servei falla',async()=>{
  let requests=0;
  const endless=async()=>{requests++;return page([],{exceededTransferLimit:true});};
  await assert.rejects(fetchAndorranBuildings([2,41,3,42],endless),/cobertura/);
  assert.equal(requests,0);
  await assert.rejects(fetchAndorranBuildings(bbox,endless),/10.000/);
  assert.equal(requests,10);
  await assert.rejects(fetchAndorranBuildings(bbox,async()=>new Response(null,{status:503})),/503/);
  await assert.rejects(fetchAndorranBuildings(bbox,async()=>Response.json({error:{code:400}})),/invàlida/);
});
