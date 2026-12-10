import test from 'node:test';
import assert from 'node:assert/strict';
import {cadastreQuery,fetchCadastralBuildings} from '../src/cadastre.js';

const pinedes=[1.6128311601836005,41.503084944274,1.6419262476610572,41.52487117213928];
const empty='<FeatureCollection numberMatched="0" numberReturned="0"/>';
const area=box=>(box[2]-box[0])*(box[3]-box[1]);
const exception='<ExceptionReport><Exception><ExceptionText>Area of extension out of limits</ExceptionText></Exception></ExceptionReport>';

test('a region above 4 km² is queried in projected blocks no larger than 4 km², with or without progress callbacks',async()=>{
  for(const progressive of [false,true]){
    const calls=[],batches=[];
    const result=await fetchCadastralBuildings(pinedes,async url=>{
      const params=new URL(url).searchParams;
      calls.push({kind:params.get('typenames'),box:params.get('bbox').split(',').map(Number)});
      return new Response(empty);
    },progressive?{onBatch:batch=>batches.push(batch)}:{});
    assert.equal(calls.length,8);
    assert(calls.every(call=>area(call.box)<=4_000_000));
    for(const kind of ['BU.BUILDING','BU.BUILDINGPART']){
      const boxes=calls.filter(call=>call.kind===kind).map(call=>call.box);
      const total=boxes.reduce((sum,box)=>sum+area(box),0);
      assert(Math.abs(total-area(cadastreQuery(pinedes).bbox))<.001,'the complete projected envelope is covered');
      assert.equal(new Set(boxes.map(box=>box.join(','))).size,boxes.length);
    }
    assert.equal(result.metadata.query.requests,8);
    assert.equal(result.metadata.query.subdivisions,0,'no oversized request is sent first');
    assert.deepEqual(batches.map(batch=>[batch.completed,batch.total]),progressive?[[1,4],[2,4],[3,4],[4,4]]:[]);
  }
});

test('a region close to 16 km² still obeys section and concurrency budgets',async()=>{
  const bbox=[1.6,41.5,1.647,41.535],calls=[];
  let active=0,peak=0;
  const result=await fetchCadastralBuildings(bbox,async url=>{
    active++;peak=Math.max(peak,active);
    try{
      calls.push(new URL(url).searchParams.get('bbox').split(',').map(Number));
      await new Promise(resolve=>setTimeout(resolve,1));
      return new Response(empty);
    }finally{active--;}
  });
  assert(calls.length>=8&&calls.length<=42);
  assert(calls.every(box=>area(box)<=4_000_000));
  assert(peak<=2);
  assert.equal(result.metadata.query.requests,calls.length);
});

test('oversized and invalid regions fail before network requests',async()=>{
  let calls=0;
  const fetcher=async()=>{calls++;return new Response(empty);};
  for(const bbox of [[1.6,41.5,1.7,41.6],[1.6,41.5,1.7],null,{every:()=>true}])
    await assert.rejects(()=>fetchCadastralBuildings(bbox,fetcher));
  assert.equal(calls,0);
});

test('adaptive subdivision of a large region is still bounded by the shared query budget',async()=>{
  let calls=0;
  await assert.rejects(()=>fetchCadastralBuildings(pinedes,async()=>{
    calls++;return new Response(exception);
  },{onBatch:()=>{}}),/ExceptionReport|límit de consultes/);
  assert(calls<=42);
});

test('a body with no length header is stopped at the per-response byte budget without retrying',async()=>{
  let calls=0,cancelled=false;
  const chunk=new Uint8Array(1_000_000).fill(32);
  await assert.rejects(()=>fetchCadastralBuildings([1.62,41.51,1.621,41.511],async()=>{
    calls++;
    return new Response(new ReadableStream({pull(controller){controller.enqueue(chunk);},cancel(){cancelled=true;}}));
  }),/resposta massa gran/);
  assert.equal(calls,1);
  assert(cancelled);
});

test('the total byte budget spans all blocks and both datasets',async()=>{
  let calls=0;
  // Model the reported buffer size without allocating/parsing 40 MB of padding
  // in this unit test. The stream-size guard is exercised above with real bytes.
  const buffer=new TextEncoder().encode(empty).buffer;
  Object.defineProperty(buffer,'byteLength',{value:10_000_100});
  await assert.rejects(()=>fetchCadastralBuildings(pinedes,async()=>{
    calls++;
    return {ok:true,headers:new Headers(),arrayBuffer:async()=>buffer};
  }),/conjunt de zones supera el pressupost/);
  assert(calls>=4&&calls<=5,'the fourth 10 MB answer exhausts the shared budget; no retry is attempted');
});
