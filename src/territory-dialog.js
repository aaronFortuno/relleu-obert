// The map, search and scale inputs stay live. Put them back at their exact
// positions on close, even if the sidebar changed layout during the visit.
export function initTerritoryDialog(placeMap,{cancelPlaceSearch,refresh}){
  const dialog=document.querySelector('#territory-dialog');
  const open=document.querySelector('#expand-map');
  const location=document.querySelector('#place-location');
  const map=document.querySelector('#place-map');
  const slots=[
    ['#territory-search','#search-form'],
    ['#territory-map','#place-map'],
    ['#territory-caption','#selection-info'],
    ['#territory-scale','label[for=model-scale]','#model-scale','#scale-ticks','#scale-info']
  ];
  const moved=new Map();
  open.onclick=()=>{
    if(dialog.open||moved.size)return;
    cancelPlaceSearch();
    location.style.height=location.getBoundingClientRect().height+'px';
    for(const [target,...selectors] of slots){
      const host=dialog.querySelector(target);
      for(const selector of selectors){
        const control=document.querySelector(selector);
        const bookmark=document.createComment(selector);
        control.before(bookmark);
        moved.set(control,bookmark);
        host.append(control);
      }
    }
    // Focus the map for keyboard navigation without raising a phone keyboard.
    map.setAttribute('autofocus','');
    dialog.showModal();
    map.removeAttribute('autofocus');
    placeMap.setExpanded(true);
  };
  dialog.addEventListener('close',()=>{
    cancelPlaceSearch();
    for(const [control,bookmark] of moved)bookmark.replaceWith(control);
    moved.clear();
    location.style.removeProperty('height');
    placeMap.setExpanded(false);
    open.focus({preventScroll:true});
    refresh();
  });
}
