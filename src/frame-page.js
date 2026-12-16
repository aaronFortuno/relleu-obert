import Module from 'manifold-3d';
import wasmURL from 'manifold-3d/manifold.wasm?url';
import {binarySTL} from './export.js';
import {frameDefaults,frameRanges,buildWallFrame} from './wall-frame.js';
import {createFrameView} from './frame-view.js';
import {frameText} from './locales/frame.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
let locale=query.get('lang');
if(!locale)try{locale=localStorage.getItem('relleu-obert-locale');}catch{/* restricted storage */}
if(!Object.hasOwn(frameText,locale))locale='ca';
const t=frameText[locale];
document.documentElement.lang=locale;
document.title=t.title+' · Relleu Obert';
document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=t[el.dataset.t];});
const number=new Intl.NumberFormat(locale,{maximumFractionDigits:2,useGrouping:false});
const mm=(...values)=>values.map(v=>number.format(v)).join(' × ')+' mm';
const initial={...frameDefaults};
for(const [field,param] of [['width','width'],['height','height'],['edge','base']]){
  const value=Number(query.get(param));
  const [min,max]=frameRanges[field];
  if(value>=min&&value<=max)initial[field]=Math.round(value*100)/100;
}
initial.depth=Math.max(initial.depth,initial.edge+5);
for(const el of document.querySelectorAll('[data-field]')){
  const name=el.dataset.field;
  const [min,max]=frameRanges[name];
  const label=document.createElement('label'),unit=document.createElement('span'),input=document.createElement('input');
  label.htmlFor=name;label.textContent=t[name];
  unit.className='unit';unit.textContent='mm';label.append(unit);
  Object.assign(input,{id:name,type:'number',min,max,step:'0.1',required:true});
  el.append(label,input);
}
function restore(){
  for(const [name,value] of Object.entries(initial))$(name).value=value;
}
restore();
const stage=document.querySelector('.frame-stage');
const mobile=matchMedia('(max-width:820px)');
function orderStage(){
  const target=mobile.matches?$('settings'):document.querySelector('.frame-summary');
  target.before(stage);
}
mobile.addEventListener('change',orderStage);orderStage();
const views=document.querySelectorAll('[data-view]');
function activeView(name){views.forEach(b=>b.setAttribute('aria-pressed',String(name===b.dataset.view)));}
let preview,api,result;
$('preview').setAttribute('aria-label',t.preview);
try{
  preview=createFrameView($('preview'),()=>activeView(null));
}catch{
  $('pending').textContent=t.fallback;
  document.querySelector('.frame-views').hidden=true;
  document.querySelector('.frame-tools').hidden=true;
  $('caption').hidden=true;
}
const projection=$('projection');
let perspective3D=true;
function project(enabled,name){
  preview?.project(enabled,name);
  projection.setAttribute('aria-pressed',String(enabled));
  if(name)activeView(name);
}
projection.onclick=()=>{
  perspective3D=projection.getAttribute('aria-pressed')!=='true';
  project(perspective3D);
};
for(const button of views)button.onclick=()=>{
  const name=button.dataset.view;
  project(name==='oblique'&&perspective3D,name);
};
$('sample').onchange=()=>preview?.show($('sample').checked);
const palette={forest:'#305e4c',clay:'#b66745',graphite:'#454c50',ivory:'#eee5cc'};
let color=palette.forest;
const swatches=document.querySelector('.frame-swatches');
swatches.setAttribute('aria-label',t.color);
for(const [name,hex] of Object.entries(palette)){
  const button=document.createElement('button');
  button.style.setProperty('--swatch',hex);button.title=t[name];
  button.setAttribute('aria-label',t[name]);button.setAttribute('aria-pressed',String(color===hex));
  button.onclick=()=>{
    for(const other of swatches.children)other.setAttribute('aria-pressed',String(button===other));
    color=hex;preview?.paint(color);
    if(result)drawProfile(result.plan);
  };
  swatches.append(button);
}

