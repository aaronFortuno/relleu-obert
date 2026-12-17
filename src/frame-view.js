import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {fitFrameCamera,frameCamera,frameDirection} from './frame-camera.js';

// A small illustrative watershed. No map tiles, model buffers or workers.
function sampleRelief(width,height,edge,variant=null) {
  const size=Math.min(width,height);
  const steps=variant===null?108:48;
  const phase=(variant??0)*1.6;
  const relief=new THREE.PlaneGeometry(width,height,steps,variant===null?96:42);
  const pos=relief.getAttribute('position'), colors=[], tint=new THREE.Color();
  const palette=['#70afbb','#e2c893','#97b779','#619564','#397452','#b9ac8e','#e7deca','#fffef4'].map(c=>new THREE.Color(c));
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)/width,y=pos.getY(i)/height;
    // Keep the banks on continuous strips of vertices even with a small mesh.
    const centre=.12*Math.sin(7*y+.5+phase)+.044*Math.sin(18*y)+.035;
    const river=.012+.036*Math.exp(-((y+.22)**2)/.012);
    const fraction=Math.max(0,(Math.abs(x)-2/steps)/(.5-2/steps));
    const shore=centre+Math.sign(x)*river;
    const px=fraction ? shore+fraction*(Math.sign(x)*.5-shore) : centre+x*steps/2*river;
    pos.setX(i,px*width);
    const bank=Math.abs(px-centre);
    const ridge=(a,b,s,t)=>Math.exp(-((x-a-.11*Math.sin(phase))**2/s+(y-b-.1*Math.sin(phase+a*phase))**2/t));
    const hills=ridge(-.21,.2,.04,.055)+.62*ridge(.32,.23,.015,.04)
      +.76*ridge(.27,-.23,.025,.07)+.63*ridge(-.33,-.18,.026,.03);
    const rough=.085*Math.sin(31*x+17*y)+.06*Math.sin(53*y-22*x)+.035*Math.cos(88*x+77*y)+.024*Math.sin(153*x+24*y);
    const margin=Math.max(0,Math.min(width*(.5-Math.abs(px)),height*(.5-Math.abs(y)))-6);
    const h=Math.max(0,hills*(.82+rough)+.11+rough*.5)*Math.min(1,margin/(.12*size))*THREE.MathUtils.clamp((bank-river)*9,0,1);
    pos.setZ(i,h*size*.16);
    const k=Math.abs(x)*steps<2.1 ? 0 : Math.abs(x)*steps<3.3 ? 1 : h<.15 ? 2 : h<.33 ? 3 : h<.52 ? 4 : h<.69 ? 5 : h<.8 ? 6 : 7;
    tint.copy(palette[k]);
    if(k>=2 && k<7)tint.lerp(palette[k+1],THREE.MathUtils.smoothstep(h,[0,0,.1,.28,.46,.64,.76][k],[0,0,.15,.33,.52,.69,.8][k]));
    colors.push(...tint.toArray());
  }
  relief.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  relief.computeVertexNormals();
  const group=new THREE.Group();
  // The relief itself closes the sample's top. A second flat face here
  // fights for the same depth at the banks and in the river.
  const block=new THREE.BoxGeometry(width,height,edge);
  const normals=block.getAttribute('normal');
  block.setIndex(Array.from(block.index.array).filter(i=>normals.getZ(i)!==1));
  block.clearGroups();
  const base=new THREE.Mesh(block,new THREE.MeshStandardMaterial({color:'#dbc59b'}));
  base.position.z=edge/2;
  const land=new THREE.Mesh(relief,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  land.position.z=edge;
  group.add(base,land);
  return group;
}

function dispose(group){
  const resources=new Set();
  group.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);});
  resources.forEach(r=>r.dispose());
  group.clear();
}

function mesh(part,color,plan){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(part.vertices,3));
  geometry.setIndex(new THREE.BufferAttribute(part.faces,1));
  const material=new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.82});
  if(plan?.hangers.length||plan?.modular){
    // Shade the inside of the blind cavities. A directional light alone lights
    // the floor as brightly as the back, making the keyholes disappear.
    const flat=geometry.toNonIndexed(), pos=flat.getAttribute('position');
    geometry.dispose();
    const rgb=new Float32Array(pos.count*3).fill(1);
    for(let i=0;i<pos.count;i+=3){
      const z=[pos.getZ(i),pos.getZ(i+1),pos.getZ(i+2)];
      if(Math.max(...z)<=5.5 && Math.max(...z)>0 && z.some(v=>v===5.5||v===2||Math.abs(v-2.6)<1e-5)){
        rgb.fill(Math.min(...z)===0?.34:.105,3*i,3*i+9);
      }
    }
    flat.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    material.vertexColors=true;
    return new THREE.Mesh(flat,material);
  }
  return new THREE.Mesh(geometry,material);
}

