export const WATERWAY_DETAILS=['all','permanent','rivers'];
export const validWaterwayDetail=value=>WATERWAY_DETAILS.includes(value);

const knownKinds=new Set(['river','canal','stream','brook','ditch','drain','waterfall','rapids',
  'lake','reservoir','pond','basin','swimming_pool','lagoon','sea','ocean']);
const normalized=value=>typeof value==='string'?value.trim().toLowerCase():value;
const properties=feature=>feature?.properties??{};
const kind=feature=>{
  const p=properties(feature);
  return [p.waterway,p.class,p.subclass,p.water].map(normalized).find(value=>knownKinds.has(value));
};
const intermittent=feature=>[true,1,'yes','true','1'].includes(normalized(properties(feature).intermittent));
const validate=detail=>{if(!validWaterwayDetail(detail))throw Error('La selecció dels cursos d’aigua no és vàlida.');};

// Classes describe the source's cartography, not a measured flow or importance.
// Missing intermittency is not evidence that a course is intermittent.
export function filterWaterwayLines(features,detail='all'){
  validate(detail);
  if(detail==='all')return features.slice();
  if(detail==='permanent')return features.filter(feature=>!intermittent(feature));
  return features.filter(feature=>['river','canal'].includes(kind(feature)));
}

export function filterWaterwayAreas(features,detail='all'){
  validate(detail);
  if(detail==='all')return features.slice();
  if(detail==='permanent')return features.filter(feature=>!intermittent(feature));
  // An upstream source may already have selected flowing-water polygons but
  // omitted their tags. Keep that real footprint instead of inventing a class.
  return features.filter(feature=>kind(feature)===undefined||['river','canal'].includes(kind(feature)));
}
