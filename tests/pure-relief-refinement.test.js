import test from 'node:test';
import assert from 'node:assert/strict';
import {refinePureReliefGrid} from '../src/pure-relief-refinement.js';
import {reliefGridSize,reliefDiagonals} from '../src/pure-relief-mesh.js';
import {tilePlan} from '../src/selection.js';

const defaults={width:100,height:100,resolution:8,zScale:.02,enabled:true};

function sampledRMS(at,{columns,rows},{width,height,zScale}){
  const stride=columns+1,heights=new Float64Array(stride*(rows+1));
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++)
    heights[row*stride+col]=at(col*width/columns,row*height/rows);
  const diagonals=reliefDiagonals(heights,columns,(col,row)=>at((col+.5)*width/columns,(row+.5)*height/rows),rows);
  let sum=0,count=0;
  for(let row=0;row<47;row++)for(let col=0;col<49;col++){
    const x=(col+.37)/49*width,y=(row+.61)/47*height;
    const gx=x/width*columns,gy=y/height*rows,ix=Math.floor(gx),iy=Math.floor(gy),u=gx-ix,v=gy-iy;
    const i=iy*stride+ix,a=heights[i],b=heights[i+1],c=heights[i+stride+1],d=heights[i+stride];
    const z=diagonals[iy*columns+ix]?
      u+v<=1?a+(b-a)*u+(d-a)*v:c+(d-c)*(1-u)+(b-c)*(1-v):
      v<=u?a+(b-a)*u+(c-b)*v:a+(c-d)*u+(d-a)*v;
    sum+=((z-at(x,y))*zScale)**2;count++;
  }
  return Math.sqrt(sum/count);
}

test('disabled refinement returns the exact ordinary dimensions without reading the source',()=>{
  for(const [width,height,resolution,panoramic]of [[100,100,8,false],[400,450,540,false],[1000,200,540,true]]){
    let reads=0;
    const options={width,height,resolution,panoramic,at:()=>{reads++;throw Error('unused');},enabled:false};
    const result=refinePureReliefGrid(options);
    assert.deepEqual({columns:result.columns,rows:result.rows},reliefGridSize(width,height,resolution,panoramic));
    assert.equal(result.sampling.sourceSamples,0);assert.equal(reads,0);
    assert.equal(result.sampling.requested,false);assert.equal(result.sampling.refined,false);
    assert.equal(result.sampling.initialMaxErrorMM,null);
  }
});

test('a steep exact plane does not refine and source probes use bounded shared rows',()=>{
  const {sampling}=refinePureReliefGrid({...defaults,at:(x,y)=>500+x*13-y*8});
  assert.equal(sampling.refined,false);assert.equal(sampling.cells,64);assert.equal(sampling.budgetLimited,false);
  assert(sampling.residualMaxErrorMM<1e-10);
  assert.equal(sampling.sourceSamples,17*17);
});

test('curvature is remapped onto a finer regular grid and improves independent samples',()=>{
  const at=(x,y)=>800-9*Math.hypot(x-47,y-53);
  const result=refinePureReliefGrid({...defaults,at});
  assert(result.sampling.refined);assert(result.columns>8);assert(result.rows>8);
  assert(sampledRMS(at,result,defaults)<sampledRMS(at,{columns:8,rows:8},defaults)/2);
  assert(result.sampling.residualMaxErrorMM<result.sampling.initialMaxErrorMM);
  assert(result.sampling.rounds<=2);
});

test('edge midpoint error triggers refinement even when the centre lies on an exact diagonal',()=>{
  const edge=refinePureReliefGrid({...defaults,at:(x,y)=>x===6.25&&y===0?100:0});
  assert(edge.sampling.refined);assert(edge.sampling.initialMaxErrorMM>defaults.zScale);
});

test('the best diagonal is used, rather than always selecting the same diagonal',()=>{
  const at=(x,y)=>Math.abs(x-y)*10;
  const result=refinePureReliefGrid({...defaults,at});
  assert.equal(result.sampling.refined,false);
  assert(result.sampling.initialMaxErrorMM<1e-12);
});

test('rectangles remain regular and preserve already aligned automatic print seams',()=>{
  const options={...defaults,width:400,height:450,resolution:12,at:(x,y)=>x*x+y*y};
  const result=refinePureReliefGrid(options),base=reliefGridSize(400,450,12,false),plan=tilePlan(400,450);
  assert.equal(base.columns%plan.cols,0);assert.equal(base.rows%plan.rows,0);
  assert.equal(result.columns%plan.cols,0);assert.equal(result.rows%plan.rows,0);
  assert(result.columns>=base.columns);assert(result.rows>=base.rows);
  assert(result.sampling.cells<=result.sampling.maxCells);
  assert.deepEqual(result,refinePureReliefGrid(options));
});

test('printed scale and exaggeration control refinement rather than source metres alone',()=>{
  const at=(x,y)=>x*x*.08+y*y*.08;
  const far=refinePureReliefGrid({...defaults,zScale:.0001,at});
  const near=refinePureReliefGrid({...defaults,zScale:.08,at});
  assert.equal(far.sampling.refined,false);assert(near.sampling.cells>far.sampling.cells);
});

test('a panoramic crop keeps print seams and stays within the bounded cell budget',()=>{
  const result=refinePureReliefGrid({...defaults,width:1000,height:200,resolution:240,panoramic:true,
    at:(x,y)=>x*x*1000+y*y*1000});
  const plan=tilePlan(1000,200);
  assert(result.sampling.refined);assert.equal(result.columns%plan.cols,0);
  assert(result.sampling.cells<=786432);assert(result.sampling.rounds<=2);
  assert(result.sampling.budgetLimited);assert(result.sampling.remainingErrorCells>0);
});

test('high detail growth clamps to the cell budget instead of blindly multiplying both axes',()=>{
  const result=refinePureReliefGrid({...defaults,resolution:540,at:(x,y)=>x*x*100000+y*y*100000});
  assert(result.columns>540);assert(result.rows>540);
  assert(result.sampling.cells<=786432);assert(result.sampling.cells>780000);
  assert(result.sampling.budgetLimited);assert.equal(result.sampling.rounds,2);
});

test('an inherited panoramic grid over budget stays intact without any source reads',()=>{
  let reads=0;
  const options={...defaults,width:2000,height:1000,resolution:540,panoramic:true,at:()=>{reads++;return 1;}};
  const result=refinePureReliefGrid(options);
  assert.deepEqual({columns:result.columns,rows:result.rows},reliefGridSize(2000,1000,540,true));
  assert(result.sampling.initialGridOverBudget);assert(result.sampling.budgetLimited);
  assert.equal(result.sampling.refined,false);assert.equal(reads,0);
});

test('invalid samples and controls fail explicitly',()=>{
  for(const at of [()=>NaN,()=>Infinity,(x,y)=>x===6.25&&y===6.25?NaN:1])
    assert.throws(()=>refinePureReliefGrid({...defaults,at}),error=>error.code==='INVALID_ELEVATION');
  for(const bad of [{width:0},{height:NaN},{resolution:1},{resolution:541},{resolution:2.5},{enabled:1},
    {panoramic:'yes'},{zScale:0},{zScale:Infinity},{at:null}])
    assert.throws(()=>refinePureReliefGrid({...defaults,at:()=>0,...bad}),/configuració/);
});
