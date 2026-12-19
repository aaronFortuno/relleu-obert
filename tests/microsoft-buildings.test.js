import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {footprintBlocks} from '../src/footprint-coverage.js';
import {decodeFootprints,fetchMicrosoftBuildings,supplementBuildings} from '../src/microsoft-buildings.js';
import {defaultBuildingSource,loadBuildingLayer,applyBuildingLayer} from '../src/sources.js';
import {buildingProviderLabel} from '../src/source-options.js';

const bbox=[0,0,.01,.01];
function square(a,b,c,d){return [[a,b],[c,b],[c,d],[a,d],[a,b]];}
const outer=square(.001,.001,.005,.005),patio=square(.002,.002,.003,.003);
const known={type:'Feature',properties:{sourceLayer:'building',render_height:13},geometry:{type:'MultiPolygon',coordinates:[[outer,patio],[square(.006,.006,.007,.007)]]}};
test('preserva OSM, els patis i les parts i no superposa deteccions repetides',()=>{
  const free=square(.008,.003,.009,.004);
  const items=[outer,patio,known.geometry.coordinates[1][0],free,free].map((ring,id)=>({ring,id,height:0}));
  const {features,metadata}=supplementBuildings([known],items,bbox);
  assert.equal(features.length,2);
  assert.equal(features[0],known);
  assert.equal(metadata.microsoftAdded,1);assert.equal(metadata.microsoftFallback,1);
  assert.equal(features[1].properties.render_height,6);
  assert(features[1].properties.height_estimated);
});
test('retalla la part solapada, descarta tires i distingeix alçades inferides',()=>{
  const {features,metadata}=supplementBuildings([known],[
    {id:1,height:9,ring:square(.004,.001,.007,.003)},
    {id:2,height:0,ring:square(.001,.001,.0051,.005)}
  ],bbox);
  assert.equal(metadata.microsoftAdded,1);
  assert.equal(metadata.microsoftHeights,1);
  assert.equal(features[1].properties.render_height,9);
  assert(features[1].geometry.coordinates[0][0].every(([x])=>x>=.005));
});
const medina=[-5.365,35.570,-5.36,35.575];
test('el retall de Tetuan carrega només els blocs locals, conserva el terreny i reutilitza la capa',async()=>{
  const previous=globalThis.fetch,requests=[];
  const region={meta:{bbox:medina},vectorFeatures:[],dem:[{}]},dem=region.dem;
  globalThis.fetch=async url=>{
    requests.push(url);
    return new Response(await readFile(new URL('../public/'+url,import.meta.url)));
  };
  try{
    assert.equal(defaultBuildingSource(medina),'microsoft');
    assert.equal(buildingProviderLabel('microsoft'),'OpenStreetMap + Microsoft');
    const layer=await loadBuildingLayer(region,{source:'microsoft'});
    assert(layer.metadata.microsoftAdded>10);
    assert(layer.features.every(f=>f.properties.sourceLayer==='building'&&f.properties.height_estimated));
    applyBuildingLayer(region,layer);
    assert.strictEqual(region.dem,dem);
    assert.equal(region.meta.buildingSource,'microsoft');
    assert.equal((await loadBuildingLayer(region,{source:'osm'})).features.length,0);
    assert.equal(await loadBuildingLayer(region,{source:'microsoft'}),layer);
    assert.equal(requests.length,footprintBlocks(medina).length);
    assert(requests.length<5);
  }finally{globalThis.fetch=previous;}
});
test('no consulta fora de cobertura ni accepta blocs incomplets',async()=>{
  let called=false;
  await assert.rejects(fetchMicrosoftBuildings([2,41,2.1,41.1],[],()=>{called=true;}),/cobertura/);
  assert(!called);
  await assert.rejects(fetchMicrosoftBuildings(medina,[],async()=>new Response(null,{status:404})),/bloc/);
  assert.throws(()=>decodeFootprints(new Uint8Array(0),footprintBlocks(medina)[0],medina));
});
