import test from 'node:test';
import assert from 'node:assert/strict';
import {refineTerrainGrid} from '../src/terrain-refinement.js';
import {createTerrainField,focusedTerrainGrid} from '../src/elevation.js';

const defaults={width:100,height:100,resolution:8,zScale:.02,toleranceMM:.02,maxCells:4096,maxAxis:64,maxRounds:4};
function rms(at,grid,options=defaults){
  const field=createTerrainField({...options,grid,at}).sample;
  let sum=0,count=0;
  for(let row=0;row<47;row++)for(let col=0;col<49;col++){
    const x=(col+.37)/49*options.width,y=(row+.61)/47*options.height;
    sum+=((field(x,y)-at(x,y))*options.zScale)**2;count++;
  }
  return Math.sqrt(sum/count);
}

test('a plane remains unchanged and is not refined merely for a steep slope',()=>{
  const {grid,metadata}=refineTerrainGrid({...defaults,at:(x,y)=>500+x*13-y*8});
  assert.equal(metadata.refined,false);assert.equal(metadata.cells,64);assert.equal(metadata.budgetLimited,false);
  assert(metadata.residualMaxErrorMM<1e-10);
  assert.deepEqual(grid.x,Array.from({length:9},(_,i)=>i*12.5));
});

test('a curved cone obtains new source samples and improves independent points in both axes',()=>{
  const at=(x,y)=>800-9*Math.hypot(x-47,y-53);
  const result=refineTerrainGrid({...defaults,at});
  assert(result.metadata.refined);assert(result.metadata.columns>8);assert(result.metadata.rows>8);
  assert(rms(at,result.grid)<rms(at,undefined)/3);
  assert(result.metadata.sourceSamples>81);
  assert(result.metadata.cells<=defaults.maxCells);
});

test('directional curvature refines only the useful axis',()=>{
  for(const slope of [2,2.3456789]){
    const {metadata}=refineTerrainGrid({...defaults,at:(x,y)=>x*x*.08+y*slope});
    assert(metadata.columns>8);assert.equal(metadata.rows,8);
    assert.equal(metadata.budgetLimited,false);
    assert(metadata.residualMaxErrorMM<=defaults.toleranceMM);
  }
});

test('existing singular lines and indexing survive refinement without mutating the input',()=>{
  const original=focusedTerrainGrid(100,100,8,[{lo:[23,37],hi:[41,51],step:3}]);
  const x=[...original.x],y=[...original.y],at=(x,y)=>x*x*.08+y*y*.04;
  const {grid}=refineTerrainGrid({...defaults,grid:original,at});
  assert.deepEqual(original.x,x);assert.deepEqual(original.y,y);
  for(const value of x)assert(grid.x.includes(value));for(const value of y)assert(grid.y.includes(value));
  assert.equal(grid.indexX(0),0);assert.equal(grid.indexX(100),grid.x.length-1);
  assert.equal(grid.indexY(0),0);assert.equal(grid.indexY(100),grid.y.length-1);
  for(let i=0;i<grid.x.length-1;i++)assert(Math.abs(grid.indexX((grid.x[i]+grid.x[i+1])/2)-i-.5)<1e-12);
});

test('rectangular refinements are deterministic and respect cell and axis budgets',()=>{
  const options={...defaults,width:160,height:80,maxCells:170,maxAxis:15,at:(x,y)=>x*y*.1};
  const a=refineTerrainGrid(options),b=refineTerrainGrid(options);
  assert.deepEqual(a.grid.x,b.grid.x);assert.deepEqual(a.grid.y,b.grid.y);
  assert(a.metadata.cells<=170);assert(a.metadata.columns<=15);assert(a.metadata.rows<=15);
  assert(a.metadata.budgetLimited);assert(a.metadata.residualMaxErrorMM>options.toleranceMM);
  assert.equal(a.grid.x.at(-1),160);assert.equal(a.grid.y.at(-1),80);
});

test('a symmetric field uses both directions when only a few extra lines fit',()=>{
  const {metadata}=refineTerrainGrid({...defaults,maxCells:100,at:(x,y)=>x*x*.08+y*y*.08});
  assert(metadata.columns>8);assert(metadata.rows>8);assert(metadata.cells<=100);
});

test('the print scale and vertical exaggeration control refinement, not source metres alone',()=>{
  const at=(x,y)=>x*x*.008+y*y*.008;
  const far=refineTerrainGrid({...defaults,zScale:.001,at});
  const near=refineTerrainGrid({...defaults,zScale:.04,at});
  assert.equal(far.metadata.refined,false);assert(near.metadata.cells>far.metadata.cells);
});

test('an inherited grid over budget stays intact and records the limitation',()=>{
  const original=focusedTerrainGrid(100,100,16,[]);
  let calls=0;
  const result=refineTerrainGrid({...defaults,grid:original,maxCells:100,at:()=>{calls++;return 1;}});
  assert.deepEqual(result.grid.x,original.x);assert.deepEqual(result.grid.y,original.y);
  assert(result.metadata.initialGridOverBudget);assert(result.metadata.budgetLimited);
  assert.equal(result.metadata.refined,false);assert.equal(calls,0);
});

test('source holes and invalid controls are explicit failures',()=>{
  for(const at of [()=>NaN,()=>Infinity,(x,y)=>x===6.25&&y===6.25?NaN:1])
    assert.throws(()=>refineTerrainGrid({...defaults,at}),error=>error.code==='INVALID_ELEVATION');
  for(const bad of [{maxCells:0},{zScale:0},{toleranceMM:NaN},{width:0},{maxRounds:17},{grid:{x:[0,80,40,100],y:[0,100]}}])
    assert.throws(()=>refineTerrainGrid({...defaults,at:()=>0,...bad}),/configuració/);
});

test('round budget bounds source work without claiming the tolerance was reached',()=>{
  const {metadata}=refineTerrainGrid({...defaults,maxRounds:0,at:(x,y)=>x*y*.1});
  assert.equal(metadata.rounds,0);assert.equal(metadata.refined,false);assert(metadata.budgetLimited);
  assert(metadata.residualMaxErrorMM>defaults.toleranceMM);
  assert(metadata.sourceSamples<300);
});
