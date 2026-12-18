import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {removeStudioMatte,studioBackdrop,subjectBounds} from '../src/studioMatte.js';
import {seed} from '../src/catalog.js';

const output='public/catalog/responsive';
await fs.mkdir(output,{recursive:true});
sharp.concurrency(1);
sharp.cache({memory:48,files:16,items:24});
const sourceMap=new Map();
const provenance=await fs.readFile('public/images/photo-sources.txt','utf8');
for(const line of provenance.split(/\r?\n/)){
  const match=line.match(/^(\/images\/photo-\d+\.jpg) https:.*\/(\d+)\.jpg$/);
  if(match)sourceMap.set(match[1],'/images/originals/'+match[2]+'.jpg');
}
const tasks=new Map();
for(const product of seed){
  for(const [index,url] of product.images.entries()){
    if(tasks.has(url))continue;
    const candidates=[sourceMap.get(url),product.asin&&('/catalog/masters/'+product.asin+'-'+index+'.jpg'),product.asin&&('/catalog/gallery/'+product.asin+'-'+index+'.jpg'),index===0&&product.detailImage,url];
    tasks.set(url,{key:product.id+'-'+index,candidates:[...new Set(candidates.filter(x=>x&&x.startsWith('/')))]});
  }
}
const catalog={},counts={available:0,limited:0,unavailable:0,native2000:0};
const cacheFile='node_modules/.cache/sportiva-image-build.json';
let cache={};try{cache=JSON.parse(await fs.readFile(cacheFile,'utf8'))}catch{}
const queue=[...tasks.entries()];
async function processImage(url,{key,candidates}){
  const files=[];
  for(const location of candidates){
    try{const info=await fs.stat('public'+location);if(info.size>150)files.push({location,size:info.size,mtime:info.mtimeMs})}catch{}
  }
  if(!files.length){counts.unavailable++;return}
  const fingerprint='matte-v4:'+JSON.stringify(files);
  if(cache[url]?.fingerprint===fingerprint){
    const row={...cache[url].row,matted:true};
    if(!row.variants||await fs.access('public'+row.variants[0][0]).then(()=>true,()=>false)){catalog[url]=row;return}
  }
  const sources=[];
  for(const file of files){
    try{const m=await sharp('public'+file.location).metadata();if(m.width&&m.height)sources.push({...file,w:m.width,h:m.height})}catch{}
  }
  sources.sort((a,b)=>b.w*b.h-a.w*a.h);
  for(const source of sources){
    try{
      const {data,info}=await sharp('public'+source.location).autoOrient().ensureAlpha().raw().toBuffer({resolveWithObject:true});
      const {width:w,height:h}=info;
      const backdrop=studioBackdrop(data,w,h);if(backdrop)removeStudioMatte(data,w,h,backdrop);
      const bounds=subjectBounds(data,w,h);if(!bounds)continue;
      const {width,height}=bounds;
      if(Math.max(width,height)<270||Math.min(width,height)<65)continue;
      const variants=[];
      for(const size of [...new Set([360,720,1280,width].filter(s=>s<=width))]){
        const filename=key+'-'+size+'.webp',location='/catalog/responsive/'+filename;
        let pipeline=sharp(data,{raw:info}).extract(bounds).resize({width:size,kernel:'lanczos3',withoutEnlargement:true});
        if(size<width*.55)pipeline=pipeline.sharpen({sigma:.35,m1:.4,m2:.6});
        await pipeline.webp({quality:94,alphaQuality:100,smartSubsample:true,effort:2}).toFile(path.join(output,filename));
        variants.push([location,size]);
      }
      const row={original:source.location,width,height,variants,matted:true};catalog[url]=row;cache[url]={fingerprint,row};return;
    }catch(error){console.warn('Skipped unreadable source:',source.location,error.message)}
  }
  catalog[url]={limited:true};cache[url]={fingerprint,row:catalog[url]};
}
async function worker(){while(queue.length){const [url,task]=queue.shift();await processImage(url,task)}}
await Promise.all(Array.from({length:4},worker));
for(const row of Object.values(catalog)){if(row.limited)counts.limited++;else{counts.available++;if(Math.min(row.width,row.height)>=2000)counts.native2000++}}
await fs.mkdir(path.dirname(cacheFile),{recursive:true});
await fs.writeFile(cacheFile,JSON.stringify(cache));
const manifest={};
for(const [url,row] of Object.entries(catalog)){
  if(row.limited){manifest[url]=null;continue}
  manifest[url]=[tasks.get(url).key,row.original,row.width,row.height,row.variants.map(([,w])=>w)];
}
await fs.writeFile('src/imageProfiles.json',JSON.stringify(manifest));
console.log(counts);
