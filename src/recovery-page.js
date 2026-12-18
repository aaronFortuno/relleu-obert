import {recoveryView} from './recovery-view.js';
import {recoveryLink} from './recovery-settings.js';
import {recoveryText} from './locales/recovery.js';
import {isLayerFile,layerHeight,matchesPlateHeight} from './recovery-layers.js';
import {pieceSelection} from './recovery-selection.js';

const $=id=>document.getElementById(id);
let locale=new URLSearchParams(location.search).get('lang');
if(!locale)try{locale=localStorage.getItem('relleu-obert-locale');}catch{}
if(!['ca','es','gl','eu','en'].includes(locale))locale='ca';
const t=recoveryText(locale);
document.documentElement.lang=locale;
document.title=t.title+' · Relleu Obert';
document.querySelectorAll('[data-t]').forEach(node=>{node.textContent=t[node.dataset.t];});
$('slider').setAttribute('aria-label',t.height);
const format=new Intl.NumberFormat(locale,{maximumFractionDigits:2});
const mm=value=>format.format(value)+' mm';
const angles=document.querySelectorAll('[data-angle]');
let worker,plate,view,busy=false;
let filterTimer,filtered=false;
let choice;
$('piece').setAttribute('aria-label',t.piece);
function cutOptions(){
  return {height:$('height').valueAsNumber,scale:$('scale').valueAsNumber,
    minimum:$('filter').checked?$('minimum').valueAsNumber:0,
    manual:$('manual').checked,selection:choice?.mask};
}
function canDownload(){
  return valid()&&validFilter()&&(!$('filter').checked&&!$('manual').checked||filtered);
}
function validFilter(){
  return !$('filter').checked||$('minimum').value!==''&&$('minimum').validity.valid;
}
function pieceLabel(i){
  return t.piece+' '+(i+1)+' · '+format.format(choice.limits[i].area)+' mm²';
}
function hoverPiece(i){
  $('caption').classList.toggle('picking',!!choice);
  $('caption').textContent=!choice?t.caption:i<0?t.pickHint:
    pieceLabel(i)+' · '+(choice.mask[i]?t.discard:t.retain);
}
function describePiece(){
  const i=$('piece').selectedIndex;
  $('toggle-piece').textContent=choice.mask[i]?t.discard:t.retain;
}
function refreshSelection(){
  if(!validFilter())return;
  const {limits}=choice,mask=choice.refresh(cutOptions().minimum);
  let max=0,kept=0;
  const materials=new Set();
  for(let i=0;i<limits.length;i++){
    if(!mask[i])continue;
    kept++;
    max=Math.max(max,limits[i].top);
    limits[i].ends.forEach((end,k)=>{if(end>(limits[i-1]?.ends[k]??0))materials.add(k);});
  }
  view.picker.update(mask,$('show-removed').checked);
  describePiece();hoverPiece(-1);
  $('outer').textContent=max?mm(max):'—';
  $('materials').textContent=materials.size;
  $('filter-count').textContent=t.filtered.replace('{kept}',kept).replace('{removed}',limits.length-kept);
  $('status-line').textContent=kept?'':t.selectOne;
  $('error').textContent='';
  filtered=kept>0;
  $('download').disabled=busy||!canDownload();
}
function togglePiece(i){
  if(!choice||busy||!validFilter()||i<0)return;
  $('piece').selectedIndex=i;
  choice.toggle(i);refreshSelection();
}
function startSelection({parts,limits}){
  const {height,scale}=cutOptions();
  choice=pieceSelection(limits);
  view.showFiltered(parts,plate.min[2]+height*100/scale,scale,limits);
  $('manual-options').hidden=false;
  const options=document.createDocumentFragment();
  for(let i=0;i<limits.length;i++)options.append(new Option(pieceLabel(i),String(i)));
  $('piece').replaceChildren(options);
  refreshSelection();
}
function filterPreview(ok,thresholdChanged=false){
  clearTimeout(filterTimer);
  filterTimer=null;
  filtered=false;
  $('filter-count').textContent='';
  $('filter-options').hidden=!$('filter').checked;
  if(!thresholdChanged){
    choice=null;
    $('manual-options').hidden=true;
    $('piece').replaceChildren();
    hoverPiece(-1);
    view?.showFiltered(null);
  }
  if(!$('filter').checked&&!$('manual').checked){
    if(thresholdChanged)view?.showFiltered(null);
    return;
  }
  $('download').disabled=true;
  for(const el of $('manual-options').querySelectorAll('button,select,input'))el.disabled=!validFilter();
  if(!ok||!validFilter())return;
  if(choice){refreshSelection();return;}
  $('filter-count').textContent=t.analyzing;
  filterTimer=setTimeout(()=>{
    filterTimer=null;
    lock(true);
    worker.postMessage({...cutOptions(),preview:true});
  },350);
}
function showSelection({parts,kept,removed}){
  const {height,scale}=cutOptions();
  view?.showFiltered(parts,plate.min[2]+height*100/scale,scale);
  let max=0;
  for(const {positions:p} of parts)for(let i=2;i<p.length;i+=3)max=Math.max(max,p[i]);
  $('outer').textContent=max?mm(max):'—';
  $('materials').textContent=parts.length;
  $('filter-count').textContent=kept?t.filtered.replace('{kept}',kept).replace('{removed}',removed):'';
  $('status-line').textContent='';
  filtered=kept>0;
}
let sliced=[];
const selected=()=>sliced[$('plate-choice').value];
function selectLayers(plates=[],name=''){
  sliced=plates;
  const active=!!plates.length;
  $('layers').hidden=!active;
  $('gcode-hint').hidden=$('open-gcode').hidden=$('slider').hidden=$('height-help').hidden=active;
  $('height').readOnly=active;
  const h=$('height').valueAsNumber;
  $('height').step=active||Number.isFinite(h)&&h!==Number(h.toFixed(2))?'any':'0.01';
  $('gcode-name').textContent=$('gcode-name').title=name;
  $('plate-option').hidden=plates.length<2;
  $('plate-choice').replaceChildren(...plates.map((p,i)=>new Option(p.name,String(i))));
  if(plates.length>1){
    $('plate-choice').prepend(new Option(t.plateChoice,''));
    $('plate-choice').value='';
  }
  $('layer').value='';
}
function layerControls(){
  const current=selected(),count=current?.heights.length;
  $('layer').disabled=busy||!current;
  if(!sliced.length)return;
  const n=$('layer').valueAsNumber,h=layerHeight(current,n);
  $('height').value=h??'';
  $('layer-total').textContent=count?'/ '+count:'';
  $('layer').max=count?count-1:'';
  const mismatch=current&&plate&&!matchesPlateHeight(current,span());
  const outOfRange=current&&($('layer').value!==''||$('layer').validity.badInput)&&h==null;
  $('layer-note').classList.toggle('warning',!!(mismatch||outOfRange));
  $('layer-note').textContent=mismatch?t.mismatch+' ('+mm(current.heights.at(-1))+')':
    outOfRange?t.layerRange.replace('{max}',count-1):!current?'':h==null?t.partial:
    t.left.replace('{n}',count-n)+' '+(plate?t.partial:t.needStl);
}
function lock(value){
  if(value&&filterTimer){
    clearTimeout(filterTimer);
    $('filter-count').textContent='';
  }
  busy=value;
  for(const id of ['open','start','open-gcode','remove-gcode','plate-choice'])$(id).disabled=busy;
  $('layer').disabled=busy||!selected();
  $('height').disabled=busy||(!plate&&!sliced.length);
  $('scale').disabled=busy||!plate;
  $('slider').disabled=busy||!plate||!!sliced.length;
  $('filter').disabled=$('minimum').disabled=busy||!plate;
  $('manual').disabled=busy||!plate||!view;
  for(const control of $('manual-options').querySelectorAll('button,select,input'))control.disabled=busy||!validFilter();
  $('download').disabled=busy||!canDownload();
  $('ghost').disabled=busy||!valid();
  document.querySelector('main').setAttribute('aria-busy',String(value));
  if(!busy&&filterTimer)filterPreview(valid());
}
function span(){return (plate.max[2]-plate.min[2])*$('scale').valueAsNumber/100;}
function valid(){
  if(!plate)return false;
  if(sliced.length&&(!selected()||!matchesPlateHeight(selected(),span())||
    layerHeight(selected(),$('layer').valueAsNumber)!==$('height').valueAsNumber))return false;
  const h=$('height').valueAsNumber;
  return $('scale').value!==''&&$('scale').validity.valid&&$('height').validity.valid&&h>0&&h<span();
}
function update(event){
  layerControls();
  $('status-line').textContent=$('error').textContent='';
  if(!plate)return;
  const height=$('height').valueAsNumber,total=span();
  const ok=valid();
  $('download').disabled=busy||!ok;
  $('error').textContent=ok||$('height').value===''||sliced.length?'':t.range;
  const max=Math.ceil(total*100-1e-7)/100-.01;
  $('slider').max=Number.isFinite(max)?max.toFixed(2):'0.01';
  $('slider').disabled=busy||!!sliced.length||!Number.isFinite(total)||max<.01||!$('scale').validity.valid;
  $('total').textContent=Number.isFinite(total)&&total>0?mm(total):'—';
  $('outer').textContent=ok?mm(total-height):'—';
  $('saved').textContent=ok?mm(height):'—';
  const z=plate.min[2]+(ok?height*100/$('scale').valueAsNumber:0);
  $('materials').textContent=ok?plate.parts.filter(p=>p.top>z).length:'—';
  $('slider').value=ok?height:0;
  $('ghost').disabled=!ok;
  view?.update(z,ok&&$('ghost').checked);
  filterPreview(ok,event?.target===$('minimum')||event?.target===$('filter'));
}
function showAngle(mode){
  for(const btn of angles)btn.setAttribute('aria-pressed',String(btn.dataset.angle===mode));
  view?.angle(mode);
}
function display(loaded){
  if(plate)selectLayers();
  plate=loaded;
  $('filter').checked=$('manual').checked=false;
  $('show-removed').checked=true;
  $('intro').hidden=true;
  $('scale').value='100';$('height').value='';$('ghost').checked=true;
  $('part-list').hidden=false;
  $('part-count').textContent=plate.parts.length+' STL';
  $('parts').replaceChildren(...plate.parts.map(p=>{
    const item=document.createElement('li');item.textContent=p.name;return item;
  }));
  const link=recoveryLink(new URL('./',location.href),plate.provenance);
  $('settings-link').hidden=!link;
  if(link)$('restore').href=link;else $('restore').removeAttribute('href');
  try{
    view??=recoveryView($('stage'),togglePiece,hoverPiece);
    view.load(plate);
    showAngle('angle');
    document.querySelectorAll('.frame-views,.frame-tools,#caption').forEach(el=>{el.hidden=false;});
  }catch{
    view=null;$('stage').textContent=t.noView;
    document.querySelectorAll('.frame-views,.frame-tools,#caption').forEach(el=>{el.hidden=true;});
  }
  lock(false);update();
  focusCut();
}
function focusCut(){
  const field=!sliced.length?$('height'):selected()?$('layer'):$('plate-choice');
  field.focus({preventScroll:true});
  field.scrollIntoView({block:matchMedia('(max-width:820px)').matches?'center':'nearest'});
}
function loadLayers(file){
  lock(true);$('error').textContent='';$('status-line').textContent=t.reading;
  const reader=new Worker(new URL('./recovery-worker.js',import.meta.url),{type:'module'});
  function finish(data){
    reader.terminate();
    if(data?.type!=='layers'){
      $('status-line').textContent='';
      $('error').textContent=data?.key==='unsupportedLayers'?t.unsupportedLayers:t.invalidLayers;
      lock(false);return;
    }
    selectLayers(data.layers,file.name);
    lock(false);update();focusCut();
  }
  reader.onerror=()=>finish();
  reader.onmessage=({data})=>finish(data);
  reader.postMessage({gcode:file});
}
async function openSettings(file){
  lock(true);
  $('error').textContent='';$('status-line').textContent=t.loading;
  try{
    if(file.size>8*1024*1024)throw Error();
    const link=recoveryLink(new URL('./',location.href),JSON.parse(await file.text()));
    if(!link)throw Error();
    $('restore').href=link;
    $('settings-link').hidden=false;
    $('status-line').textContent=t.settingsReady;
    $('restore').focus();
  }catch{
    $('status-line').textContent='';$('error').textContent=t.badSettings;
  }finally{lock(false);}
}
function start(files){
  if(busy||!files.length)return;
  const jobs=files.filter(f=>isLayerFile(f.name));
  if(jobs.length>1){$('error').textContent=t.oneJob;return;}
  files=files.filter(f=>!isLayerFile(f.name));
  if(!files.length)return loadLayers(jobs[0]);
  if(jobs.length&&files.length===1&&/\.json$/i.test(files[0].name)){
    $('error').textContent=t.needStl;return;
  }
  if(files.length===1&&/\.json$/i.test(files[0].name))return openSettings(files[0]);
  lock(true);
  $('error').textContent='';$('status-line').textContent=t.loading;
  const next=new Worker(new URL('./recovery-worker.js',import.meta.url),{type:'module'});
  function failed(key,part){
    if(worker!==next)next.terminate();
    $('error').textContent=(Object.hasOwn(t,key)?t[key]:t.invalid)+(part?' '+part:'');
    $('status-line').textContent='';lock(false);
  }
  next.onerror=()=>failed('invalid');
  next.onmessage=({data})=>{
    if(data.type==='error'){
      if(data.preview){
        $('filter-count').textContent='';
        if(data.key==='noIslands')showSelection({parts:[],kept:0});
      }
      return failed(data.key,data.part);
    }
    if(data.type==='manual'){
      startSelection(data);lock(false);return;
    }
    if(data.type==='islands'){
      showSelection(data);lock(false);return;
    }
    if(data.type==='loaded'){
      worker?.terminate();worker=next;display(data.plate);
      if(jobs.length)loadLayers(jobs[0]);
    }else if(data.type==='progress'){
      $('status-line').textContent=t.cutting+' '+data.name;
    }else if(data.type==='ready'){
      const url=URL.createObjectURL(new Blob([data.bytes],{type:data.count>1?'application/zip':'model/stl'}));
      const link=document.createElement('a');link.href=url;link.download=data.filename;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      $('status-line').textContent=t.ready;lock(false);
    }
  };
  next.postMessage({files});
}
$('start').onclick=$('open').onclick=()=>$('files').click();
$('files').onchange=()=>{start([...$('files').files]);$('files').value='';};
$('open-gcode').onclick=()=>$('gcode').click();
$('gcode').onchange=()=>{start([...$('gcode').files]);$('gcode').value='';};
$('remove-gcode').onclick=()=>{
  selectLayers();lock(false);update();
  if(plate)focusCut();else $('open-gcode').focus();
};
$('plate-choice').onchange=()=>{$('layer').value='';update();};
$('layer').oninput=update;
window.addEventListener('dragover',event=>{event.preventDefault();if(!busy)document.body.classList.add('dragging');});
window.addEventListener('dragleave',event=>{if(!event.relatedTarget)document.body.classList.remove('dragging');});
window.addEventListener('drop',event=>{
  event.preventDefault();document.body.classList.remove('dragging');start([...event.dataTransfer.files]);
});
$('height').oninput=$('scale').oninput=$('minimum').oninput=update;
$('manual').onchange=$('filter').onchange=event=>{
  if(!$('filter').checked&&!$('manual').checked)worker.postMessage({clearIslands:true});
  update(event);
};
$('keep-all').onclick=()=>{choice.all(1);refreshSelection();};
$('drop-all').onclick=()=>{choice.all(0);$('show-removed').checked=true;refreshSelection();};
$('invert').onclick=()=>{choice.invert();refreshSelection();};
$('reset-pieces').onclick=()=>{choice.reset();refreshSelection();};
$('show-removed').onchange=refreshSelection;
$('piece').onchange=$('piece').onfocus=()=>{describePiece();view.picker.focus($('piece').selectedIndex);};
$('piece').onblur=()=>view?.picker.focus(-1);
$('toggle-piece').onclick=()=>togglePiece($('piece').selectedIndex);
$('ghost').onchange=()=>{
  const {height,scale}=cutOptions();
  view?.update(plate.min[2]+height*100/scale,$('ghost').checked);
};
$('slider').oninput=()=>{$('height').value=$('slider').value;update();};
for(const btn of angles)btn.onclick=()=>showAngle(btn.dataset.angle);
$('download').onclick=()=>{
  if(!worker||busy||!canDownload())return;
  lock(true);$('error').textContent='';$('status-line').textContent=t.cutting;
  worker.postMessage(cutOptions());
};
