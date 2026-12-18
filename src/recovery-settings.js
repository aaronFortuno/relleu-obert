import {projectLink} from './project-link.js';
import {defaultAssignments} from './materials.js';
import {DEFAULT_BASE_THICKNESS_MM} from './print-settings.js';
import {MAX_PRINT_TILE_MM} from './selection.js';

// Older exports recorded mesh resolution rather than the detail selector.
const detailByResolution={36:24,64:36,96:56};
const reliefDetailByResolution={240:24,384:36,540:56};

// A raw STL has no reliable geographic reference. Only offer the link when
// the original, unrotated crop and its orientation survive in the metadata.
// The target address always comes from the app, never from an imported file.
export function recoveryLink(address,provenance){
  try{
    const {options,materials,buildingSource,printCuts:cuts={}}=provenance;
    const {selectionPose:pose,widthMM,heightMM,resolution,pureRelief}=options;
    if(!pose||!Number.isFinite(widthMM)||!Number.isFinite(heightMM)||
      !Number.isInteger(resolution)||!Number.isInteger(materials.requested))return null;
    const detail=(pureRelief?reliefDetailByResolution:detailByResolution)[resolution];
    if(!detail)return null;
    const palette={count:materials.requested,assignments:materials.assignments};
    const split=(cuts.columns?.length??Math.ceil(widthMM/MAX_PRINT_TILE_MM))*
      (cuts.rows?.length??Math.ceil(heightMM/MAX_PRINT_TILE_MM))>1;
    // Fit the rotated selection to a compact map. The model's actual scale
    // is set by pose.widthM / widthMM independently of this display zoom.
    const span=Math.hypot(pose.widthM,pose.heightM);
    const mapZoom=Math.max(4,Math.min(18,Math.log2(150*156543.033928*Math.cos(pose.center[0]*Math.PI/180)/span)));
    // projectLink validates and allowlists settings. It strips drawings, local
    // names, routes and other private details even from untrusted metadata.
    return projectLink(address,{
      sizePreset:`${widthMM/10}x${heightMM/10}`,pureRelief,pose,mapZoom,
      materials:pureRelief?{count:4,assignments:defaultAssignments(4)}:palette,
      ...(pureRelief?{reliefMaterials:palette}:{}),
      options:{...options,detail,split,exportFormat:'stl',brushRadius:5,buildingSource:pureRelief?'osm':buildingSource},
      print:{baseThickness:options.baseThickness??DEFAULT_BASE_THICKNESS_MM,cuts}
    });
  }catch{
    // A missing or unreadable sidecar must never prevent cutting the STL.
    return null;
  }
}
