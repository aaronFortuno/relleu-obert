import test from 'node:test';
import assert from 'node:assert/strict';
import {strToU8,zipSync} from 'fflate';
import {readLayers,layerHeight,matchesPlateHeight} from '../src/recovery-layers.js';

const file=(data,name='job.gcode')=>new File([data],name);
const archive=files=>file(zipSync(files),'job.gcode.3mf');
const bambu=heights=>'; total layer number: '+heights.length+'\r\n'+heights.map((z,i)=>[
  '; CHANGE_LAYER','; Z_HEIGHT: '+z,'; LAYER_HEIGHT: 0.16',
  '; layer num/total_layer_count: '+(i+1)+'/'+heights.length,
  'M991 S0 P'+i,'G1 Z32','; LAYER_HEIGHT: 0.4','; Z_HEIGHT: 49'
].join('\r\n')).join('\r\n');
const variable=';LAYER_CHANGE\n;Z:0.22\n;LAYER_CHANGE\n;Z:0.3125\n;LAYER_CHANGE\n;Z:0.55';

test('Read the last complete layer from Bambu markers, ignoring hops and purge settings',async()=>{
  const text=bambu(Array.from({length:186},(_,i)=>(.2+i*.16).toFixed(2)));
  const [plate]=await readLayers(file(text));
  assert.equal(layerHeight(plate,1),.2);
  assert.equal(layerHeight(plate,110),17.64);
  assert.equal(layerHeight(plate,111),17.8);
  assert.equal(plate.heights.at(-1),29.8);
  assert.ok(matchesPlateHeight(plate,29.7815));
  assert.ok(!matchesPlateHeight(plate,29.2));
  for(const n of [0,1.1,NaN,186,187])assert.equal(layerHeight(plate,n),null);
  const wrapped=archive({'Metadata/plate_3.gcode':strToU8(text),'Metadata/plate_1.png':new Uint8Array(1024)});
  const [packed]=await readLayers(wrapped);
  assert.deepEqual(packed.heights,plate.heights);
  assert.equal(packed.name,'plate_3.gcode');
});

test('Varying heights survive arbitrary stream splits and multi-plate archives',async()=>{
  const split=new ReadableStream({start(c){for(const b of strToU8(variable))c.enqueue(Uint8Array.of(b));c.close();}});
  const [plate]=await readLayers({name:'demo.GCODE',size:variable.length,stream:()=>split});
  assert.equal(layerHeight(plate,2),.3125);
  const plates=await readLayers(archive({'a.GCODE':strToU8(variable),'b.gcode':strToU8(bambu([.2,.36,.52]))}));
  assert.deepEqual(plates.map(p=>[p.name,layerHeight(p,2)]),[['a.GCODE',.3125],['b.gcode',.36]]);
});

test('Refuse missing and inconsistent layers, unsupported offsets and unsliced 3MF',async()=>{
  const job=bambu([.2,.36,.52]);
  for(const data of ['G1 Z1\nG1 Z2',job.replace('2/3','3/3'),job.replace('0.36','0.2'),
    job.slice(0,job.lastIndexOf('; CHANGE_LAYER')),variable+'\n;LAYER_CHANGE']){
    await assert.rejects(readLayers(file(data)),/invalidLayers/);
  }
  for(const line of ['raft_layers = 2','z_offset = -0.02','print_sequence = by object','complete_objects = 1']){
    await assert.rejects(readLayers(file('; '+line+'\n'+job)),/unsupportedLayers/);
  }
  await assert.rejects(readLayers(archive({'3D/3dmodel.model':strToU8('model')})),/invalidLayers/);
});
