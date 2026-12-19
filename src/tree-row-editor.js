import * as THREE from 'three';

// The worker owns the land, road and building masks. Keep only the latest
// pointer position while a preview is in flight, and commit its exact points.
export function createTreeRowEditor({canvas,scene,worker,enabled,locate,plant,text,refreshHint}){
  const spacing=document.querySelector('#tree-row-spacing');
  const label=document.querySelector('#tree-row-value');
  const count=document.querySelector('#tree-row-count');
  const cancelButton=document.querySelector('#tree-row-cancel');
  const guide=new THREE.Group();
  scene.add(guide);
  let start,end,down,flight,queued,serial=0,frame=0,committing=false;

  function remove(name){
    const object=guide.getObjectByName(name);
    if(!object)return;
    object.geometry.dispose();
    object.material.dispose();
    guide.remove(object);
  }
  function cancel(){
    cancelAnimationFrame(frame);
    frame=0;down=start=end=flight=queued=null;
    committing=false;
    remove('anchor');remove('crowns');
    count.textContent='';
    cancelButton.hidden=true;
    refreshHint();
  }
  function flush(){
    if(flight||!queued)return;
    flight=queued;
    queued=null;
    worker.postMessage({type:'preview-row',id:flight.id,start,end:flight.end,spacing:spacing.valueAsNumber});
  }
  function request(point,commit=false){
    if(!start||committing||!enabled())return;
    end=point;
    committing=commit;
    queued={id:++serial,end,commit};
    flush();
  }
  function receive(data){
    if(!flight||data.id!==flight.id)return;
    const commit=flight.commit;
    flight=null;
    if(!enabled()){cancel();return;}
    if(queued?.commit){flush();return;}
    remove('crowns');
    if(!data.points.length){
      count.textContent=text(data.failed?'row.error':'row.empty');
      committing=false;
    }else if(commit){
      cancel();
      plant(data.points);
      return;
    }else{
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(data.vertices,3));
      geometry.setIndex(new THREE.BufferAttribute(data.faces,1));
      geometry.computeVertexNormals();
      const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
        color:0x28754a,transparent:true,opacity:.58,depthWrite:false,flatShading:true
      }));
      mesh.name='crowns';mesh.renderOrder=10;
      guide.add(mesh);
      count.textContent=text('row.count',{count:data.points.length});
    }
    flush();
  }
  function begin(point){
    start=point;
    guide.position.set(-point.offsetX,-point.offsetY,0);
    const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(point.x,point.y,point.z)]);
    const anchor=new THREE.Points(geometry,new THREE.PointsMaterial({
      color:0x28583c,size:7,sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true
    }));
    anchor.name='anchor';anchor.renderOrder=11;
    guide.add(anchor);
    cancelButton.hidden=false;
    refreshHint();
    request(start);
  }
  spacing.oninput=()=>{
    label.textContent=spacing.value+' m';
    if(end)request(end);
  };
  cancelButton.onclick=cancel;
  canvas.addEventListener('contextmenu',event=>{
    if(!enabled()&&!start)return;
    event.preventDefault();
    cancel();
  });
  document.addEventListener('keydown',event=>{
    if(start&&event.key==='Escape'&&!document.querySelector('dialog[open]')){
      event.preventDefault();cancel();
    }
  });
  canvas.addEventListener('pointerdown',event=>{
    if(!enabled())return;
    if(event.button===2){cancel();return;}
    if(!event.isPrimary||event.button!==0||committing)return;
    down={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!start||committing||!enabled()||!event.isPrimary)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(!start||!enabled()||committing)return;
      const point=locate(event.clientX,event.clientY);
      if(point)request(point);
    });
  });
  canvas.addEventListener('pointerup',event=>{
    if(down?.id!==event.pointerId)return;
    const click=down;down=null;
    if(!enabled()||committing||event.button!==0)return;
    if(!start&&Math.hypot(click.x-event.clientX,click.y-event.clientY)>8)return;
    const point=locate(event.clientX,event.clientY);
    if(!point)return;
    if(!start)begin(point);
    else request(point,true);
  });
  canvas.addEventListener('pointercancel',()=>{if(start||down)cancel();});
  return {cancel,receive,started:()=>!!start};
}
