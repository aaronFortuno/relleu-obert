import {Unzip,UnzipInflate} from 'fflate';

const MiB=1024*1024;
export const isLayerFile=name=>/\.(?:gcode|3mf)$/i.test(name);
const invalid=()=>{throw Error('invalidLayers');};

// Read slicer comments only. Z moves can be hops, wipes, purges or homing.
// LAYER_HEIGHT can also change many times between two actual layer changes.
function layerReader(name){
  const decoder=new TextDecoder(),heights=[];
  let tail='',pending=false,total,ordinal,markers=0,numbered=0;
  function expectTotal(value){
    const count=Number(value);
    if(!Number.isSafeInteger(count)||count<=0||count>100000||total&&total!==count)invalid();
    total=count;
  }
  function line(raw){
    const s=raw.trim();
    if(!s.startsWith(';'))return;
    const comment=s.slice(1).trim();
    if(/^(?:CHANGE_LAYER|LAYER_CHANGE|LAYER CHANGE)$/i.test(comment)){
      if(pending)invalid();
      pending=true;markers++;ordinal=null;
      return;
    }
    const count=comment.match(/^total layer number\s*:\s*(\d+)$/i);
    if(count){expectTotal(count[1]);return;}
    const num=comment.match(/^layer num\/total_layer_count\s*:\s*(\d+)\s*\/\s*(\d+)$/i);
    if(num){
      expectTotal(num[2]);
      if(!markers||ordinal!=null||Number(num[1])!==markers)invalid();
      ordinal=markers;numbered++;return;
    }
    if(/^raft_layers\s*=\s*[1-9]|^print_sequence\s*=\s*by object|^complete_objects\s*=\s*1/i.test(comment))
      throw Error('unsupportedLayers');
    const offset=comment.match(/^z_offset\s*=\s*(.+)$/i);
    if(offset&&Number(offset[1])!==0)throw Error('unsupportedLayers');
    if(!pending)return;
    const z=comment.match(/^(?:Z_HEIGHT|Z)\s*:\s*(\d*\.?\d+)\s*$/i);
    if(!z)return;
    const value=Number(z[1]);
    if(!Number.isFinite(value)||value<=(heights.at(-1)??0)||value>10000||heights.length>=100000)invalid();
    heights.push(value);pending=false;
  }
  return (bytes,last)=>{
    const text=tail+decoder.decode(bytes,{stream:!last});
    let start=0;
    for(let i=text.indexOf('\n');i!==-1;i=text.indexOf('\n',start)){
      if(text[start]===';'||text[start]===' '||text[start]==='\t')line(text.slice(start,i));
      start=i+1;
    }
    tail=text.slice(start);
    if(tail.length>MiB)invalid();
    if(!last)return;
    line(tail);
    if(pending||heights.length<2||markers!==heights.length||
      total&&total!==markers||numbered&&numbered!==markers)invalid();
    return {name,heights};
  };
}

export async function readLayers(file){
  if(!file?.size||file.size>1024*MiB||!isLayerFile(file.name))invalid();
  const plates=[];
  let expanded=0;
  function reader(name){
    if(plates.length>=32)invalid();
    const read=layerReader(name);
    return (bytes,last)=>{
      expanded+=bytes.length;
      if(expanded>1024*MiB)invalid();
      const result=read(bytes,last);
      if(result)plates.push(result);
    };
  }
  const archived=/\.3mf$/i.test(file.name);
  const names=new Set();
  const zip=archived&&new Unzip(entry=>{
    if(!/\.gcode$/i.test(entry.name))return;
    const name=entry.name.split(/[\\/]/).at(-1);
    if(names.has(name)||entry.originalSize>1024*MiB)invalid();
    names.add(name);
    const read=reader(name);
    entry.ondata=(err,bytes,last)=>{
      if(err)invalid();
      read(bytes,last);
    };
    entry.start();
  });
  if(zip)zip.register(UnzipInflate);
  const read=archived?null:reader(file.name);
  // Fixed chunks bound memory even for large multi-colour jobs.
  const input=file.stream().getReader();
  try{
    while(true){
      const {value,done}=await input.read();
      if(done)break;
      for(let i=0;i<value.length;i+=65536){
        const chunk=value.subarray(i,i+65536);
        if(archived)zip.push(chunk,false);else read(chunk,false);
      }
    }
    if(archived)zip.push(new Uint8Array(),true);else read(new Uint8Array(),true);
  }finally{await input.cancel();}
  if(!plates.length||archived&&plates.length!==names.size)invalid();
  return plates;
}

export function layerHeight(plate,number){
  if(!plate||!Number.isInteger(number)||number<1||number>=plate.heights.length)return null;
  return plate.heights[number-1];
}

export function matchesPlateHeight(plate,modelHeight){
  const z=plate.heights;
  // A slicer rounds the last layer. A bigger mismatch can indicate a different
  // scale, wrong plate, missing material or an extra support base.
  return Math.abs(modelHeight-z.at(-1))<=Math.max(.05,z.at(-1)-z.at(-2))+.001;
}
