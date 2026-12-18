import {zipSync,strToU8} from 'fflate';
import {binarySTL} from './export.js';

const pitch=15, clearance=3;
function plate(items){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const {part:{vertices:v},x,y} of items)for(let i=0;i<v.length;i+=3){
    x0=Math.min(x0,x+v[i]);x1=Math.max(x1,x+v[i]);
    y0=Math.min(y0,y+v[i+1]);y1=Math.max(y1,y+v[i+1]);
  }
  for(const item of items){item.x-=x0;item.y-=y0;}
  return {items,width:x1-x0,height:y1-y0};
}

function addKeys(items,part,count,columns,cx,cy){
  const rows=Math.ceil(count/columns);
  for(let i=0;i<count;i++){
    const row=Math.floor(i/columns),n=Math.min(columns,count-row*columns);
    items.push({part,x:cx+(i%columns-(n-1)/2)*pitch,y:cy+(row-(rows-1)/2)*pitch});
  }
}

// Cut the usable opening down to the tile in its own coordinates. Reserve
// the whole top strip occupied by the 30 mm hanger reinforcements, even if
// only one side of the opening has a screw.
function freeWindow(plan,{x,y,width,height}){
  const [w,h]=plan.outer;
  const lip=plan.rim+plan.gap+plan.ledge;
  const top=plan.hangers.length?Math.max(lip,30):lip;
  return {
    x0:Math.max(0,lip-x),x1:Math.min(width,w-lip-x),
    y0:Math.max(0,lip-y),y1:Math.min(height,h-top-y),
  };
}

function fillWindow(items,{x0,x1,y0,y1},insert,left){
  const nx=Math.floor((x1-x0-clearance)/pitch),ny=Math.floor((y1-y0-clearance)/pitch);
  if(nx<1||ny<1||!left)return left;
  const count=Math.min(left,nx*ny);
  addKeys(items,insert,count,nx,(x0+x1)/2,(y0+y1)/2);
  return left-count;
}

export function packFramePlates({plan,pieces,insert,joins,keys}){
  const {bed,display,width,height,ledge}=plan;
  let left=joins.length;
  const plates=[];
  if(display){
    const {width:w,height:h}=pieces[0];
    const nx=Math.floor((bed+clearance+1e-6)/(w+clearance));
    const ny=Math.floor((bed+clearance+1e-6)/(h+clearance));
    // The opening is measured from the model, not the outside of the rim.
    const kx=Math.floor((width-2*ledge-clearance)/pitch);
    const ky=Math.floor((height-2*ledge-clearance)/pitch);
    let items=[];
    pieces.forEach(({part},i)=>{
      const j=i%(nx*ny),x=j%nx*(w+clearance),y=Math.floor(j/nx)*(h+clearance);
      items.push({part,x,y});
      const count=Math.min(kx*ky,Math.ceil(left/(pieces.length-i)));
      addKeys(items,insert,count,kx,x+w/2,y+h/2);
      left-=count;
      if(j===nx*ny-1||i===pieces.length-1){plates.push(plate(items));items=[];}
    });
  }else{
    // Keep the frame first and in assembly order: the diagram and file
    // names use its plate number. The four tabs are one prearranged STL.
    let tabs=keys&&plate([{part:keys,x:0,y:0}]);
    for(const tile of pieces){
      const items=[{part:tile.part,x:0,y:0}];
      if(plan.backing==='open'){
        const area=freeWindow(plan,tile);
        if(tabs&&area.x1-area.x0>=tabs.width+2*clearance&&area.y1-area.y0>=tabs.height+2*clearance){
          const tab=tabs.items[0];
          tab.x+=area.x0+clearance;tab.y+=area.y0+clearance;
          items.push(tab);
          area.x0+=tabs.width+clearance;
          tabs=null;
        }
        left=fillWindow(items,area,insert,left);
      }
      plates.push(plate(items));
    }
    // No opening (solid back), or one too small for the tab set. Use the
    // unused strip alongside the tabs before allocating another plate.
    if(tabs){
      left=fillWindow(tabs.items,{x0:tabs.width,x1:bed,y0:0,y1:bed},insert,left);
      plates.push(plate(tabs.items));
    }
  }
  const n=Math.floor(bed/pitch);
  while(left){
    const items=[],count=Math.min(left,n*n);
    addKeys(items,insert,count,n,0,0);
    plates.push(plate(items));left-=count;
  }
  for(const [i,p] of plates.entries()){
    if(Math.max(p.width,p.height)>bed+1e-4)throw new RangeError('splitError');
    p.name=String(i+1).padStart(2,'0')+'-'+p.items[0].part.id+'.stl';
  }
  return plates;
}

