import {displayPersian} from './displayPersian.js';
import {BootComparison} from './BootComparison.jsx';
import {formatProductSize,sizeAvailability} from './sizeStock.js';
import {BootFinder} from './BootFinder.jsx';
import {displayPrice} from './displayCatalog.js';
import {SportsPhoto} from './SportsPhoto.jsx';
import {BrandRail} from './Rails.jsx';
import React,{useMemo,useRef,useState} from 'react';
import {sports} from './catalog.js';
import {Tile} from './Shop.jsx';
const fa=n=>Number(n).toLocaleString('fa-IR');
export const brandPath=b=>'#/brand/'+encodeURIComponent(b);
const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fa'));
export const norm=s=>String(s||'').toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/[‌-]/g,' ').trim();
export const searchText=p=>norm([p.name,p.sourceName,p.brand,p.family,p.sku,p.team,p.kitCountry,p.season,p.kitType,p.kind,p.level,p.material,p.spec,sports[p.sport]?.name,sports[p.sport]?.family,...p.options||[],...p.colors||[]].join(' '));
export function Brands({list,compact=false}){
 const [q,set]=useState('');const groups=new Map();for(const p of list)if(p.brand)groups.set(p.brand,1+(groups.get(p.brand)||0));
 const brands=[...groups].sort((a,b)=>b[1]-a[1]).filter(([b])=>(norm(b).includes(norm(q))||norm(displayPersian(b)).includes(norm(q))));
 return <section className="wrap brands"><header><h2>{compact?'برندهای منتخب':'راهنمای برندها'}</h2>{compact&&<a href="#/brands">همهٔ برندها ←</a>}</header>{!compact&&<input aria-label="جست‌وجوی برند" value={q} onChange={e=>set(e.target.value)} placeholder="نام برند"/>}<div>{(compact?brands.slice(0,8):brands).map(([b,count])=><a key={b} href={brandPath(b)}>{<strong dir="auto">{displayPersian(b)}</strong>}<small>{fa(count)} مدل</small></a>)}</div></section>
}
export function Discovery({list,sport=-1,brand='',title}){
 const [filters,set]=useState({}),[visible,more]=useState(24),[comparison,setComparison]=useState([]);
 const comparisonView=useRef(null);
 function toggleComparison(id){
  setComparison(prev=>prev.includes(id)?prev.filter(value=>value!==id):prev.length<2?[...prev,id]:prev);
 }
 const update=(k,v)=>{set(prev=>({...prev,[k]:v}));more(24)};
 const base=useMemo(()=>list.filter(p=>(sport<0||p.sport===sport)&&(!brand||p.brand===brand)),[list,sport,brand]);
 const footballBoots=base.some(p=>p.collection==='football-boots')&&base.every(p=>p.collection==='football-boots');
 const field=(p,k)=>k==='sport'?[sports[p.sport].name]:k==='family'?[sports[p.sport].family]:k==='modelFamily'?[p.family]:k==='kind'?[p.kind||p.category]:Array.isArray(p[k])?p[k]:[p[k]];
 const labels={tier:'ردهٔ قیمت',modelFamily:'خانوادهٔ مدل',...(base.some(p=>p.kitGroup)?{team:'تیم',kitCountry:'کشور تیم',season:'فصل',year:'سال',kitType:'نوع کیت',edition:'نسخه',retroEdition:'نوع نسخهٔ رترو'}:{}),surface:'نوع زمین',family:'خانوادهٔ ورزشی',sport:'رشته',kind:'نوع تجهیزات',brand:'برند',options:'اندازه',colors:'رنگ',level:'سطح',material:'جنس'};
 const results=base.filter(p=>{
 if(!norm(filters.q).split(/\s+/).every(t=>searchText(p).includes(t)))return false;
 if(filters.options&&sizeAvailability(p,filters.options)===0)return false;
 if((filters.min||filters.max)&&(+filters.min>displayPrice(p)||(filters.max&&+filters.max<displayPrice(p))))return false;
 return Object.keys(labels).every(k=>!filters[k]||field(p,k).includes(filters[k]));
 });
 if(filters.sort==='high')results.sort((a,b)=>displayPrice(b)-displayPrice(a));
 if(filters.sort==='popular')results.sort((a,b)=>Number(!!b.bestSeller)-Number(!!a.bestSeller)||(b.reviews||0)-(a.reviews||0));
 if(filters.sort==='low')results.sort((a,b)=>displayPrice(a)-displayPrice(b));if(filters.sort==='new')results.sort((a,b)=>Number(!!b.isNew)-Number(!!a.isNew)||(b.listedOn||"").localeCompare(a.listedOn||"")||b.id-a.id);
 return <section className="wrap discovery"><h1 dir="auto" className={sport>=0&&!brand?"sport-photo-heading":""}>{sport>=0&&!brand&&<SportsPhoto sport={sports[sport].key} priority/>}{title||displayPersian(brand)||sports[sport]?.name||'کاتالوگ تجهیزات'}</h1>{brand&&<p>مدل‌های ثبت‌شده با نام {displayPersian(brand)} در {unique(base.map(p=>sports[p.sport].name)).join('، ')}. مشخصات و منبع هر مدل در صفحهٔ کالا آمده است.</p>}{sport>=0&&<p>{sports[sport].family} · {sports[sport].range}</p>}{sport>=0&&!brand&&<BrandRail list={list} sport={sport}/>}{(footballBoots||sports[sport]?.key==='football')&&<div className="boot-links"><a className="outline" href="#/collection/football-boots">همهٔ کفش‌های فوتبال</a>{footballBoots&&['FG','AG','TF','SG','IC'].map(code=><button key={code} aria-pressed={filters.surface===code} onClick={()=>update('surface',filters.surface===code?'':code)}>{({FG:"چمن طبیعی",AG:"چمن مصنوعی بلند",TF:"چمن کوتاه",SG:"زمین نرم",IC:"سالن"})[code]}</button>)}</div>}{footballBoots&&<BootFinder products={base} filters={filters} onApply={values=>{set(values);more(24)}}/>}{footballBoots&&<div ref={comparisonView}><BootComparison products={comparison.map(id=>base.find(p=>p.id===id)).filter(Boolean)} onRemove={toggleComparison}/></div>}<input className="discovery-search" value={filters.q||''} onChange={e=>update('q',e.target.value)} placeholder="نام، مدل یا مشخصات فنی…" aria-label="جست‌وجوی کاتالوگ"/><details open className="facets"><summary>فیلترهای تخصصی</summary><div>{Object.entries(labels).map(([k,label])=>{if(k==='sport'&&sport>=0||k==='brand'&&brand)return null;const arr=unique(base.flatMap(p=>field(p,k)));if(!arr.length)return null;return <label key={k}>{label}<select value={filters[k]||''} onChange={e=>update(k,e.target.value)}><option value="">همه</option>{arr.map(v=><option key={v} value={v}>{displayPersian(k==='options'?formatProductSize(v):v)}</option>)}</select></label>})}{[['min','حداقل قیمت نمونه (تومان)'],['max','حداکثر قیمت نمونه (تومان)']].map(([k,l])=><label key={k}>{l}<input type="number" min="0" value={filters[k]||''} onChange={e=>update(k,e.target.value)}/></label>)}<label>ترتیب نمایش<select value={filters.sort||''} onChange={e=>update('sort',e.target.value)}><option value="">ویترین</option><option value="low">کمترین قیمت</option><option value="high">بیشترین قیمت</option>{base.some(p=>p.bestSeller||p.reviews>0)&&<option value="popular">پرفروش و محبوب</option>}<option value="new">جدیدترین</option></select></label><button onClick={()=>{set({});more(24)}}>پاک کردن فیلترها</button></div></details><p aria-live="polite">{fa(results.length)} مدل</p>{footballBoots&&comparison.length>0&&<button type="button" className="outline" onClick={()=>comparisonView.current.scrollIntoView({block:"start"})}>دیدن مقایسه ({fa(comparison.length)} از ۲)</button>}<div className="grid">{results.slice(0,visible).map(p=><Tile key={p.id} p={p} onCompare={footballBoots?toggleComparison:undefined} compared={comparison.includes(p.id)} comparisonFull={comparison.length===2}/>)}</div>{results.length>visible&&<button onClick={()=>more(visible+24)}>نمایش بیشتر</button>}{!results.length&&<p>مدلی با این مشخصات ثبت نشده است. <a href="#/request/2">درخواست تأمین اختصاصی ←</a></p>}</section>
}
