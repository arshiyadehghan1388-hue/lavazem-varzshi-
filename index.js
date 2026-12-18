import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createStoreHandler} from './store.js';

const publicRoot=fileURLToPath(new URL('../dist/',import.meta.url));
const port=Number(process.env.PORT||3000);
const host=process.env.HOST||'127.0.0.1';
const store=createStoreHandler({localTestPin:host==='127.0.0.1'&&process.env.FITZONE_LOCAL_TEST_PIN==='1'});

const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8',
 '.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg',
 '.webp':'image/webp','.avif':'image/avif','.png':'image/png',
 '.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4',
};

function respond(res,status,message){
 res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});
 res.end(message);
}

const server=createServer({requestTimeout:20_000,headersTimeout:10_000},async (req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
 res.setHeader('Content-Security-Policy',[
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:", "font-src 'self' data:",
  "media-src 'self' https:", "object-src 'none'", "base-uri 'none'",
  "frame-ancestors 'none'", "form-action 'self'",
 ].join('; '));
 let pathname;
 try {
  pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 }catch{
  return respond(res,400,'مسیر نامعتبر است.');
 }
 if(pathname==='/api/store'||pathname.startsWith('/api/store/photos/'))return store(req,res);
 if(!['GET','HEAD'].includes(req.method))return respond(res,405,'روش درخواست پشتیبانی نمی‌شود.');

 const filename=resolve(publicRoot,'.'+(pathname==='/'?'/index.html':pathname));
 const location=relative(publicRoot,filename);
 if(location==='..'||location.startsWith('..'+sep)||isAbsolute(location))return respond(res,404,'پیدا نشد.');
 try{
  const file=await stat(filename);
  if(!file.isFile())return respond(res,404,'پیدا نشد.');
  res.writeHead(200,{
   'Content-Type':types[extname(filename).toLowerCase()]||'application/octet-stream',
   'Content-Length':file.size,
   'Cache-Control':location.startsWith('assets'+sep)?'public, max-age=31536000, immutable':'no-cache',
   'X-Content-Type-Options':'nosniff',
  });
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(filename);
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
 }catch(error){
  if(error.code==='ENOENT'||error.code==='ENOTDIR')return respond(res,404,'پیدا نشد. برای ساخت سایت npm.cmd run build را اجرا کنید.');
  respond(res,500,'خواندن فایل ممکن نیست.');
 }
});

server.listen(port,host,()=>{
 console.log('SPORTIVA: http://'+host+':'+server.address().port);
});
