import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'manifold-3d';
import {buildModel,updateBuildings,updateTransport,updateVegetation} from '../src/geometry.js';
import {splitModel} from '../src/mesh-tiles.js';
import {tilePlan} from '../src/selection.js';
import {auditPart,signedVolume} from '../src/solid-audit.js';
import {createTerrainField} from '../src/elevation.js';
import {localRasterSampler} from '../src/local-raster.js';

const extent=.001,size=60,side=17;
const geographic=ring=>ring.map(([x,y])=>[x/size*extent,y/size*extent]);
const polygon=(id,ring,properties)=>({type:'Feature',id,properties,
  geometry:{type:'Polygon',coordinates:[geographic(ring)]}});
const fixture={
  meta:{bbox:[0,0,extent,extent]},
  localDEM:{width:side,height:side,epsg:4326,
    affine:[extent/(side-1),0,0,0,extent/(side-1),0],pixelIsArea:false,metadata:{},
    values:Float32Array.from({length:side*side},(_,i)=>
      100+6*Math.sin(i%side*.8)+4*Math.cos(Math.floor(i/side)*.7))},
  features:[
    polygon('forest',[[8,7],[38,7],[38,53],[8,53],[8,7]],{sourceLayer:'landcover',class:'wood'}),
    polygon('house',[[18,24],[28,24],[28,34],[18,34],[18,24]],{sourceLayer:'building',render_height:9})
  ]
};
const options={size,widthMM:size,heightMM:size,resolution:36,refineTerrain:true,exaggeration:1.5,
  trees:false,estimatedTunnels:false,buildingMode:'limited',maxBuildingHeight:5};
let cached;
const model=()=>cached??=buildModel(fixture,options);
const category=(model,id)=>model.categories.find(part=>part.id===id);
const near=(actual,expected,label,tolerance=2e-4)=>
  assert(Math.abs(actual-expected)<tolerance,`${label}: ${actual} != ${expected}`);

