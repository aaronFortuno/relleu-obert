import {recoveryView} from './recovery-view.js';
import {recoveryLink} from './recovery-settings.js';
import {recoveryText} from './locales/recovery.js';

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
function lock(value){
  busy=value;
  $('open').disabled=$('start').disabled=busy;
  for(const id of ['height','slider','scale'])$(id).disabled=busy||!plate;
  $('download').disabled=busy||!plate||!valid();
  document.querySelector('main').setAttribute('aria-busy',String(value));
}
function span(){return (plate.max[2]-plate.min[2])*$('scale').valueAsNumber/100;}
function valid(){
  const h=$('height').valueAsNumber;
  return $('scale').value!==''&&$('scale').validity.valid&&$('height').validity.valid&&h>0&&h<span();
}
function update(){
  const height=$('height').valueAsNumber,total=span();
  const ok=valid();
  $('download').disabled=busy||!ok;
  $('status-line').textContent='';
  $('error').textContent=ok||$('height').value===''?'':t.range;
  const max=Math.ceil(total*100-1e-7)/100-.01;
  $('slider').max=Number.isFinite(max)?max.toFixed(2):'0.01';
  $('slider').disabled=busy||!Number.isFinite(total)||max<.01||!$('scale').validity.valid;
  $('total').textContent=Number.isFinite(total)&&total>0?mm(total):'—';
  $('outer').textContent=ok?mm(total-height):'—';
  $('saved').textContent=ok?mm(height):'—';
  const z=plate.min[2]+(ok?height*100/$('scale').valueAsNumber:0);
  $('materials').textContent=ok?plate.parts.filter(p=>p.top>z).length:'—';
  $('slider').value=ok?height:0;
  $('ghost').disabled=!ok;
  view?.update(z,ok&&$('ghost').checked);
}
function showAngle(mode){
  for(const btn of angles)btn.setAttribute('aria-pressed',String(btn.dataset.angle===mode));
  view?.angle(mode);
}
function display(loaded){
  plate=loaded;
  $('intro').hidden=true;
  $('scale').value='100';$('height').value='';$('ghost').checked=true;
  $('parts').replaceChildren(...plate.parts.map(p=>{
    const item=document.createElement('li');item.textContent=p.name;return item;
  }));
  const link=recoveryLink(new URL('./',location.href),plate.provenance);
  $('settings-link').hidden=!link;
  if(link)$('restore').href=link;else $('restore').removeAttribute('href');
  try{
    view??=recoveryView($('stage'));
    view.load(plate);
    showAngle('angle');
    document.querySelectorAll('.frame-views,.frame-tools,#caption').forEach(el=>{el.hidden=false;});
  }catch{
    view=null;$('stage').textContent=t.noView;
    document.querySelectorAll('.frame-views,.frame-tools,#caption').forEach(el=>{el.hidden=true;});
  }
  lock(false);update();
  if(matchMedia('(max-width:820px)').matches)$('height').scrollIntoView({block:'center'});
  else $('height').focus({preventScroll:true});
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
    if(data.type==='error')return failed(data.key,data.part);
    if(data.type==='loaded'){
      worker?.terminate();worker=next;display(data.plate);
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
window.addEventListener('dragover',event=>{event.preventDefault();if(!busy)document.body.classList.add('dragging');});
window.addEventListener('dragleave',event=>{if(!event.relatedTarget)document.body.classList.remove('dragging');});
window.addEventListener('drop',event=>{
  event.preventDefault();document.body.classList.remove('dragging');start([...event.dataTransfer.files]);
});
$('height').oninput=$('scale').oninput=$('ghost').onchange=update;
$('slider').oninput=()=>{$('height').value=$('slider').value;update();};
for(const btn of angles)btn.onclick=()=>showAngle(btn.dataset.angle);
$('download').onclick=()=>{
  if(!worker||busy||!valid())return;
  lock(true);$('error').textContent='';$('status-line').textContent=t.cutting;
  worker.postMessage({height:$('height').valueAsNumber,scale:$('scale').valueAsNumber});
};
