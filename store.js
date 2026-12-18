import {validSizeStock,sizeAvailability} from '../src/sizeStock.js';
import {displayPrice} from '../src/displayCatalog.js';
import { seed, sports } from '../src/catalog.js';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';

const windowMs=60_000;
const maxPhotoBytes=5*1024*1024;
const photoRoute=/^\/api\/store\/photos\/([a-f0-9]{64}\.webp)$/;
const photoTypes=new Set(['image/jpeg','image/png','image/webp','image/avif']);
const digest=value=>createHash('sha256').update(value).digest();

function rateLimit(limit){
 const clients=new Map();
 let reset=0;
 return function allow(ip){
  const now=Date.now();
  if(now>=reset){clients.clear();reset=now+windowMs;}
  const count=clients.get(ip)||0;
  if(count>=limit||(!count&&clients.size>=4096))return false;
  clients.set(ip,count+1);
  return true;
 };
}

export function createStoreHandler({folder=process.env.FITZONE_DATA_DIR||path.join(os.homedir(), '.fitzone-store'),localTestPin=false}={}) {
 fs.mkdirSync(folder,{recursive:true});
 const keyFile = path.join(folder,'admin-key.txt');
 if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile,randomBytes(32).toString('hex'),{mode:0o600});
 const configuredKey=process.env.FITZONE_ADMIN_KEY;
 if(configuredKey&&configuredKey.length<24)throw Error('FITZONE_ADMIN_KEY must be at least 24 characters.');
 const adminKey=configuredKey||fs.readFileSync(keyFile,'utf8').trim();
 if(adminKey.length<24)throw Error('The saved admin key must be at least 24 characters.');
 const expected=digest('Bearer '+adminKey);
 const pinDigest=digest('Bearer 1234');
 const allowFailedAuth=rateLimit(8);
 const allowGuestWrite=rateLimit(15);
 const db = path.join(folder,'store.json');
 const photoFolder=path.join(folder,'photos');
 return async function handleStore(req,res){
   const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
   try {
    const pathname=new URL(req.originalUrl||req.url,'http://localhost').pathname;
    const photo=photoRoute.exec(pathname);
    if(photo){
     if(!['GET','HEAD'].includes(req.method))return reply(405,{});
     const file=path.join(photoFolder,photo[1]);
     const size=fs.statSync(file,{throwIfNoEntry:false})?.size;
     if(!size)return reply(404,{});
     res.writeHead(200,{'Content-Type':'image/webp','Content-Length':size,'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=31536000, immutable'});
     if(req.method==='HEAD')return res.end();
     const stream=fs.createReadStream(file);
     stream.on('error',()=>res.destroy());
     res.on('close',()=>stream.destroy());
     return stream.pipe(res);
    }
    res.setHeader('X-Content-Type-Options','nosniff');
    const auth=req.headers.authorization;
    const ip=req.socket.remoteAddress||'unknown';
    const supplied=auth?digest(auth):null;
    const allowPin=localTestPin&&ip==='127.0.0.1'&&req.headers.host==='127.0.0.1:'+req.socket.localPort&&!req.headers.forwarded&&!req.headers['x-forwarded-for'];
    const admin=Boolean(supplied&&(timingSafeEqual(supplied,expected)||(allowPin&&timingSafeEqual(supplied,pinDigest))));
    const throttled=()=>{
     res.setHeader('Retry-After','60');
     return reply(429,{error:'تعداد درخواست‌ها زیاد است. یک دقیقه دیگر تلاش کنید.'});
    };
    if(auth&&!admin){
     if(!allowFailedAuth(ip))return throttled();
     return reply(401,{error:'کلید مدیریت صحیح نیست.'});
    }
    const read=()=>fs.existsSync(db)?JSON.parse(fs.readFileSync(db,'utf8')):{changes:{},entries:[]};
    if(req.method==='GET'){const d=read();return reply(200,{changes:d.changes,entries:admin?d.entries:undefined,admin});}
    if(req.method!=='POST'){
     res.setHeader('Allow','GET, POST');
     return reply(405,{});
    }
    const type=req.headers['content-type']?.split(';')[0].trim().toLowerCase();
    if(photoTypes.has(type)){
     if(!admin)return reply(403,{});
     if(Number(req.headers['content-length'])>maxPhotoBytes)return reply(413,{error:'عکس باید حداکثر ۵ مگابایت باشد.'});
     const parts=[];let total=0;
     for await(const part of req){
      total+=part.length;
      if(total>maxPhotoBytes)return reply(413,{error:'عکس باید حداکثر ۵ مگابایت باشد.'});
      parts.push(part);
     }
     const source=sharp(Buffer.concat(parts),{limitInputPixels:20_000_000});
     const meta=await source.metadata();
     if(!photoTypes.has('image/'+meta.format)&&meta.format!=='heif')return reply(415,{error:'فرمت عکس پشتیبانی نمی‌شود.'});
     const image=await source.rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer();
     const filename=createHash('sha256').update(image).digest('hex')+'.webp';
     fs.mkdirSync(photoFolder,{recursive:true});
     try{fs.writeFileSync(path.join(photoFolder,filename),image,{flag:'wx',mode:0o600});}
     catch(error){if(error.code!=='EEXIST')throw error;}
     return reply(201,{url:'/api/store/photos/'+filename});
    }
    if(type!=='application/json')return reply(415,{});
    if(!admin&&!allowGuestWrite(ip))return throttled();
    if(Number(req.headers['content-length'])>32000)return reply(413,{});
    const chunks=[];let bytes=0;
    for await(const chunk of req){bytes+=chunk.length;if(bytes>32000)return reply(413,{});chunks.push(chunk);}
    const raw=Buffer.concat(chunks).toString('utf8');
    const data=JSON.parse(raw),d=read(),id=randomUUID();
    if(data.type==='entry-status'){
     if(!admin)return reply(403,{});
     const entry=d.entries.find(item=>item.id===data.id);
     if(!entry||!['new','processing','completed','cancelled'].includes(data.status))return reply(400,{});
     entry.status=data.status;
    }else if(data.type==='product-quick'){
     if(!admin)return reply(403,{});
     const {id:productId,price,stock}=data;
     if(!Number.isSafeInteger(productId)||productId<1||!Number.isSafeInteger(price)||price<0||!(stock===null||(Number.isSafeInteger(stock)&&stock>=0)))return reply(400,{error:'قیمت یا موجودی معتبر نیست.'});
     const current=Object.hasOwn(d.changes,productId)?d.changes[productId]:seed.find(p=>p.id===productId);
     if(!current)return reply(404,{error:'محصول پیدا نشد.'});
     d.changes[productId]={...current,price,stock};
    }else if(['product','delete'].includes(data.type)){
     if(!admin)return reply(403,{});
     if(!Number.isSafeInteger(data.id)||data.id<1)return reply(400,{});
     const p=data.product;
     if(data.type==='product'&&(!p?.name?.trim()||!validSizeStock(p)||!Number.isInteger(p.sport)||p.sport<0||p.sport>=sports.length||!Number.isFinite(p.price)||p.price<0||(p.stock!=null&&(!Number.isSafeInteger(p.stock)||p.stock<0))||!Array.isArray(p.images)||!p.images.length||p.images.some(x=>typeof x!=='string'||! /^(https:\/\/|\/(?:images|catalog)\/)/.test(x)&&!photoRoute.test(x))))return reply(400,{});
     d.changes[data.id]=data.type==='delete'?null:{...p,id:data.id};
    }else{
     if(!['order','request'].includes(data.type)||!data.name?.trim()||!data.contact?.trim())return reply(400,{});
     let items;
     if(data.type==='order'){
 
      const lookup=new Map(seed.map(p=>[p.id,p]));
      for(const [k,v] of Object.entries(d.changes))lookup.set(Number(k),v);
      if(!Array.isArray(data.items)||!data.items.length||data.items.length>100)return reply(400,{});
      const quantities=new Map(),sizeQuantities=new Map();
      items=data.items.map(x=>{const p=lookup.get(x.id);if(!p||!Number.isInteger(x.qty)||x.qty<1||x.qty>999)throw Error('item');const qty=(quantities.get(p.id)||0)+x.qty;if(p.stock!=null&&qty>p.stock)throw Error('stock');quantities.set(p.id,qty);if(x.size!=null&&typeof x.size!=='string')throw Error('size');if(x.size&&p.options?.length&&!p.options.includes(x.size))throw Error('size');if(Object.keys(p.sizeStock||{}).length&&!x.size)throw Error('size required');const sizeKey=JSON.stringify([p.id,x.size]);const sizeQty=(sizeQuantities.get(sizeKey)||0)+x.qty;const available=sizeAvailability(p,x.size);if(available!=null&&sizeQty>available)throw Error('size stock');sizeQuantities.set(sizeKey,sizeQty);return {id:p.id,name:p.name,price:displayPrice(p),estimated:!p.price,qty:x.qty,option:x.option,size:x.size};});
     }
     d.entries.unshift({id,date:new Date().toISOString(),type:data.type,name:data.name,contact:data.contact,subject:data.subject,message:data.message,items});
    }
    fs.writeFileSync(db+'.tmp',JSON.stringify(d));fs.renameSync(db+'.tmp',db);reply(201,{id});
   }catch{reply(400,{error:'درخواست قابل ثبت نیست'});}
  };
}
