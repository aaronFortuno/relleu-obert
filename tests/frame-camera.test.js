import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {fitFrameCamera,frameCamera,frameDirection} from '../src/frame-camera.js';
import {framePlan} from '../src/wall-frame.js';

function setup(name,perspective,aspect=1.4,options={},zoom=1,target=new Vector3()){
  const camera=frameCamera(perspective), plan=framePlan(options);
  const distance=fitFrameCamera(camera,target,frameDirection(name),plan,aspect,zoom);
  return {camera,plan,distance};
}

test('inclined view uses real perspective and can return to parallel edges',()=>{
  const length=(camera,y)=>new Vector3(-80,y,0).project(camera).distanceTo(
    new Vector3(80,y,0).project(camera));
  const {camera}=setup('oblique',undefined);
  assert.ok(camera.isPerspectiveCamera);
  assert.ok(length(camera,-80)>length(camera,80)*1.1);
  const parallel=setup('oblique',false).camera;
  assert.ok(Math.abs(length(parallel,-80)-length(parallel,80))<1e-10);
});

test('both projections fit the corners and grips of rectangular, deep and panoramic frames',()=>{
  for(const perspective of [true,false])for(const name of ['front','rear','oblique']){
    for(const aspect of [.4,1,1.6,4])for(const options of [
      {width:200,height:150},{width:50,height:50,depth:80,plate:20},
      {width:1000,height:100},{width:50,height:1000},{edge:70,depth:75},
    ]){
      const {camera,plan}=setup(name,perspective,aspect,{...options,mount:'tabs'});
      const [a,b,d]=plan.outer;
      for(const x of [-a/2-5.15,a/2+5.15])for(const y of [-b/2,b/2])for(const z of [-d/2,d/2]){
        const v=new Vector3(x,y,z).project(camera);
        assert.ok(Math.abs(v.x)<.9 && Math.abs(v.y)<.9 && Math.abs(v.z)<1);
      }
    }
  }
});

test('orthographic elevations preserve the aspect ratio and keep the hangers upright',()=>{
  for(const name of ['front','rear']){
    const {camera}=setup(name,false,1.6);
    const origin=new Vector3().project(camera);
    const dx=new Vector3(200,0,0).project(camera).x-origin.x;
    const dy=new Vector3(0,100,0).project(camera).y-origin.y;
    assert.ok(dy>0 && Math.abs(Math.abs(dx*1.6/dy)-2)<1e-6);
    assert.equal(dx>0,name==='front');
  }
});

test('projection switches preserve orbit target, direction and relative zoom',()=>{
  const target=new Vector3(-36,18,4);
  for(const perspective of [true,false]){
    const {camera,distance}=setup('oblique',perspective,1.4,{},2.5,target);
    const centre=target.clone().project(camera);
    assert.ok(Math.hypot(centre.x,centre.y)<1e-8);
    assert.ok(camera.position.clone().sub(target).normalize().distanceTo(frameDirection('oblique'))<1e-8);
    const zoom=perspective?distance/camera.position.distanceTo(target):camera.zoom;
    assert.ok(Math.abs(zoom-2.5)<1e-8);
  }
});
