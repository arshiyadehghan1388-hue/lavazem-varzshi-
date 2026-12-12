import { seed, sports } from './src/catalog.js';
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomBytes, randomUUID } from 'node:crypto';

const folder = path.join(os.homedir(), '.fitzone-store');
fs.mkdirSync(folder,{recursive:true});
const keyFile = path.join(folder,'admin-key.txt');
if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile,randomBytes(32).toString('hex'),{mode:0o600});
const adminKey = process.env.FITZONE_ADMIN_KEY || fs.readFileSync(keyFile,'utf8').trim();
const db = path.join(folder,'store.json');
function middleware(server) {
 server.middlewares.use('/api/store', async (req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  try {
   const admin=req.headers.authorization === 'Bearer '+adminKey;
   const read=()=>fs.existsSync(db)?JSON.parse(fs.readFileSync(db,'utf8')):{changes:{},entries:[]};
   if(req.method==='GET'){const d=read();return reply(200,{changes:d.changes,entries:admin?d.entries:undefined,admin});}
   if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(400,{});
   let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>32000)return reply(413,{});}
   const data=JSON.parse(raw),d=read();let id=randomUUID();
   if(['product','delete'].includes(data.type)){
    if(!admin)return reply(403,{});
    if(!Number.isSafeInteger(data.id)||data.id<1)return reply(400,{});
    const p=data.product;
    if(data.type==='product'&&(!p?.name?.trim()||!Number.isInteger(p.sport)||p.sport<0||p.sport>=sports.length||!Number.isFinite(p.price)||p.price<0||!Array.isArray(p.images)||!p.images.length||p.images.some(x=>typeof x!=='string'||! /^(https:\/\/|\/(?:images|catalog)\/)/.test(x))))return reply(400,{});
    d.changes[data.id]=data.type==='delete'?null:{...p,id:data.id};
   }else{
    if(!['order','request'].includes(data.type)||!data.name?.trim()||!data.contact?.trim())return reply(400,{});
    let items;
    if(data.type==='order'){

     const lookup=new Map(seed.map(p=>[p.id,p]));
     for(const [k,v] of Object.entries(d.changes))lookup.set(Number(k),v);
     if(!Array.isArray(data.items)||!data.items.length)return reply(400,{});
     items=data.items.map(x=>{const p=lookup.get(x.id);if(!p?.price||!Number.isInteger(x.qty)||x.qty<1||x.qty>999)throw Error('item');return {id:p.id,name:p.name,price:p.price,qty:x.qty,option:x.option};});
    }
    d.entries.unshift({id,date:new Date().toISOString(),type:data.type,name:data.name,contact:data.contact,subject:data.subject,message:data.message,items});
   }
   fs.writeFileSync(db+'.tmp',JSON.stringify(d));fs.renameSync(db+'.tmp',db);reply(201,{id});
  }catch{reply(400,{error:'درخواست قابل ثبت نیست'});}
 });
}
export default defineConfig({plugins:[{name:'fitzone-store',configureServer:middleware,configurePreviewServer:middleware}]});

