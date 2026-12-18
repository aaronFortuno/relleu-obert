import * as T from 'three';

// Each material is packed in the same island order. Group consecutive
// triangle ranges by state so hundreds of islands can share a draw call.
export function piecePicker(canvas,camera,filtered,draw,onToggle,onHover){
  const red=new T.MeshBasicMaterial({color:0xb54337,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide});
  const highlight=new T.MeshStandardMaterial({color:0xffba57,side:T.DoubleSide,flatShading:true});
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  let limits,selection,showRemoved,hover=-1,press,frame;
  function paint(){
    if(!limits||!selection)return;
    for(const [k,obj] of filtered.children.entries()){
      const g=obj.geometry;
      g.clearGroups();
      let start=0;
      for(let i=0;i<limits.length;i++){
        const end=limits[i].ends[k]/3;
        if(end===start)continue;
        if(selection[i]||showRemoved){
          const material=i===hover?2:selection[i]?0:1;
          const prev=g.groups.at(-1);
          if(prev&&prev.materialIndex===material&&prev.start+prev.count===start)prev.count+=end-start;
          else g.addGroup(start,end-start,material);
        }
        start=end;
      }
    }
    draw();
  }
  function focus(index){
    if(hover===index)return;
    hover=index;
    canvas.style.cursor=index>=0?'pointer':'';
    onHover(index);
    paint();
  }
  function pick(x,y){
    const box=canvas.getBoundingClientRect();
    pointer.set((x-box.left)*2/box.width-1,1-(y-box.top)*2/box.height);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(filtered.children,false)[0];
    if(!hit)return -1;
    const k=filtered.children.indexOf(hit.object),offset=hit.faceIndex*9;
    return limits.findIndex(l=>l.ends[k]>offset);
  }
  function leave(){
    cancelAnimationFrame(frame);
    focus(-1);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!limits)return;
    leave();
    press=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!limits)return;
    if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>5)press=null;
    if(e.buttons||e.pointerType==='touch')return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{if(limits)focus(pick(e.clientX,e.clientY));});
  });
  canvas.addEventListener('pointerup',e=>{
    const tap=press;press=null;
    if(!limits||tap?.id!==e.pointerId||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>5)return;
    const id=pick(e.clientX,e.clientY);
    if(id>=0)onToggle(id);
  });
  canvas.addEventListener('pointercancel',()=>{press=null;leave();});
  canvas.addEventListener('pointerleave',leave);
  canvas.addEventListener('wheel',leave,{passive:true});
  return {
    set(next){
      limits=next;selection=null;press=null;
      leave();
      if(limits)for(const obj of filtered.children)obj.material=[obj.material,red,highlight];
    },
    update(mask,show){
      selection=mask;showRemoved=show;
      if(hover>=0){hover=-1;canvas.style.cursor='';onHover(-1);}
      paint();
    },
    focus
  };
}