function drawProfile(p){
  // Enlarged section of the left rail. Thin clearances are widened for legibility.
  const x=44, y=84, r=28+p.rim, f=9+p.plate, d=24+p.depth*.38;
  const side=x+r, seat=y-f, top=seat-d, start=side+3+p.gap;
  const end=p.backing==='open'?start+46:228;
  const baseHeight=Math.min(d-6,Math.max(9,d*p.edge/p.depth));
  const baseTop=seat-baseHeight;
  const dim=(x1,y1,x2,y2,tx,ty,v)=>`<path d="M${x1} ${y1}L${x2} ${y2}" marker-start="url(#tick)" marker-end="url(#tick)" stroke="#819278"/><text x="${tx}" y="${ty}">${mm(v)}</text>`;
  $('profile').innerHTML=`<defs><marker id="tick" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M4 0v8" stroke="#819278"/></marker></defs>
    <path d="M${x} ${top}H${side}V${seat}H${end}V${y}H${x}Z" fill="${color}" stroke="#405643" stroke-width=".6"/>
    <path d="M${start} ${seat}v-${baseHeight}h20l16 -6 15 2 21 -10 14 6 16 -9 18 5H228V${seat}Z" fill="#d6bf95"/>
    <g font-size="9" text-anchor="middle" fill="#52654e">
    ${dim(x,95,side,95,(x+side)/2,106,p.rim)}
    ${dim(37,top,37,seat,16,(top+seat)/2+3,p.depth)}
    ${dim(37,seat,37,y,16,(seat+y)/2+3,p.plate)}
    </g>
    ${p.slots.length?`<path fill="#c38d4e" d="M${x-6} ${baseTop-5}H${start+16}v4H${x-6}Z"/>`:''}`;
}

function render(){
  const tabs=$('mount').value==='tabs';
  $('edge-row').hidden=!tabs;
  $('edge').disabled=!tabs;
  $('keys').hidden=!tabs;
  $('hole-hint').hidden=$('hanger').value==='none';
  $('download').disabled=$('keys').disabled=true;
  result=null;
  if(!api)return;
  $('error').textContent='';
  const opts={};
  for(const key of Object.keys(initial)){
    const el=$(key);
    el.removeAttribute('aria-invalid');
    opts[key]=el.disabled?initial[key]:el.type==='number'?el.valueAsNumber:el.value;
  }
  try{
    const invalid=Object.keys(frameRanges).filter(k=>!$(k).validity.valid&&!$(k).disabled);
    if(invalid.length){
      for(const field of invalid)$(field).setAttribute('aria-invalid','true');
      const name=invalid[0];
      $('error').textContent=t[name]+' · '+frameRanges[name].map(v=>number.format(v)).join(' – ')+' mm';
      return;
    }
    const next=buildWallFrame(api,opts), p=next.plan;
    preview?.update(next,color,$('sample').checked);
    if(preview)$('pending').hidden=true;
    $('outer').textContent=mm(...p.outer);
    $('inside').textContent=mm(...p.inside);
    $('large').hidden=Math.max(...p.outer)<=250;
    $('support-row').hidden=p.backing!=='open';
    $('support').textContent=mm(p.ledge);
    $('spacing-row').hidden=p.hangers.length!==2;
    $('spacing').textContent=mm(p.width/2);
    $('mount-info').textContent=tabs?t.tabsHint:t.glueHint;
    drawProfile(p);
    result=next;
    $('download').disabled=false;
    $('keys').disabled=!tabs;
  }catch(err){
    if(err.message==='shallow')$('depth').setAttribute('aria-invalid','true');
    if(err.message==='thick')$('plate').setAttribute('aria-invalid','true');
    $('error').textContent=err instanceof RangeError&&Object.hasOwn(t,err.message)?t[err.message]:t.error;
  }
}
function download(part){
  if(!part)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([binarySTL(part)],{type:'model/stl'}));
  a.download='relleu-'+part.id+'-'+result.plan.width+'x'+result.plan.height+'mm.stl';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('download').onclick=()=>download(result?.frame);
$('keys').onclick=()=>download(result?.keys);
$('settings').oninput=render;
$('settings').onsubmit=e=>{e.preventDefault();render();};
$('reset').onclick=()=>{restore();render();};
Module({locateFile:()=>wasmURL}).then(instance=>{
  instance.setup();api=instance;render();
}).catch(()=>{$('pending').textContent=t.error;});
