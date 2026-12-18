import test from 'node:test';
import assert from 'node:assert/strict';
import {clipBands,withinTriangle} from '../src/clip-bands.js';
import {polygonOps} from '../src/polygon-ops.js';
import {levelBuildingSolid,Surface} from '../src/geometry.js';
import {joinMeshes} from '../src/materials.js';
import {focusedTerrainGrid} from '../src/elevation.js';

const pc=polygonOps();
const rect=(x,y,r,t)=>[[x,y],[r,y],[r,t],[x,t],[x,y]];
const polygons=[
  [rect(0,0,45,38),rect(3,3,7,9).reverse(),rect(14,3,18,22).reverse(),rect(38,25,42,37).reverse()],
  [rect(15,10,16,12)],
  [rect(55,7,60,8)],
  [[[50,30],[99,16],[91,69],[50,30]]],
];

test('the strip index retains holes with their own exterior, islands and near contacts in order',()=>{
  const col=clipBands(polygons,0);
  assert.deepEqual(col(14,18),[[polygons[0][0],polygons[0][2]],polygons[1]]);
  assert.deepEqual(col(45+1e-8,50),[[polygons[0][0]],polygons[3]]);
  assert.deepEqual(col(45.01,49.99),[]);
  assert.deepEqual(col(2,7),[[polygons[0][0],polygons[0][1]]]);
  assert.deepEqual(clipBands(polygons,1)(10,12),[[polygons[0][0],polygons[0][2]],polygons[1]]);
  assert.equal(polygons[0].length,4);
});

test('one triangle shortcut excludes diagonal contacts, crossings and almost coincident points',()=>{
  assert.equal(withinTriangle(rect(5,1,7,2),0,0,10,8),true);
  assert.equal(withinTriangle(rect(1,5,3,6),0,0,10,8),true);
  assert.equal(withinTriangle(rect(5,1,7,4),0,0,10,8),false);
  assert.equal(withinTriangle(rect(5,1,7,4-1e-9),0,0,10,8),false);
  assert.equal(withinTriangle(rect(3,1,7,6),0,0,10,8),false);
});

test('adaptive grid yields the same vertices and faces as exhaustive clipping through both axes and the diagonal',()=>{
  const grid=focusedTerrainGrid(100,80,10,[{lo:[47,23],hi:[59,35],step:2.7}]);
  const ground=(x,y)=>6+.014*x+.007*y;
  const mesh=levelBuildingSolid(polygons,3,ground,100,80,10,null,grid);
  const patches=[];
  for(let j=1;j<grid.y.length;j++)for(let i=1;i<grid.x.length;i++){
    const x=grid.x[i-1],r=grid.x[i],y=grid.y[j-1],t=grid.y[j];
    const column=pc.intersection(polygons,[[rect(x,0,r,80)]]);
    const cell=pc.intersection(column,[[rect(x,y,r,t)]]);
    for(const tri of [[[x,y],[r,y],[r,t],[x,y]],[[x,y],[r,t],[x,t],[x,y]]]){
      for(const polygon of pc.intersection(cell,[[tri]]))patches.push(polygon);
    }
  }
  const roof=3+Math.max(...patches.flat(2).map(([x,y])=>ground(x,y)));
  assert.equal(mesh.roof,roof);
  const reference=joinMeshes(patches.map(polygon=>{
    const surface=new Surface();
    surface.polygon(polygon,()=>roof);
    return surface.solid((x,y)=>ground(x,y)-.3);
  }));
  for(const key of ['vertices','faces']){
    const bytes=({buffer,byteOffset,byteLength})=>Buffer.from(buffer,byteOffset,byteLength);
    assert.ok(bytes(mesh[key]).equals(bytes(reference[key])),key);
  }
});
