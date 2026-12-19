// Preparació fora del navegador. La compilació ordinària no accedeix a la xarxa.
import fs from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {createWriteStream} from 'node:fs';

const base='https://minedbuildings.z5.web.core.windows.net/global-buildings/';
import {folder,country} from './footprint-country.mjs';
await fs.mkdir(folder,{recursive:true});
const response=await fetch(base+'dataset-links.csv');
if(!response.ok)throw Error('No es pot llegir l’índex de Microsoft.');
const entries=(await response.text()).split(/\r?\n/).filter(row=>row.startsWith(country+',')).map(row=>{
  const [,id,url,,date]=row.split(',');
  if(!/^[0-3]{9}$/.test(id)||!url.startsWith(base)||!url.endsWith('.csv.gz'))throw Error('Format d’índex desconegut.');
  return {id,url,date};
});
if(!entries.length||new Set(entries.map(e=>e.id)).size!==entries.length)throw Error('Índex incomplet o duplicat.');
for(const [i,{id,url}] of entries.entries()){
  const file=folder+'/'+id+'.gz';
  if(await fs.readFile(file+'.url','utf8').catch(()=>null)===url && await fs.stat(file).catch(()=>null))continue;
  for(let attempt=0;;attempt++){
    try{
      const data=await fetch(url,{signal:AbortSignal.timeout(90000)});
      if(!data.ok)throw Error('HTTP '+data.status);
      await pipeline(Readable.fromWeb(data.body),createWriteStream(file+'.part'));
      await fs.rename(file+'.part',file);
      await fs.writeFile(file+'.url',url);
      break;
    }catch(error){if(attempt>=2)throw error;}
  }
  if(i%10===0)console.log(i+1,entries.length);
}
await fs.writeFile(folder+'/sources.json',JSON.stringify(entries,null,2)+'\n');
