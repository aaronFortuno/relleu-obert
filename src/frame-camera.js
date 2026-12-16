import {OrthographicCamera,PerspectiveCamera,Vector3} from 'three';

const directions={
  oblique:[.46,-.85,1.3],
  front:[0,-.0001,1],
  rear:[0,.0001,-1],
};

// The preset chooses a direction. Projection can change independently of orbit.
export function frameCamera(perspective=true){
  const camera=perspective ? new PerspectiveCamera(34,1,.1,6000)
    : new OrthographicCamera(-1,1,1,-1,.1,6000);
  camera.up.set(0,0,1);
  return camera;
}

export function frameDirection(name){
  return new Vector3(...directions[name]).normalize();
}

export function fitFrameCamera(camera,target,direction,plan,aspect,zoom=1){
  const [a,b,d]=plan.outer;
  camera.position.copy(target).add(direction);
  camera.lookAt(target);
  const inverse=camera.quaternion.clone().invert();
  const slope=Math.tan(17*Math.PI/180)/Math.max(1,aspect);
  let halfHeight=0, distance=0;
  // In perspective each corner has its own distance from the lens. Fit the
  // nearest corners as well as the far edge, including the removable grips.
  const halfWidth=a/2+(plan.slots.length?5.15:0);
  const top=Math.max(d/2,plan.plate+plan.edge-d/2);
  for(const x of [-halfWidth,halfWidth])for(const y of [-b/2,b/2])for(const z of [-d/2,top]){
    const p=new Vector3(x,y,z).applyQuaternion(inverse);
    const span=1.12*Math.max(Math.abs(p.x)/aspect,Math.abs(p.y));
    halfHeight=Math.max(halfHeight,span);
    distance=Math.max(distance,p.z+span/slope);
  }
  if(camera.isPerspectiveCamera){
    camera.aspect=aspect;
    camera.fov=2*Math.atan(slope)*180/Math.PI;
    camera.near=distance/200;
    camera.position.copy(target).addScaledVector(direction,distance/zoom);
  }else{
    camera.top=halfHeight;camera.bottom=-halfHeight;
    camera.right=halfHeight*aspect;camera.left=-camera.right;
    camera.position.copy(target).addScaledVector(direction,2600);
    camera.zoom=zoom;
  }
  camera.far=Math.max(6000,distance*4+Math.hypot(a,b,d));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return distance;
}
