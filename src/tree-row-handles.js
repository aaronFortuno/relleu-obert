import * as THREE from 'three';
import {crownVertices,crownIndices} from './tree-mesh.js';
import {treePositionKey} from './tree-row.js';

// Reuse the contour handles, keeping guide geometry out of the printable mesh.
export function createRowHandles({canvas,group,camera,locate,move,text}){
  const overlay=document.querySelector('#tree-row-overlay');
  const marker=document.createElement('span');
  marker.className='tree-selection';
  marker.hidden=true;
  overlay.append(marker);
  const guide=document.createElementNS('http://www.w3.org/2000/svg','svg');
  guide.setAttribute('class','contour-guide');
  const line=document.createElementNS(guide.namespaceURI,'path');
  guide.append(line);
  overlay.append(guide);
  const ray=new THREE.Raycaster(),projection=new THREE.Vector3();
  const buttons=[0,1].map(i=>{
    const button=document.createElement('button');
    button.type='button';button.className='contour-handle';
    button.dataset.kind='point';button.textContent=i+1;
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      button.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    button.onpointermove=e=>{
      if(!button.hasPointerCapture(e.pointerId))return;
      const point=locate(e.clientX,e.clientY);
      if(point)move(i,point);
    };
    button.onkeydown=e=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!delta)return;
      e.preventDefault();
      const rect=button.getBoundingClientRect(),step=e.shiftKey?10:1;
      const point=locate(rect.x+rect.width/2+delta[0]*step,rect.y+rect.height/2+delta[1]*step);
      if(point)move(i,point);
    };
    overlay.append(button);
    return button;
  });
  let restore,selection,invalid=false;
  function reset(){
    restore?.();restore=null;
    selection=null;
    invalid=false;
    marker.hidden=true;
    line.removeAttribute('d');
    for(const button of buttons)button.hidden=true;
    overlay.hidden=true;
  }
  function select(point){
    reset();
    overlay.hidden=false;
    selection=point;
  }
  function onMarker(x,y){
    if(marker.hidden||!selection)return false;
    const r=marker.getBoundingClientRect();
    return Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2)<=r.width/2;
  }
  function drag(point){
    if(point)selection=point;
    invalid=!point;
    marker.hidden=invalid;
  }
  function show(points){
    reset();
    overlay.hidden=false;
    buttons.forEach((b,i)=>b.setAttribute('aria-label',text('row.endpoint',{n:i+1})));
    mask(points);
  }
  function mask(points){
    const mesh=group.getObjectByName('trees');
    if(!mesh)return;
    const geometry=mesh.geometry,positions=geometry.attributes.position;
    if(positions.count%crownVertices)return;
    const keys=new Set(points.map(p=>treePositionKey(p.x,p.y)));
    // Copy only the display index. Export, undo and cancellation always
    // retain the untouched model buffers, even during a drag.
    const original=geometry.index,masked=original.clone();
    for(let i=0;i<positions.count;i+=crownVertices){
      if(!keys.has(treePositionKey(positions.getX(i),positions.getY(i))))continue;
      const offset=i/crownVertices*crownIndices;
      masked.array.fill(0,offset,offset+crownIndices);
    }
    geometry.setIndex(masked);
    restore=()=>{geometry.dispose();geometry.setIndex(original);};
  }
  function render(start,end){
    if(overlay.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    function place(button,p){
      projection.set(p.x-p.offsetX,p.y-p.offsetY,p.z).project(camera);
      button.hidden=Math.abs(projection.z)>1;
      const x=(projection.x+1)*w/2,y=(1-projection.y)*h/2;
      button.style.left=x+'px';
      button.style.top=y+'px';
      return x+','+y;
    }
    if(selection){if(!invalid)place(marker,selection);return;}
    const path='M'+place(buttons[0],start)+' L'+place(buttons[1],end);
    if(path!==line.getAttribute('d'))line.setAttribute('d',path);
  }
  function pick(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(clientX-rect.left)/rect.width-1,y:1-2*(clientY-rect.top)/rect.height},camera);
    const [hit]=ray.intersectObjects(group.children);
    if(hit?.object.name!=='trees')return;
    const pos=hit.object.geometry.attributes.position;
    if(pos.count%crownVertices)return;
    const i=Math.floor(hit.face.a/crownVertices)*crownVertices;
    return {x:pos.getX(i),y:pos.getY(i),z:pos.getZ(i)};
  }
  return {reset,show,select,render,pick,onMarker,mask,drag};
}
