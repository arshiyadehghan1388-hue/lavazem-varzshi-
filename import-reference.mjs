import fs from 'node:fs';
import path from 'node:path';
import {specialistSports} from '../src/disciplines.js';
const directory=process.argv[2];
const core=['fitness|strength training|exercise equipment','soccer','futsal','volleyball','basketball','swimming','martial arts','tennis','badminton','cycling|bicycle','track & field','gymnastics','hiking|mountaineering','water polo|beach volleyball','referee|scoreboard','yoga'];
const rules=[...specialistSports.map((s,i)=>[16+i,s[4]]),...core.map((r,i)=>[i,r])].map(([id,r])=>[id,new RegExp('\\b(?:'+r+')\\b','i')]);
const clean=x=>typeof x==='string'&&!/^(nan|unknown|generic|n\/a|null|none)$/i.test(x.trim())?x.trim():'';
const preferred=/^(nike|adidas|puma|under armour|reebok|asics|new balance|mizuno|decathlon|salomon|the north face|columbia|speedo|arena|wilson|head|yonex|babolat|everlast|venum|hayabusa|rdx|garmin)$/i;
const buckets=new Map(),seen=new Set();
for(const file of fs.readdirSync(directory).filter(n=>/^spv-catalog-.*\.json$/.test(n)).sort()){
 let rows;try{rows=JSON.parse(fs.readFileSync(path.join(directory,file))).rows}catch{continue}
 for(const {row:p} of rows){
 const cats=p.categories||[],title=clean(p.title),brand=clean(p.brand_name)||clean(p.brand),img=p.images?.[0]?.large,asin=p.parent_asin;
 if(!title||!brand||brand.length>40||!img?.startsWith('https://m.media-amazon.com/')||!asin||seen.has(asin)||cats.length<3)continue;
 if(/gun|hunting|airsoft|rifle|pistol|firearm|ammunition|shooting|broadhead|crossbow|knife|sword|nunchaku|trading card|autograph|sticker|poster|keychain|necklace|earring/i.test(title)||/fan shop|collectibles|hunting|airsoft/i.test(cats.slice(-2).join(' ')))continue;
 const category=cats.slice(1).join(' / ');
 const candidates=rules.filter(([,r])=>r.test(title)).sort((a,b)=>title.search(a[1])-title.search(b[1]));
 const leaf=rules.find(([,r])=>r.test(cats.slice(-2).join(' / ')));
 const match=candidates[0]||leaf||rules.find(([,r])=>r.test(category));
 if(!match||match[0]===46&&!/guard|case|apparel|glove|target face/i.test(title))continue;
 const sport=match[0],type=cats.at(-1),material=clean(p.material),size=clean(p.size),color=clean(p.color);
 const summary=title.toLowerCase(),level=/beginner|starter|entry.level/.test(summary)?'مبتدی':/intermediate/.test(summary)?'نیمه‌حرفه‌ای':/professional|advanced/.test(summary)?'حرفه‌ای':'';
 const ref=Number(p.price);
 const product={id:parseInt(asin,36),sport,name:title,brand,kind:type,material,level,options:size?[size]:[],colors:color?[color]:[],spec:[material,size,color,clean(p.item_weight)].filter(Boolean).join(' · ')||type,description:'مدل '+brand+' در گروه '+type+'؛ مشخصات مربوط به نسخهٔ ثبت‌شده در کاتالوگ مرجع است.',country:'اعلام نشده',price:0,referencePrice:ref>0?ref:null,reference:true,images:[...new Set(p.images.slice(0,3).map(i=>i.large).filter(Boolean))],source:'https://www.amazon.com/dp/'+asin,asin};
 seen.add(asin);if(!buckets.has(sport))buckets.set(sport,[]);buckets.get(sport).push(product);
 }}
const out=[],usedImages=new Set(),usedNames=new Set();
for(const [,items] of buckets){const counts=new Map();let total=0;items.sort((a,b)=>Number(preferred.test(b.brand))-Number(preferred.test(a.brand)));
 const brandSeen=new Set();const first=[],rest=[];for(const p of items){const fresh=preferred.test(p.brand)&&!brandSeen.has(p.brand.toLowerCase());(fresh?first:rest).push(p);brandSeen.add(p.brand.toLowerCase())}items.splice(0,items.length,...first,...rest);
 for(let pass=0;pass<4;pass++)for(const p of items){const key=p.kind,base=p.name.toLowerCase().replace(/\s*\([^)]*\)\s*$/,'');if(total>=24||(counts.get(key)||0)>pass||usedImages.has(p.images[0])||usedNames.has(base))continue;out.push(p);counts.set(key,1+(counts.get(key)||0));total++;usedImages.add(p.images[0]);usedNames.add(base)}
}
fs.writeFileSync('src/reference.json',JSON.stringify(out));
console.log(out.length,'items;',buckets.size,'sports;',new Set(out.map(p=>p.brand)).size,'brands');console.log('missing:',Array.from({length:48},(_,i)=>i).filter(i=>!out.some(p=>p.sport===i)));