export function platePart({items}){
  const vertices=new Float32Array(items.reduce((n,i)=>n+i.part.vertices.length,0));
  const faces=new Uint32Array(items.reduce((n,i)=>n+i.part.faces.length,0));
  let a=0,b=0;
  for(const {part,x,y} of items){
    for(const index of part.faces)faces[b++]=index+a/3;
    const v=part.vertices;
    for(let i=0;i<v.length;i+=3){vertices[a++]=v[i]+x;vertices[a++]=v[i+1]+y;vertices[a++]=v[i+2];}
  }
  return {vertices,faces};
}

// Look at the back with the upper rail at the top. Labels identify the STL
// numbers for the wall pieces. All display trays are interchangeable.
function assembly({pieces,plan,joins}){
  const [w,h]=plan.outer;
  const lip=plan.rim+plan.gap+plan.ledge;
  const opening=(x,y,a,b)=>`<rect x="${x+lip}" y="${y+lip}" width="${a-2*lip}" height="${b-2*lip}" fill="white"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${w+8} ${h+8}" width="960" height="${960*(h+8)/(w+8)}">
  <rect x="0" y="0" width="${w}" height="${h}" fill="#cadccf"/>
  ${!plan.display&&plan.backing==='open'?opening(0,0,w,h):''}
  ${pieces.map(({x,y,width:a,height:b,row,col},i)=>{
    const l=w-x-a,t=h-y-b;
    const cx=plan.backing==='solid'||plan.display?l+a/2:col===1?l+lip/2:col===plan.cols?l+a-lip/2:l+a/2;
    const cy=plan.backing==='solid'||plan.display?t+b/2:row===1?t+lip/2:row===plan.rows?t+b-lip/2:t+b/2;
    return `<rect x="${l}" y="${t}" width="${a}" height="${b}" stroke="#41694d" stroke-width=".6" stroke-dasharray="3 2" fill="none"/>
      ${plan.display?opening(l,t,a,b):''}
      <text x="${cx}" y="${cy}" fill="#25402d" font-family="sans-serif" font-size="7" text-anchor="middle" dominant-baseline="middle">${plan.display?'F'+row+' C'+col:String(i+1).padStart(2,'0')}</text>`;
  }).join('')}
  ${joins.map(({x,y,axis})=>`<path transform="translate(${w-x} ${h-y}) rotate(${axis==='y'?90:0})" d="M-6 -6L0 -3.3 6 -6V6L0 3.3 -6 6Z" fill="#b86633"/>`).join('')}
</svg>`;
}

export function frameArchive(kit,t){
  const {plan:p,plates,pieces,joins,insert}=kit;
  const mm=values=>values.map(v=>+v.toFixed(2)).join(' × ')+' mm';
  const lines=['Relleu Obert · '+(p.display?t.display:t.wall),
    t.measurements+' · '+mm(p.outer),t.cell+' · '+mm([p.width,p.height]),
    t.bed+' · '+mm([p.bed]),t.plates+' · '+plates.length,
    (p.display?t.trays:t.modules)+' · '+pieces.length,t.joints+' · '+joins.length,
    t.keyGap+' · '+mm([p.keyGap]),
    p.hangers.length===2?t.spacing+' · '+mm([p.width/2]):'',
    '',t.printOnce,joins.length?t.keyHint:'', '',t.kit];
  const files={};
  for(const plate of plates){
    const n=plate.items.filter(i=>i.part===insert).length;
    const label=[p.display&&plate.items.length>n?t.trays+' × '+(plate.items.length-n):'',
      plate.items.some(i=>i.part===kit.keys)?t.tabsFile+' × 4':'',n?t.joints+' × '+n:''].filter(Boolean).join(' · ');
    lines.push([plate.name,mm([plate.width,plate.height]),label].filter(Boolean).join(' · '));
    files[plate.name]=binarySTL(platePart(plate));
  }
  if(p.display){
    files['extra/clau.stl']=binarySTL(insert);
    lines.push('','extra/clau.stl · '+t.spare);
  }
  lines.push('',t.layout+' · muntatge.svg',t.rearHint,p.display?t.displayHint:t.splitHint);
  if(!p.display)lines.push(kit.keys?t.tabsHint:t.glueHint,p.hangers.length?t.holeHint:'',t.safety);
  files['muntatge.svg']=strToU8(assembly(kit));
  files['README.txt']=strToU8(lines.join('\n')+'\n');
  return zipSync(files,{level:6});
}
