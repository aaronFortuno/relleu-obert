import test from 'node:test';
import assert from 'node:assert/strict';
import {fetchFrenchBuildings,frenchBuilding} from '../src/fr-buildings.js';
import {buildingSources,defaultBuildingSource} from '../src/building-coverage.js';
import {combineBuildings} from '../src/buildings.js';
import {loadBuildingLayer} from '../src/sources.js';
import {loadBuildingsRecoverably} from '../src/building-recovery.js';

const crop=(x,y,r=.002)=>[x-r,y-r,x+r,y+r];
test('la recomanació distingeix països, fonts locals i límits de superfície',()=>{
  for(const [x,y,source] of [[2.34,48.85,'ignfr'],[2.89,42.69,'ignfr'],[9.45,42.7,'ignfr'],
    [1.52,42.5065,'andorra'],[2.17,41.39,'icgc'],[3.209,41.918,'icgc'],[-9.1375,38.71,'lisboa'],
    [-8.613,41.146,'microsoft'],[-5.37,35.57,'microsoft'],[-3.703,40.415,'catastre'],
    [-1.64,42.82,'osm'],[-2.93,43.26,'osm'],[10,48,'osm'],[0,0,'osm']]){
    assert.equal(defaultBuildingSource(crop(x,y)),source,x+','+y);
  }
  assert(!buildingSources(crop(1.52,42.506)).includes('icgc'));
  assert(!buildingSources(crop(-3.703,40.415,.03)).includes('catastre'));
  assert(buildingSources(crop(-9.1375,38.71)).includes('microsoft'));
});
const bbox=crop(2.342,48.852);
const ring=[[2.341,48.851,124],[2.342,48.851,124],[2.342,48.852,124],[2.341,48.852,124],[2.341,48.851,124]];
const building=(cleabs,hauteur,nombre_d_etages)=>({properties:{cleabs,hauteur,nombre_d_etages},geometry:{type:'MultiPolygon',coordinates:[[ring]]}});
test('IGN pren l’altura relativa, mai la cota Z, i diferencia els pisos de les estimacions fixes',async()=>{
  const offsets=[];
  const data=await fetchFrenchBuildings(bbox,async url=>{
    const params=new URL(url).searchParams;
    assert.equal(params.get('BBOX'),bbox.join(',')+',EPSG:4326');
    assert.equal(params.get('SORTBY'),'cleabs');
    const start=Number(params.get('STARTINDEX'));offsets.push(start);
    return Response.json({numberMatched:5,features:start?[building(2,null,4),building(3,-1),null]:[building(1,18,4),building(1,18,4)]});
  });
  assert.deepEqual(offsets,[0,2]);
  assert.deepEqual(data.features.map(f=>[f.properties.render_height,f.properties.height_estimated]),[[18,false],[12,true],[6,true]]);
  assert.equal(data.features[0].geometry.coordinates[0][0][0].length,2);
  assert.equal(data.metadata.omitted,1);
  await assert.rejects(fetchFrenchBuildings(bbox,async()=>Response.json({numberMatched:4,features:[]})),/incompleta/);
  await assert.rejects(fetchFrenchBuildings(bbox,async()=>Response.json({numberMatched:11000,features:[]})),/10.000/);
});
test('les altures no salten entre edificis, no trepitgen les de la font i no modifiquen la memòria cau',()=>{
  const official=frenchBuilding(building(1));
  const osm=h=>({...official,properties:{sourceLayer:'building',render_height:h}});
  const options={transferHeights:true,detections:[{ring,box:bbox,height:14}]};
  const get=(features,building=official)=>combineBuildings(features,{features:[building]},options).features.at(-1).properties;
  assert.equal(get([osm(12)]).render_height,12);
  assert.equal(get([osm(5)]).render_height,14);
  assert.equal(get([osm(12)],frenchBuilding(building(3,19))).render_height,19);
  assert.equal(official.properties.render_height,6);
  const larger=osm(40);larger.geometry={type:'Polygon',coordinates:[ring.map(([x,y])=>[2.341+(x-2.341)*3,y])]};
  assert.equal(get([larger]).render_height,14);
});
test('la tria manual omet les consultes, la recomanada es reutilitza i la fallada conserva OSM',async()=>{
  const prior=globalThis.fetch;
  try{
    let calls=0;
    globalThis.fetch=async()=>{calls++;return Response.json({numberMatched:1,features:[building(1,13)]});};
    const region={meta:{bbox},features:[]};
    assert.equal((await loadBuildingLayer(region,{source:'osm'})).source,'osm');assert.equal(calls,0);
    const layer=await loadBuildingLayer(region,{source:'auto'});
    assert.equal(layer.source,'ignfr');
    assert.equal(await loadBuildingLayer(region,{source:'ignfr'}),layer);assert.equal(calls,1);
    globalThis.fetch=async()=>Response.json({numberMatched:0,features:[]});
    const result=await loadBuildingsRecoverably(source=>loadBuildingLayer({...region},{source}),'ignfr',['osm']);
    assert.equal(result.source,'osm');
    assert.equal(result.recovery.requested,'ignfr');
    await assert.rejects(loadBuildingLayer(region,{source:'andorra'}),/cobertura/);
  }finally{globalThis.fetch=prior;}
});
