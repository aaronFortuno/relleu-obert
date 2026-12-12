import test from 'node:test';
import assert from 'node:assert/strict';
import {WATERWAY_DETAILS,validWaterwayDetail,filterWaterwayLines,filterWaterwayAreas} from '../src/relief-waterway-options.js';

const feature=(id,properties={})=>({id,properties});

test('all mapped water courses remain selected by default, without changing their tags',()=>{
  const features=[feature('river',{class:'river'}),feature('small',{class:'stream',intermittent:1}),
    feature('unknown',{class:'unrecognised'}),{id:'without-tags'}];
  const before=JSON.stringify(features);
  for(const filter of [filterWaterwayLines,filterWaterwayAreas]){
    const result=filter(features);assert.deepEqual(result,features);assert.notStrictEqual(result,features);
    result.forEach((value,i)=>assert.strictEqual(value,features[i]));
  }
  assert.equal(JSON.stringify(features),before);
});

test('permanent selection excludes only explicit intermittent values and retains unknown information',()=>{
  const yes=[true,1,'yes','true','1',' YES '],no=[false,0,'no','0','false',undefined,null,'seasonal'];
  const features=[...yes.map((intermittent,id)=>feature(`yes-${id}`,{intermittent})),
    ...no.map((intermittent,id)=>feature(`keep-${id}`,{intermittent}))];
  for(const filter of [filterWaterwayLines,filterWaterwayAreas])
    assert.deepEqual(filter(features,'permanent').map(f=>f.id),no.map((_,id)=>`keep-${id}`));
});

test('river selection uses common source tags and preserves unclassified mapped water areas',()=>{
  const features=[feature('river',{class:'river'}),feature('canal',{waterway:'canal'}),
    feature('subclass',{class:'water',subclass:'river'}),feature('water',{water:'river'}),
    feature('fallback',{waterway:'unknown',class:'river'}),feature('named-stream',{class:'stream',name:'Great River'}),
    feature('ditch',{class:'ditch'}),feature('unknown',{class:'unknown'}),{id:'without-tags'}];
  assert.deepEqual(filterWaterwayLines(features,'rivers').map(f=>f.id),['river','canal','subclass','water','fallback']);
  assert.deepEqual(filterWaterwayAreas(features,'rivers').map(f=>f.id),
    ['river','canal','subclass','water','fallback','unknown','without-tags']);
});

test('the Rajadell stream stays in the all and permanent selections, with no inference from its name',()=>{
  const riera=feature('rajadell',{class:'stream',name:'Riera de Rajadell',intermittent:0});
  assert.deepEqual(filterWaterwayLines([riera]),[riera]);
  assert.deepEqual(filterWaterwayLines([riera],'permanent'),[riera]);
  assert.deepEqual(filterWaterwayLines([riera],'rivers'),[]);
});

test('unsupported detail modes fail rather than silently selecting a different network',()=>{
  assert.deepEqual(WATERWAY_DETAILS,['all','permanent','rivers']);
  for(const value of ['all','permanent','rivers'])assert(validWaterwayDetail(value));
  for(const value of [null,false,1,'main','ALL',{}]){
    assert.equal(validWaterwayDetail(value),false);
    assert.throws(()=>filterWaterwayLines([],value),/no és vàlida/);
    assert.throws(()=>filterWaterwayAreas([],value),/no és vàlida/);
  }
});
