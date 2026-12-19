import index from './footprint-index.json' with {type:'json'};
import ad from './footprint-index-ad.json' with {type:'json'};
import pt from './footprint-index-pt.json' with {type:'json'};

const blocks=[...index.blocks,...ad.blocks,...pt.blocks];
export const footprintDate=index.date;
export const footprintDates={ma:index.date,ad:ad.date,pt:pt.date};
export function footprintBlocks([west,south,east,north]){
  return blocks.filter(([,w,s,e,n])=>w<=east*1e6&&e>=west*1e6&&s<=north*1e6&&n>=south*1e6);
}
