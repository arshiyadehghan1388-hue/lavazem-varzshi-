import {displayPersian} from './displayPersian.js';
import {sizeAvailability} from './sizeStock.js';
import {isBallProduct,isFootwearOrKit} from './productMedia.js';
import {displayPrice,isReplicaBoot,priceQualifier} from './displayCatalog.js';
import {ProductStudio} from './ProductStudio.jsx';
import React,{useContext,useEffect,useRef,useState} from 'react';
import {sports} from './catalog.js';
export const Shop=React.createContext({});
const digits=n=>Number(n).toLocaleString('fa-IR');
const icons={eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',star:'m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',spark:'M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z',check:'m4 12 5 5L20 6',sliders:'M3 7h6m4 0h8M3 17h10m4 0h4 M9 4v6m6 4v6',quote:'M3 4h18v13H9l-5 4v-4H3z M7 9h10m-10 4h6',search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',heart:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 0 8 8 15 8-7 12-11 8-15z',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21c0-8 18-8 18 0',bag:'M4 8h16l1 13H3L4 8z M8 8V6a4 4 0 0 1 8 0v2',menu:'M3 6h18 M3 12h18 M3 18h18'};
export function Icon({name}){return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>}
export function Brand(){return <a className="sport-brand" href="#/" aria-label="صفحه اصلی اسپرتیوا" dir="ltr"><i aria-hidden="true"/>اسپرتیوا</a>}
export function Navigation({bag,list,route}){
 const [panel,set]=useState(''),[term,search]=useState('');const header=useRef();
 useEffect(()=>{set('');search('')},[route]);
 useEffect(()=>{const close=e=>{if(e.key==='Escape'||(e.type==='pointerdown'&&!header.current.contains(e.target)))set('')};document.addEventListener('keydown',close);document.addEventListener('pointerdown',close);return()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',close)}},[]);
 function toggle(key){set(panel===key?'':key)}
 return <nav ref={header} className="sport-nav" onClick={e=>{if(e.target.closest('a'))set('')}}><Brand/><button className="search-pill" onClick={()=>toggle('search')}><Icon name="search"/> جست‌وجو در محصولات اسپرتیوا…</button><button className="browse" aria-expanded={panel==='menu'} onClick={()=>toggle('menu')}><Icon name="menu"/> رشته‌ها</button><div className="navlinks"><a href="#/catalog">فروشگاه</a><a href="#/collection/football-boots">استوک فوتبال</a><a href="#/kits">کیت ورزشی</a><a href="#/brands">برندها</a><a href="#/services">خدمات واردات</a><a href="#/about">درباره ما</a></div><div className="tools"><button aria-label="جست‌وجو" aria-expanded={panel==='search'} onClick={()=>toggle('search')}><Icon name="search"/></button>{[['heart','favorites','علاقه‌مندی‌ها'],['user','account','حساب کاربری'],['bag','cart','سبد خرید']].map(([icon,path,label])=><a key={path} aria-label={label} title={label} href={'#/'+path}><Icon name={icon}/>{icon==='bag'&&<small>{digits(bag.reduce((n,x)=>n+x.qty,0))}</small>}</a>)}</div>
 {panel&&<div className="nav-panel">{panel==='menu'?<div className="sport-menu"><a href="#/collection/accessories">مچ‌بند، کیف و دستکش</a><a href="#/collection/balls">توپ‌های ورزشی</a><a href="#/kits">فروشگاه کیت ورزشی</a>{[...new Set(sports.map(s=>s.family))].map(group=><section key={group}><strong>{group}</strong>{sports.filter(s=>s.family===group).map(s=><a key={s.key} href={'#/sport/'+s.key}>{s.name}</a>)}</section>)}</div>:<><input aria-label="جست‌وجوی نام یا رشته" autoFocus placeholder="نام محصول یا رشته را بنویسید…" value={term} onChange={e=>search(e.target.value)}/>{term.trim()&&<div className="results">{list.filter(p=>[p.name,p.sourceName,p.brand,p.sku,p.kind,p.spec,sports[p.sport].name].join(' ').toLowerCase().includes(term.trim().toLowerCase())).slice(0,8).map(p=><a key={p.id} href={'#/product/'+p.id}>{p.name}</a>)}{!list.some(p=>[p.name,p.sourceName,p.brand,p.sku,p.kind,p.spec,sports[p.sport].name].join(' ').toLowerCase().includes(term.trim().toLowerCase()))&&'محصولی پیدا نشد.'}</div>}</>}</div>}</nav>
}
export function Tile({p,onCompare,compared=false,comparisonFull=false}){
 const {add,favorites,toggle}=useContext(Shop);
 const [added,setAdded]=useState(false);
 const preview=useRef(null);
 useEffect(()=>{if(!added)return;const t=setTimeout(()=>setAdded(false),1400);return()=>clearTimeout(t)},[added]);
 const url='#/product/'+p.id;
 const description=p.description?.trim();
 const kitDetails=[p.kitType,p.team,p.season&&'فصل '+p.season].filter(Boolean).join(' · ');
 const summary=p.kitGroup&&kitDetails&&!/[\u0600-\u06ff]/.test(description||'')?kitDetails:description||p.spec?.trim();
 const sale=p.price>0&&p.oldPrice>p.price;
 const favorite=favorites.includes(p.id);
 const badge=p.bestSeller?['star','پرفروش']:(p.featured||sale)?['spark','ویژه']:p.isNew?['spark','جدید']:null;
 const size=p.options?.find(value=>sizeAvailability(p,value)!==0);
 const addItem=()=>{if(Object.keys(p.sizeStock||{}).length){location.hash="/product/"+p.id;return;}add(p,[p.referenceEuro?'سایز با هماهنگی':p.options?.[0],p.referenceEuro?p.colors?.join(' / '):p.colors?.[0]].filter(Boolean).join('، '),p.referenceEuro?undefined:size);setAdded(true)};
 return <article className={p.surface==="IC"?"tile equipment-card futsal-card":"tile equipment-card"}>
   <div className={isFootwearOrKit(p)?"equipment-image apparel-frame":"equipment-image"}>
     <a className="photo-link" href={url} aria-label={'مشاهدهٔ '+p.name}>
       <ProductStudio allowOriginal={isBallProduct(p)} src={p.images[0]} fallback={p.surface==="IC"?p.images[1]:undefined} alt={p.name}/>
       <span className="inspect"><Icon name="eye"/>مشاهدهٔ کالا</span>
     </a>
     <button className="save-product" aria-label={(favorite?'حذف از علاقه‌مندی‌ها: ':'افزودن به علاقه‌مندی‌ها: ')+p.name} aria-pressed={favorite} onClick={()=>toggle(p.id)}><Icon name="heart"/></button>
     {badge&&<span className="edition"><Icon name={badge[0]}/>{badge[1]}</span>}
   </div>
   <div className="equipment-info">
     <div className="maker-line">{p.brand?<a dir="auto" href={'#/brand/'+encodeURIComponent(p.brand)}>{displayPersian(p.brand)}</a>:<span>{sports[p.sport].name}</span>}{p.rating>0&&<span className="score"><Icon name="star"/>{digits(p.rating)}</span>}</div>
     <h3><a dir="auto" href={url} title={p.name}>{p.name}</a></h3>
     {isReplicaBoot(p)&&<div className="stock-status"><strong>های‌کپی · غیراصل</strong></div>}{p.surface&&<button type="button" className="boot-details" onClick={()=>preview.current.showModal()}>مشاهدهٔ سریع</button>}
     {p.surface&&<dialog ref={preview} className="boot-preview" aria-label={p.name}><form method="dialog"><button aria-label="بستن">×</button></form><h3>{p.name}</h3><ProductStudio allowOriginal={isBallProduct(p)} src={p.images[0]} fallback={p.surface==="IC"?p.images[1]:undefined} alt={p.name} sizes="480px"/><p>{p.spec}</p><p>{digits(displayPrice(p))} تومان{!p.price&&' · '+priceQualifier(p)}</p><a className="outline" href={url} onClick={()=>preview.current.close()}>جزئیات و انتخاب سایز ←</a></dialog>}<div className="stock-status"><i aria-hidden="true"/>{p.stock===0?'ناموجود':p.stock>0?digits(p.stock)+' عدد موجود':'موجودی با استعلام'}</div>
     {summary&&<div className="card-details">
       <p dir="auto" title={summary}>{summary}</p>
       <a href={url} aria-label={'توضیحات کامل '+p.name}>توضیحات کامل ←</a>
     </div>}
     {p.kitGroup&&summary!==kitDetails&&<small>{[p.team,displayPersian(p.season),p.kitType,p.edition].filter(Boolean).join(" · ")}</small>}{!isReplicaBoot(p)&&p.referenceListEuro>p.referenceEuro&&<small>تخفیف در فروشگاه مرجع {digits(Math.round((1-p.referenceEuro/p.referenceListEuro)*100))}٪</small>}<div className="equipment-price">{p.price?<><strong>{digits(p.price)} <small>تومان</small></strong>{sale&&<span className="markdown"><del>{digits(p.oldPrice)}</del><b>{digits(Math.round(100*(1-p.price/p.oldPrice)))}٪</b></span>}</>:<strong>{digits(displayPrice(p))} <small>تومان · {priceQualifier(p)}</small></strong>}</div>
     {onCompare&&<button type="button" className="compare-toggle" disabled={comparisonFull&&!compared} aria-pressed={compared} onClick={()=>onCompare(p.id)}>{compared?"حذف از مقایسه":"مقایسه"}</button>}<button className="action-buy" disabled={p.stock===0} onClick={addItem}><Icon name={added?'check':'bag'}/>{added?'به سبد اضافه شد':'افزودن به سبد'}</button>
   </div>
 </article>
}
export function Account(){const [name,set]=useState(()=>localStorage.getItem('sportiva-name')||''),[saved,done]=useState(false);return <section className="wrap narrow"><h1>حساب کاربری</h1><form className="panel" onSubmit={e=>{e.preventDefault();localStorage.setItem('sportiva-name',name);done(true)}}><label>نام نمایشی در این دستگاه<input required value={name} onChange={e=>{set(e.target.value);done(false)}}/></label><button className="cta">ذخیره نام</button>{saved&&<p role="status">نام شما ذخیره شد.</p>}</form></section>}
