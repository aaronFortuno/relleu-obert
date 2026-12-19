import areas from './building-areas.json' with {type:'json'};
import {footprintBlocks} from './footprint-coverage.js';

// Simplified Natural Earth polygons are only a routing hint. No location lookup
// is sent to a third party while panning. Coordinates use 1/10000 of a degree.
function inside(ring,x,y){
  let hit=false;
  for(let i=2;i<ring.length;i+=2){
    const x0=ring[i-2],x1=ring[i],y0=ring[i-1],y1=ring[i+1];
    if((y0>y)!==(y1>y)&&x<(x1-x0)*(y-y0)/(y1-y0)+x0)hit=!hit;
  }
  return hit;
}
function covers(code,lon,lat){
  const x=lon*1e4,y=lat*1e4;
  return areas[code].some(([[w,s,e,n],[outer,...holes]])=>
    x>=w&&x<=e&&y>=s&&y<=n&&inside(outer,x,y)&&!holes.some(h=>inside(h,x,y)));
}
const countries=['AND','FRA','ESP','PRT','MAR'];
function territory([w,s,e,n]){
  // Coastal models can have the centre offshore. Prefer the centre, then
  // a land sample of the same crop if it is entirely outside all masks.
  for(const [x,y] of [[(w+e)/2,(s+n)/2],[w,s],[e,n],[w,n],[e,s]]){
    const country=countries.find(c=>covers(c,x,y));
    if(country)return {country,x,y};
  }
  return {};
}
export function buildingSources(bbox){
  const [w,s,e,n]=bbox,{country,x,y}=territory(bbox),choices=[];
  if(country==='ESP'){
    if(covers('CAT',x,y))choices.push('icgc');
    const area=(e-w)*(n-s)*111320**2*Math.cos((n+s)*Math.PI/360);
    if(!covers('FOR',x,y)&&w>=-9.6&&e<=4.5&&s>=35.7&&n<=43.9&&area<=16e6)choices.push('catastre');
  }
  if(country==='FRA')choices.push('ignfr');
  if(country==='AND'&&w<1.738&&e>1.437&&s<42.636&&n>42.429)choices.push('andorra');
  if(country==='PRT'&&x>=-9.237332&&x<=-9.078206&&y>=38.663825&&y<=38.841102)choices.push('lisboa');
  const prefix=({AND:'ad',PRT:'pt',MAR:'ma'})[country];
  if(prefix&&footprintBlocks(bbox).some(([id])=>id.startsWith(prefix+'-')))choices.push('microsoft');
  return [...choices,'osm','osm3d'];
}
export const defaultBuildingSource=bbox=>buildingSources(bbox)[0];
