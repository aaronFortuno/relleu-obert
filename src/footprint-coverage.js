import index from './footprint-index.json' with {type:'json'};

export const footprintDate=index.date;
export function footprintBlocks([west,south,east,north]){
  return index.blocks.filter(([,w,s,e,n])=>w<=east*1e6&&e>=west*1e6&&s<=north*1e6&&n>=south*1e6);
}