function* topTriangles({vertices,faces}){
  for(let i=0;i<faces.length;i+=3){
    const [a,b,c]=Array.from(faces.subarray(i,i+3),id=>vertices.subarray(id*3,id*3+3));
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>1e-8)yield [a,b,c];
  }
}
function topAt(part,x,y){
  let height=-Infinity;
  for(const [a,b,c] of topTriangles(part)){
    const determinant=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/determinant;
    const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/determinant;
    if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)
      height=Math.max(height,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
  return height;
}

test('ordinary detail levels keep the original regular field unless extra terrain detail is requested',()=>{
  for(const resolution of [36,64,96]){
    const ordinary=buildModel({...fixture,features:[]},{...options,resolution,refineTerrain:false});
    const {terrain,ground,scale}=ordinary.context,{proj}=terrain;
    assert.equal(terrain.terrainGrid,undefined);
    assert.equal(ordinary.provenance.terrainSampling.strategy,'regular-grid');
    assert.equal(ordinary.provenance.terrainSampling.requested,false);
    assert.equal(ordinary.provenance.terrainSampling.refined,false);
    assert.equal(ordinary.provenance.terrainSampling.cells,resolution**2);
    const source=localRasterSampler(fixture.localDEM);
    const original=createTerrainField({width:size,height:size,resolution,
      at:(x,y)=>source(...proj.unproject([x,y]))});
    const origin=Math.min(...original.values);
    for(const [x,y] of [[2.3,4.7],[13.2,49.8],[29.1,31.9],[57.4,55.6]])
      near(ground(x,y),5+(original.sample(x,y)-origin)*scale*options.exaggeration,'ordinary source field',1e-8);
  }
  const legacy=buildModel({...fixture,features:[]},{...options,refineTerrain:undefined});
  assert.equal(legacy.provenance.terrainSampling.requested,false,'Older engine callers must retain the lightweight default.');
  assert.equal(legacy.provenance.terrainSampling.cells,36**2);
});

test('a complete model shares its refined terrain planes with forest and building layers and preserves them during edits',()=>{
  const initial=model(),{ground,terrain}=initial.context,{terrainGrid:grid,sampling}=terrain;
  assert(sampling.refined,'The non-linear local source did not refine the complete model.');
  assert(sampling.cells>36*36&&sampling.cells<=8192);
  assert.equal(sampling.columns,grid.x.length-1);assert.equal(sampling.rows,grid.y.length-1);
  assert.strictEqual(initial.provenance.terrainSampling,sampling);
  assert.equal(initial.context.options.resolution,36,'Actual grid size must not replace the nominal detail.');
  assert(grid.x.some((x,i)=>i>0&&Math.abs(x-grid.x[i-1]-size/36)>1e-6));

  for(const id of ['forest','terrain']){
    let count=0;
    for(const triangle of topTriangles(category(initial,id))){
      const centre=[0,1,2].map(axis=>triangle.reduce((sum,p)=>sum+p[axis],0)/3);
      const offset=centre[2]-ground(centre[0],centre[1]);
      // The foundation top is 0.65 mm below the bare/forest surface. Checking
      // interior points catches triangles made on the old regular grid even
      // when their corners happen to lie on the new elevation field.
      assert(Math.abs(offset)<2e-4||id==='terrain'&&Math.abs(offset+.65)<2e-4,
        `${id}: triangle does not share the generated terrain plane (offset ${offset}).`);
      count++;
    }
    assert(count>36*36/4,`${id}: missing refined top faces.`);
  }
  const building=category(initial,'buildings'),roofs=Array.from(topTriangles(building));
  assert(roofs.length>0);const roof=roofs[0][0][2];
  for(const triangle of roofs)for(const p of triangle)near(p[2],roof,'horizontal roof');

  const changedBuildings=updateBuildings(initial,{}, {maxBuildingHeight:3});
  const changedVegetation=updateVegetation(changedBuildings,{density:1.25,treeType:'round'});
  const changedTransport=updateTransport(changedVegetation,{roadRise:.5});
  assert.notStrictEqual(category(changedBuildings,'buildings').vertices,building.vertices);
  assert.equal(changedTransport.treeCount,0);
  for(const edited of [changedBuildings,changedVegetation,changedTransport]){
    assert.strictEqual(edited.context.terrain,terrain);
    assert.strictEqual(edited.context.terrain.terrainGrid,grid);
    assert.strictEqual(edited.context.ground,ground);
    assert.strictEqual(edited.provenance.terrainSampling,sampling);
    for(const id of ['terrain','forest']){
      assert.strictEqual(category(edited,id).vertices,category(initial,id).vertices,`${id}: edit rebuilt terrain vertices.`);
      assert.strictEqual(category(edited,id).faces,category(initial,id).faces,`${id}: edit rebuilt terrain faces.`);
    }
  }
});

test('a manual cut through refined cells preserves adjoining material surfaces and total volume',async()=>{
  const initial=model(),cut=23,grid=initial.context.terrain.terrainGrid;
  assert(!grid.x.some(x=>Math.abs(x-cut)<1e-7),'The test cut must cross cells, rather than follow a grid line.');
  const api=await Module();api.setup();
  const parts=initial.categories.filter(part=>['terrain','forest','buildings'].includes(part.id));
  const pieces=splitModel({...initial,parts},api,tilePlan(size,size,{columns:[cut,size-cut],rows:[size]}));
  assert.equal(pieces.length,2);
  const volume=parts=>parts.reduce((sum,part)=>sum+signedVolume(part.vertices,part.faces),0);
  const originalVolume=volume(parts),splitVolume=pieces.reduce((sum,piece)=>sum+volume(piece.parts),0);
  near(splitVolume,originalVolume,'volume after capping both cuts',originalVolume*1e-5);
  for(const piece of pieces)for(const part of piece.parts){
    const {errors}=auditPart(part);assert.deepEqual(errors,[],`${piece.tile.name}: ${part.id}`);
  }
  for(const y of [11,17,40,47])for(const id of ['terrain','forest']){
    const left=pieces[0].parts.find(part=>part.id===id),right=pieces[1].parts.find(part=>part.id===id);
    const a=topAt(left,cut,y),b=topAt(right,0,y),expected=initial.context.ground(cut,y)-(id==='terrain'?.65:0);
    assert(Number.isFinite(a)&&Number.isFinite(b),`${id}: missing surface on a cut.`);
    near(a,b,`${id}: adjoining seam heights`);
    near(a,expected,`${id}: seam follows the refined field`);
  }
});
