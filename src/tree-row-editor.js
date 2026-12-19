import * as THREE from 'three';
import {rowLine,treeEdits,treePositionKey} from './tree-row.js';
import {createRowHandles} from './tree-row-handles.js';

// The worker owns the land, road and building masks. Keep only the latest
// pointer position while a preview is in flight, and commit its exact points.
export function createTreeRowEditor({canvas,scene,group,camera,worker,enabled,locate,anchor,state,plant,text,refreshHint}){
  const spacing=document.querySelector('#tree-row-spacing');
  const label=document.querySelector('#tree-row-value');
  const count=document.querySelector('#tree-row-count');
  const cancelButton=document.querySelector('#tree-row-cancel');
  const list=document.querySelector('#tree-row-list');
  const singleButton=document.querySelector('#tree-single');
  const apply=document.querySelector('#tree-row-apply');
  const erase=document.querySelector('#tree-single-remove');
  const handles=createRowHandles({canvas,group,camera,locate,text,move(i,point){
    if(!editing||committing||!enabled())return;
    if(!i)start=point;
    request(i?point:end);
  }});
  const guide=new THREE.Group();
  scene.add(guide);
  let start,end,down,flight,queued,serial=0,frame=0,committing=false;
  let editing,selected,single=false,moving=false,rows=new Map();

  function sync(disabled=false){
    list.disabled=singleButton.disabled=disabled;
    const {strokes,scale}=state();
    rows=treeEdits(strokes,scale).rows;
    const options=[new Option(text('row.new'),'')];
    for(const id of rows.keys())options.push(new Option(text('row.edit',{n:options.length}),String(id)));
    list.replaceChildren(...options);
    list.value=editing?String(editing.id):'';
    list.hidden=single;
    singleButton.setAttribute('aria-pressed',String(single));
    spacing.hidden=label.closest('label').hidden=single;
    refreshHint();
  }

  function remove(name){
    const object=guide.getObjectByName(name);
    if(!object)return;
    object.geometry.dispose();
    object.material.dispose();
    guide.remove(object);
  }
  function cancel(exit=false){
    cancelAnimationFrame(frame);
    frame=0;down=start=end=flight=queued=null;
    committing=false;
    moving=false;
    canvas.style.cursor='';
    handles.reset();
    editing=selected=null;
    list.value='';
    apply.hidden=erase.hidden=true;
    remove('anchor');remove('crowns');
    count.textContent='';
    cancelButton.hidden=true;
    if(exit&&single){single=false;sync();}
    else refreshHint();
  }
  function flush(){
    if(flight||!queued)return;
    flight=queued;
    queued=null;
    worker.postMessage({type:'preview-row',id:flight.id,start,end:flight.end,spacing:spacing.valueAsNumber,
      rowId:editing?.id,excluded:editing?[...editing.excluded]:[],single,
      moving:moving?selected:null,commit:flight.commit});
  }
  function request(point,commit=false){
    if(!start||committing||!enabled())return;
    end=point;
    committing=commit;
    apply.disabled=true;
    queued={id:++serial,end,commit};
    flush();
  }
  function receive(data){
    if(!flight||data.id!==flight.id)return;
    const commit=flight.commit;
    flight=null;
    if(!enabled()){cancel();return;}
    if(queued){flush();return;}
    remove('crowns');
    if(!data.points.length){
      if(moving){
        if(commit)cancel();
        else handles.drag(null);
        count.textContent=text('row.invalidMove');
        return;
      }
      count.textContent=text(data.failed?'row.error':single?'row.invalid':'row.empty');
      if(single)start=end=null;
      committing=false;
    }else if(commit){
      const line={x:start.x,y:start.y,endX:end.x,endY:end.y,spacing:spacing.valueAsNumber};
      const id=editing?.id;
      const source=moving?selected:null;
      cancel();
      if(single){
        const {x,y,radius,crown}=data.points[0];
        const point={x,y,radius,mode:'single'};
        plant(source?[source,{...point,crown}]:[point]);
      }else plant(data.points.map(p=>({...p,mode:'row',line})),id);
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
      if(moving)handles.drag({...end,z:data.vertices[2]});
      count.textContent=moving?text('row.drop'):text('row.count',{count:data.points.length});
      apply.disabled=false;
    }
    flush();
  }
  function mark(point){
    guide.position.set(-point.offsetX,-point.offsetY,0);
    const geometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(point.x,point.y,point.z)]);
    const anchor=new THREE.Points(geometry,new THREE.PointsMaterial({
      color:0x28583c,size:7,sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true
    }));
    anchor.name='anchor';anchor.renderOrder=11;
    guide.add(anchor);
    cancelButton.hidden=false;
  }
  function begin(point){
    start=point;
    mark(point);
    refreshHint();
    request(start);
  }
  function edit(row){
    cancel();
    if(!row||!enabled())return;
    editing=row;
    list.value=String(row.id);
    const line=rowLine(row,state().scale);
    start=anchor(line.x,line.y);
    end=anchor(line.endX,line.endY);
    spacing.value=line.spacing;
    label.textContent=spacing.value+' m';
    guide.position.set(-start.offsetX,-start.offsetY,0);
    handles.show(row.points.filter(p=>!row.excluded.has(p.slot)));
    apply.hidden=cancelButton.hidden=false;
    refreshHint();
    request(end);
  }
  function choose(tree){
    const key=treePositionKey(tree.x,tree.y);
    const {strokes,scale}=state();
    const last=treeEdits(strokes,scale).active.findLast(p=>
      p.mode==='erase'?Math.hypot(p.x-tree.x,p.y-tree.y)<=p.radius:
      p.mode!=='add'&&treePositionKey(p.x,p.y)===key);
    const member=last?.mode==='row'?last:null;
    if(!single){
      if(!member)return false;
      edit(rows.get(member.rowId??member.gesture));
      return true;
    }
    cancel();
    selected={mode:'remove-tree',x:tree.x,y:tree.y,radius:1};
    if(member?.rowId!=null)Object.assign(selected,{rowId:member.rowId,slot:member.slot});
    handles.select({...anchor(tree.x,tree.y),z:tree.z});
    cancelButton.hidden=false;
    count.textContent=text('row.selected');
    erase.hidden=false;
    refreshHint();
    return true;
  }
  function moveTree(event,commit){
    const point=locate(event.clientX,event.clientY);
    if(!point){
      if(commit)cancel();
      else{
        flight=queued=null;
        remove('crowns');
        handles.drag(null);
      }
      count.textContent=text('row.invalidMove');
      return;
    }
    guide.position.set(-point.offsetX,-point.offsetY,0);
    start=point;
    request(point,commit);
  }
  singleButton.onclick=()=>{cancel();single=!single;sync();};
  list.onchange=()=>edit(list.value?rows.get(Number(list.value)):null);
  apply.onclick=()=>{if(editing)request(end,true);};
  erase.onclick=()=>{
    if(!selected||!enabled())return;
    const removal=selected;
    cancel();plant([removal]);
  };
  spacing.oninput=()=>{
    label.textContent=spacing.value+' m';
    if(end)request(end);
  };
  cancelButton.onclick=()=>cancel();
  canvas.addEventListener('contextmenu',event=>{
    if(!enabled()&&!start)return;
    event.preventDefault();
    cancel();
  });
  document.addEventListener('keydown',event=>{
    if((start||selected||single)&&event.key==='Escape'&&!document.querySelector('dialog[open]')){
      event.preventDefault();cancel(!selected);
    }
  });
  canvas.addEventListener('pointerdown',event=>{
    if(!enabled())return;
    if(event.button===2){cancel();return;}
    if(!event.isPrimary||event.button!==0||committing)return;
    let tree=false;
    if(single){
      const hit=handles.pick(event.clientX,event.clientY);
      tree=hit?choose(hit):handles.onMarker(event.clientX,event.clientY);
    }
    down={id:event.pointerId,x:event.clientX,y:event.clientY,tree};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(down?.tree&&down.id===event.pointerId&&enabled()&&!committing){
      if(!moving){
        if(Math.hypot(down.x-event.clientX,down.y-event.clientY)<4)return;
        moving=true;
        erase.hidden=true;
        canvas.style.cursor='grabbing';
        handles.mask([selected]);
        refreshHint();
      }
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{if(moving&&!committing&&enabled())moveTree(event,false);});
      return;
    }
    if(!start||editing||single||committing||!enabled()||!event.isPrimary)return;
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
    if(!enabled()||editing||committing||event.button!==0)return;
    if(click.tree){
      cancelAnimationFrame(frame);
      if(moving)moveTree(event,true);
      return;
    }
    if(!start&&Math.hypot(click.x-event.clientX,click.y-event.clientY)>8)return;
    if(!start&&!single){
      const tree=handles.pick(event.clientX,event.clientY);
      if(tree&&choose(tree))return;
    }
    const point=locate(event.clientX,event.clientY);
    if(!point)return;
    if(single){
      cancel();
      start=point;
      request(point,true);
    }else if(!start)begin(point);
    else request(point,true);
  });
  canvas.addEventListener('pointercancel',()=>{if(start||down)cancel();});
  canvas.addEventListener('lostpointercapture',event=>{if(down?.id===event.pointerId)cancel();});
  return {cancel,receive,sync,started:()=>!!start||!!selected,
    hint:()=>moving?'row.cancelMove':selected?'row.drag':single?'row.place':editing?'row.move':null,
    render:()=>{if(editing||selected)handles.render(start,end);}};
}
