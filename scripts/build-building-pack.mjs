// Converteix cada partició d’origen en blocs espacials de com a màxim 16.384 petjades.
// Anells sencers, sense retallar ni duplicar els edificis que travessen una vora.
import fs from 'node:fs';
import {createGunzip,gzipSync} from 'node:zlib';
import {createInterface} from 'node:readline';
import {freemem} from 'node:os';
import Pbf from 'pbf';

import {folder,prefix,suffix} from './footprint-country.mjs';
const destination='public/data/footprints';
const sources=JSON.parse(fs.readFileSync(folder+'/sources.json','utf8'));
const index=[],dates=new Set(sources.map(t=>t.date));
if(dates.size!==1)throw Error('Cal distingir les dates del conjunt.');
fs.mkdirSync(destination,{recursive:true});
let skipped=0,total=0,bytes=0,withHeight=0;
function block(key,rows){
  if(!rows.length)return;
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const row of rows)for(let i=1;i<row.length;i+=2){
    w=Math.min(w,row[i]);e=Math.max(e,row[i]);
    s=Math.min(s,row[i+1]);n=Math.max(n,row[i+1]);
  }
  if(rows.length>16384){
    const axis=e-w>n-s?1:2,mid=rows.length>>1;
    rows.sort((a,b)=>a[axis]-b[axis]);
    block(key+'0',rows.slice(0,mid));block(key+'1',rows.slice(mid));return;
  }
  // Delta entre punts en milionèsimes de grau. Alçada en decímetres, zero si falta.
  rows.sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
  const p=new Pbf();
  p.writeVarint(1);p.writeVarint(rows.length);
  let x=0,y=0;
  for(const row of rows){
    p.writeVarint((row.length-1)/2);p.writeVarint(row[0]);
    for(let i=1;i<row.length;i+=2){
      p.writeSVarint(row[i]-x);p.writeSVarint(row[i+1]-y);
      x=row[i];y=row[i+1];
    }
  }
  const zipped=gzipSync(p.finish(),{level:9});
  fs.writeFileSync(destination+'/'+key+'.bin',zipped);
  index.push([key,w,s,e,n,rows.length]);
  bytes+=zipped.length;
}
for(const {id,url} of sources){
  if(freemem()<.75*2**30)throw Error('Memòria insuficient.');
  const file=folder+'/'+id+'.gz';
  if(!/^[0-3]{9}$/.test(id)||fs.readFileSync(file+'.url','utf8')!==url)throw Error('Partició incorrecta.');
  const input=fs.createReadStream(file).pipe(createGunzip()),rows=[];
  for await(const line of createInterface({input,crlfDelay:Infinity})){
    if(!line)continue;
    const {geometry:g,properties}=JSON.parse(line);
    if(g.type!=='Polygon'||g.coordinates.length!==1)throw Error('Geometria nova a '+id);
    const h=Number(properties.height);
    const row=[h>0&&h<=1200?Math.round(h*10):0];
    for(const [lon,lat] of g.coordinates[0]){
      const x=Math.round(lon*1e6),y=Math.round(lat*1e6);
      if(!Number.isFinite(x+y))throw Error('Coordenades invàlides');
      if(row.at(-2)!==x||row.at(-1)!==y)row.push(x,y);
    }
    if(row.at(-2)===row[1]&&row.at(-1)===row[2])row.length-=2;
    if(row.length<7){skipped++;continue;}
    rows.push(row);total++;if(row[0])withHeight++;
  }
  block(prefix+'-'+id+'-',rows);
}
fs.writeFileSync('src/footprint-index'+suffix+'.json',JSON.stringify({date:[...dates][0],blocks:index})+'\n');
console.log({blocks:index.length,total,skipped,bytes,withHeight});