export function createFrameView(canvas,onOrbit) {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const scene=new THREE.Scene(), group=new THREE.Group();
  let camera=frameCamera(), homeDistance=1;
  camera.position.copy(frameDirection('oblique'));
  const controls=new OrbitControls(camera,canvas);
  controls.zoomToCursor=true;
  controls.minZoom=.35;
  controls.maxZoom=12;
  const sky=new THREE.HemisphereLight(0xfffdfa,0xf6f5f0,1.65);
  const sun=new THREE.DirectionalLight(0xfff8eb,2.1);
  sun.position.set(-4,1,6);
  const fill=new THREE.DirectionalLight(0xe4f0ff,1.65);
  fill.position.set(1,-2,-4);
  scene.add(sky,sun,fill,group);
  let sample,plan,angle=frameDirection('oblique');
  const frames=new Map();
  const draw=()=>renderer.render(scene,camera);
  const direction=()=>camera.position.clone().sub(controls.target).normalize();
  const magnification=()=>camera.isPerspectiveCamera ? homeDistance/controls.getDistance() : camera.zoom;
  function fit(zoom=magnification(),axis=direction()){
    if(!plan)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    homeDistance=fitFrameCamera(camera,controls.target,axis,plan,w/h,zoom);
    controls.minDistance=camera.isPerspectiveCamera ? homeDistance/controls.maxZoom : 0;
    controls.maxDistance=camera.isPerspectiveCamera ? homeDistance/controls.minZoom : Infinity;
    controls.update();draw();
  }
  function project(perspective,name){
    const zoom=name?1:magnification();
    const axis=name?frameDirection(name):direction();
    if(name){
      controls.target.set(0,0,0);
      angle=axis;
    }
    if(perspective!==camera.isPerspectiveCamera){
      camera=frameCamera(perspective);
      controls.object=camera;
    }
    camera.position.copy(controls.target).add(axis);
    fit(zoom,axis);
  }
  controls.addEventListener('change',()=>{
    if(angle && angle.distanceTo(direction())>1e-5){angle=null;onOrbit();}
    draw();
  });
  const observer=new ResizeObserver(()=>fit());
  observer.observe(canvas);
  return {
    project,
    show(value){if(sample)sample.visible=value;draw();},
    paint(color){for(const frame of frames.values())frame.material.color.set(color);draw();},
    update(result,color,show,separate=false){
      const p=result.plan;
      const gap=separate?12:0;
      const [w,h,d]=p.outer;
      const outer=[w+gap*((p.cols??1)-1),h+gap*((p.rows??1)-1),d];
      const resize=!plan||plan.outer[0]!==outer[0]||plan.outer[1]!==outer[1]||plan.display!==p.display;
      dispose(group);
      frames.clear();
      plan={...p,outer,modular:!!result.pieces};
      group.position.set(-w/2,-h/2,-d/2);
      sample=new THREE.Group();
      group.add(sample);
      const variants=[];
      const pieces=result.pieces??[{part:result.frame,x:0,y:0,col:1,row:1}];
      for(const {part,x,y,width,height,col,row} of pieces){
        const dx=x+gap*(col-((p.cols??1)+1)/2),dy=y+gap*(((p.rows??1)+1)/2-row);
        if(!frames.has(part))frames.set(part,mesh(part,color,plan));
        const frame=frames.get(part).clone();
        frame.position.set(dx,dy,0);
        group.add(frame);
        if(p.display){
          const index=(row*3+col*5+Math.floor(row/2))%4;
          variants[index]??=sampleRelief(p.width,p.height,p.edge,index);
          const model=variants[index].clone();
          model.position.set(dx+width/2,dy+height/2,p.plate);
          sample.add(model);
        }
      }
      if(!p.display){
        const model=sampleRelief(p.width,p.height,p.edge);
        model.position.set(w/2,h/2,p.plate);
        sample.add(model);
      }
      if(!separate&&result.joins?.length){
        const insert=mesh(result.insert,'#d58b41');
        for(const {x,y,axis} of result.joins){
          const copy=insert.clone();
          copy.position.set(x,y,.1);
          if(axis==='y')copy.rotation.z=Math.PI/2;
          group.add(copy);
        }
      }
      if(result.key&&!separate){
        const key=mesh(result.key,'#c38d4e');
        for(const y of plan.slots)for(const right of [false,true]){
          const copy=key.clone();
          copy.position.set(right?w+1.15:-1.15,y,plan.slotZ+.2);
          if(right)copy.rotation.z=Math.PI;
          group.add(copy);
        }
      }
      sample.visible=show;
      const axis=direction();
      if(resize)controls.target.set(0,0,0);
      fit(resize?1:magnification(),axis);
    },
  };
}
