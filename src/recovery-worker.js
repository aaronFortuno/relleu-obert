import Module from 'manifold-3d';
import wasmURL from 'manifold-3d/manifold.wasm?url';
import {readPlate,recoverPlate,prepareIslands,packIslands} from './print-recovery.js';
import {selectIslands} from './recovery-islands.js';
import {readLayers} from './recovery-layers.js';

let plate,api,analysis;
self.onmessage=async({data})=>{
  try{
    if(data.clearIslands){analysis=null;return;}
    if(data.gcode){
      try{
        const layers=await readLayers(data.gcode);
        self.postMessage({type:'layers',layers});
      }catch(error){
        self.postMessage({type:'error',key:error.message==='unsupportedLayers'?'unsupportedLayers':'invalidLayers'});
      }
      return;
    }
    if(data.files){
      const loaded=await readPlate(data.files);
      // The worker retains the original positions for repeat cuts. The viewer
      // receives its own buffers and never edits the source mesh.
      self.postMessage({type:'loaded',plate:loaded});
      plate=loaded;
      return;
    }
    if(!api){
      api=await Module({locateFile:()=>wasmURL});
      api.setup();
    }
    const progress=name=>self.postMessage({type:'progress',name});
    const grouped=data.minimum>0||data.manual;
    if(grouped){
      if(analysis?.height!==data.height||analysis?.scale!==data.scale){
        analysis=null;
        analysis=prepareIslands(api,plate,data.height,data.scale,progress);
        analysis.height=data.height;analysis.scale=data.scale;
      }
      if(data.preview){
        if(data.manual){
          const parts=analysis.packed.map(({index,positions})=>({index,positions:positions.slice()}));
          self.postMessage({type:'manual',parts,limits:analysis.limits},parts.map(p=>p.positions.buffer));
          return;
        }
        const {parts,kept,removed}=selectIslands(analysis,data.minimum);
        const visible=parts.map(({index,positions})=>({index,positions:positions.slice()}));
        self.postMessage({type:'islands',parts:visible,kept,removed},visible.map(p=>p.positions.buffer));
        return;
      }
    }
    if(data.manual&&!data.selection)throw Error('noIslands');
    const result=grouped?packIslands(analysis,data.minimum,data.selection):
      recoverPlate(api,plate,data.height,data.scale,progress);
    self.postMessage({type:'ready',...result},[result.bytes.buffer]);
  }catch(error){
    self.postMessage({type:'error',key:error.message,part:error.part,preview:data.preview});
  }
};
