import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {piecePicker} from './recovery-picking.js';

const colors={terrain:'#c6b38d',built:'#eee9dc',green:'#4e8966',water:'#8dc5ca'};
const palette=['#c6b38d','#8dc5ca','#eee9dc','#4e8966','#9b9e95','#59816a','#db9868','#b9becd'];

export function recoveryView(element,onToggle,onHover){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  renderer.localClippingEnabled=true;
  element.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.OrthographicCamera();
  camera.up.set(0,0,1);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.minZoom=.12;orbit.maxZoom=80;
  const sun=new T.DirectionalLight(0xfffaf1,2.1);
  sun.position.set(-3,-4,6);
  scene.add(sun,new T.HemisphereLight(0xffffff,0xdfebdb,1.8));
  const top=new T.Plane(new T.Vector3(0,0,1)),bottom=new T.Plane(new T.Vector3(0,0,-1));
  const upper=new T.Group(),lower=new T.Group(),plane=new T.Group(),filtered=new T.Group();
  scene.add(upper,lower,plane,filtered);
  let size,center,mode='angle';
  const draw=()=>renderer.render(scene,camera);
  const picker=piecePicker(renderer.domElement,camera,filtered,draw,onToggle,onHover);
  orbit.addEventListener('change',draw);
  function fit(){
    if(!size)return;
    const w=element.clientWidth,h=element.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h);
    const [x,y,z]=size;
    const span=mode==='side'?[x,z]:mode==='top'?[x,y]:[.86*x+.54*y,.3*x+.48*y+.85*z];
    const half=Math.max(span[0]*h/w,span[1])*.6;
    camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();draw();
  }
  new ResizeObserver(fit).observe(element);
  function angle(value){
    mode=value;
    const radius=Math.hypot(...size);
    camera.near=radius*.001;camera.far=radius*10;camera.zoom=1;
    orbit.target.copy(center);
    camera.position.set(...(mode==='side'?[0,-1,0]:mode==='top'?[0,-.00001,1]:[.62,-1,.76]))
      .normalize().multiplyScalar(3*radius).add(center);
    orbit.update();fit();
  }
  function showFiltered(parts,z,scale,limits){
    if(!parts&&upper.visible)return;
    picker.set(null);
    for(const obj of filtered.children)obj.geometry.dispose();
    filtered.clear();
    upper.visible=!parts;
    if(parts){
      filtered.position.z=z;
      filtered.scale.setScalar(100/scale);
      for(const {index,positions} of parts){
        const geometry=new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(positions,3));
        filtered.add(new T.Mesh(geometry,upper.children[index].material));
      }
    }
    if(limits)picker.set(limits);
    else draw();
  }
  function load({min,max,parts,provenance}){
    showFiltered(null);
    for(const group of [upper,lower,plane]){
      for(const obj of group.children){obj.geometry.dispose();obj.material.dispose();}
      group.clear();
    }
    size=max.map((v,i)=>v-min[i]);
    center=new T.Vector3(...min.map((v,i)=>(v+max[i])/2));
    parts.forEach(({name,positions},i)=>{
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(positions,3));
      const id=name.replace(/\.stl$/i,'').replace(/^\d+-(.+)-[\d.]+mm$/,'$1');
      const tint=provenance?.materials?.colors?.[Number(id.match(/^material-(\d+)$/)?.[1])-1];
      const color=typeof tint==='string'&&/^#[a-f0-9]{6}$/i.test(tint)?tint:colors[id]??palette[i%palette.length];
      upper.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,flatShading:true,side:T.DoubleSide,clippingPlanes:[top]})));
      lower.add(new T.Mesh(geometry,new T.MeshBasicMaterial({color:'#71836b',transparent:true,opacity:.18,clippingPlanes:[bottom]})));
    });
    const [w,h]=size;
    const line=new T.LineLoop(new T.BufferGeometry().setFromPoints([[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>new T.Vector3(x,y,0))),
      new T.LineBasicMaterial({color:'#bd5b28',depthTest:false,transparent:true}));
    line.position.set(min[0],min[1],0);line.renderOrder=2;
    const sheet=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:'#e29751',side:T.DoubleSide,opacity:.15,transparent:true,depthWrite:false}));
    sheet.position.set(center.x,center.y,0);
    plane.add(line,sheet);
    angle('angle');
  }
  return {load,angle,showFiltered,picker,update(z,ghost){
    top.constant=-z;bottom.constant=z;plane.position.z=z;
    lower.visible=plane.visible=ghost;draw();
  }};
}
