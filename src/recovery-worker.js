import Module from 'manifold-3d';
import wasmURL from 'manifold-3d/manifold.wasm?url';
import {readPlate,recoverPlate} from './print-recovery.js';
import {readLayers} from './recovery-layers.js';

let plate,api;
self.onmessage=async({data})=>{
  try{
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
    const result=recoverPlate(api,plate,data.height,data.scale,
      name=>self.postMessage({type:'progress',name}));
    self.postMessage({type:'ready',...result},[result.bytes.buffer]);
  }catch(error){
    self.postMessage({type:'error',key:error.message,part:error.part});
  }
};
