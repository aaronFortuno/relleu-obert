import {clipUpper} from './recovery-cut.js';
import {analyzeIslands,selectIslands} from './recovery-islands.js';
import {unzipSync,zipSync,strFromU8} from 'fflate';
import {binarySTL} from './export.js';

// One plate at a time. Never interpret two independent tile origins as one.
const maxBytes=150*1024*1024,maxTriangles=3000000,maxParts=32,maxJson=8*1024*1024;
const stl=name=>/\.stl$/i.test(name);
const metadata=name=>/(?:^|\/)provenance\.json$/i.test(name);
function parsePositions(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const count=bytes.length>=84?view.getUint32(80,true):0;
  if(count&&84+50*count===bytes.length){
    if(count>maxTriangles)throw Error('large');
    const positions=new Float32Array(count*9);
    for(let i=0;i<count;i++)for(let j=0;j<9;j++)
      positions[i*9+j]=view.getFloat32(96+50*i+j*4,true);
    return positions;
  }
  // Reject truncated binary files even if the free-form header starts with "solid".
  if(bytes.length>48*1024*1024||bytes.includes(0))throw Error('invalid');
  const text=strFromU8(bytes);
  if(!/^\s*solid\b/i.test(text)||!/\bendsolid\b/i.test(text))throw Error('invalid');
  const faces=text.match(/\bfacet\s+normal\b/gi)?.length;
  if(!faces||faces>maxTriangles)throw Error('invalid');
  const positions=new Float32Array(faces*9);
  let index=0;
  for(const match of text.matchAll(/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi)){
    for(let i=1;i<=3;i++)positions[index++]=Number(match[i]);
  }
  if(index!==positions.length)throw Error('invalid');
  return positions;
}

export async function readPlate(files){
  if(!files.length||files.length>maxParts+1||files.reduce((n,f)=>n+f.size,0)>maxBytes)throw Error('large');
  let entries=[];
  if(files.some(f=>/\.zip$/i.test(f.name))){
    if(files.length!==1)throw Error('plate');
    let total=0,nested=false,count=0;
    const seen=new Set();
    const zip=unzipSync(new Uint8Array(await files[0].arrayBuffer()),{filter:entry=>{
      const name=entry.name;
      if(/\.zip$/i.test(name))nested=true;
      if(!stl(name)&&!metadata(name))return false;
      if(seen.has(name))throw Error('plate');
      seen.add(name);
      total+=entry.originalSize;
      if(total>maxBytes||++count>maxParts+1)throw Error('large');
      return !metadata(name)||entry.originalSize<=maxJson;
    }});
    if(nested)throw Error('plate');
    entries=Object.entries(zip);
  }else{
    for(const file of files){
      if(!stl(file.name)&&!metadata(file.name))throw Error('invalid');
      if(!metadata(file.name)||file.size<=maxJson)entries.push([file.name,new Uint8Array(await file.arrayBuffer())]);
    }
  }
  const parts=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  let provenance=null,total=0;
  const folders=new Set(),names=new Set();
  for(const [path,bytes] of entries){
    if(metadata(path)){
      try{provenance=JSON.parse(strFromU8(bytes));}catch{/* Geometry is independent of the optional settings. */}
      continue;
    }
    const name=path.split(/[\\/]/).at(-1);
    folders.add(path.slice(0,-name.length));
    if(folders.size>1||names.has(name.toLowerCase()))throw Error('plate');
    names.add(name.toLowerCase());
    const positions=parsePositions(bytes);
    total+=positions.length/9;
    if(total>maxTriangles||parts.length>=maxParts)throw Error('large');
    let bottom=Infinity,top=-Infinity;
    for(let i=0;i<positions.length;i++){
      const d=i%3,value=positions[i];
      if(!Number.isFinite(value)||Math.abs(value)>1e6)throw Error('invalid');
      min[d]=Math.min(min[d],value);
      max[d]=Math.max(max[d],value);
      if(d===2){bottom=Math.min(bottom,value);top=Math.max(top,value);}
    }
    parts.push({name,positions,bottom,top});
  }
  if(!parts.length||max.some((v,i)=>v<=min[i]))throw Error('invalid');
  return {parts,min,max,provenance};
}

// Input and output use millimetres. Keep X/Y in the same frame for ALL
// materials, including those which begin entirely above the cutting plane.
function cutPlate(api,plate,height,percent,progress,collect){
  if(!Number.isFinite(percent)||percent<1||percent>1000)throw Error('range');
  const scale=percent/100,z=plate.min[2]+height/scale;
  if(!Number.isFinite(height)||height<=0||z>=plate.max[2])throw Error('range');
  const label=String(Number(height.toFixed(3)))+'mm';
  let onBed=false;
  for(const [i,part] of plate.parts.entries()){
    if(part.top<=z)continue;
    progress(part.name);
    try{
      const cut=clipUpper(api,part.positions,z,scale);
      if(!cut)continue;
      if(cut.area>0)onBed=true;
      const stem=part.name.slice(0,-4).replace(/[^\p{L}\d._ -]/gu,'_').slice(0,90);
      const name=(i+1)+'-'+stem+'-'+label+'.stl';
      collect(name,i,cut);
    }catch(error){throw Object.assign(Error(error.message==='complex'?'complex':'mesh'),{part:part.name});}
  }
  if(!onBed)throw Error('empty');
  return label;
}

function pack(files,label){
  const names=Object.keys(files);
  return names.length===1?{bytes:files[names[0]],filename:names[0],count:1}:
    {bytes:zipSync(files,{level:1}),filename:'relleu-obert-'+label+'.zip',count:names.length};
}

export function prepareIslands(api,plate,height,percent=100,progress=()=>{}){
  const parts=[];
  const label=cutPlate(api,plate,height,percent,progress,(name,index,cut)=>{
    parts.push({name,index,positions:cut.vertices});
  });
  return {...analyzeIslands(api,parts),label};
}

export function packIslands(analysis,minimum,selection){
  const {parts,kept,removed}=selectIslands(analysis,minimum,selection);
  const files={};
  for(const {name,positions} of parts){
    files[name]=binarySTL({vertices:positions,faces:Uint32Array.from({length:positions.length/3},(_,i)=>i)});
  }
  return {...pack(files,analysis.label+'-'+(selection?'manual':minimum+'mm2')),kept,removed};
}

export function recoverPlate(api,plate,height,percent=100,progress=()=>{},minimum=0){
  if(minimum!==0)return packIslands(prepareIslands(api,plate,height,percent,progress),minimum);
  const files={};
  const label=cutPlate(api,plate,height,percent,progress,(name,index,cut)=>{files[name]=binarySTL(cut);});
  return pack(files,label);
}
