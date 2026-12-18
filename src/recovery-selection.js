// Island IDs are positions in the sorted cut, not in the original STL.
// Never carry them over to another cutting plane.
export function pieceSelection(limits){
  const overrides=new Int8Array(limits.length).fill(-1);
  const mask=new Uint8Array(limits.length);
  function refresh(minimum){
    for(let i=0;i<limits.length;i++)
      mask[i]=overrides[i]===-1?Number(limits[i].area>=minimum):overrides[i];
    return mask;
  }
  return {
    limits,mask,refresh,
    toggle(i){overrides[i]=1-mask[i];},
    all(value){overrides.fill(value);},
    invert(){for(let i=0;i<mask.length;i++)overrides[i]=1-mask[i];},
    reset(){overrides.fill(-1);}
  };
}
