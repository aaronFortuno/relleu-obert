// Categories can have more than one part. Replace every part of an affected
// category, including categories which disappeared from the new generation.
export function modelChanges(previous,next,include=[]){
  const changed=new Set(include);
  for(const part of previous.categories)if(!next.categories.includes(part))changed.add(part.id);
  for(const part of next.categories)if(!previous.categories.includes(part))changed.add(part.id);
  return {changedCategories:[...changed],categories:next.categories.filter(part=>changed.has(part.id))};
}
