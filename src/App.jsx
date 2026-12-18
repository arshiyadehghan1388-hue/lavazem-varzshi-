import {AccessoryCollection} from './Accessories.jsx';
import {BallCollection} from './BallCollections.jsx';
import Admin from "./Admin.jsx";
import {sizeAvailability} from './sizeStock.js';
import {featuredProducts} from './featuredProducts.js';
import {CartSummary} from './CartSummary.jsx';
import {Kits} from './Kits.jsx';
import {localizeCatalogItem} from './displayCatalog.js';
import {PhotoCredits} from './SportsPhoto.jsx';
import {Market,shoes} from './Market.jsx';
import {Brands,Discovery} from './Discovery.jsx';
import {GearEdit,SportWall,PageShell} from './Editorial.jsx';
import {ProductView as Product} from './ProductView.jsx';
import {Shop,Brand,Tile,Navigation,Account} from './Shop.jsx';
import Entrance from './Entrance.jsx';
import React,{useEffect,useState} from 'react';
import {sports,seed} from './catalog.js';
const fa=n=>Number(n).toLocaleString('fa-IR');
const types=['مشاوره و پیش‌فاکتور','استعلام عمده','واردات اختصاصی','تأمین باشگاهی و سازمانی','پشتیبانی'];
const link=(route)=>{location.hash=route};
async function api(data,key=''){
 const adminKey=key.trim();
 const res=await fetch('/api/store',{method:data?'POST':'GET',headers:{...(data&&{'Content-Type':'application/json'}),...(adminKey&&{Authorization:'Bearer '+adminKey})},body:data?JSON.stringify(data):undefined});
 const reply=await res.json();
 if(!res.ok)throw Error(reply.error||'ثبت انجام نشد. اطلاعات و اتصال را بررسی کنید.');
 return reply;
}
function Shelf({title,list,styleName=""}){return <section className={"wrap shelf "+styleName}><header><h2>{title}</h2><a href="#/catalog">همه تجهیزات ←</a></header><div className="grid">{list.map(p=><Tile key={p.id} p={p}/>)}</div></section>}
function Inquiry({initial=0,product,cart,onDone}){
 const [status,setStatus]=useState(''),[receipt,setReceipt]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);try{
 const form=Object.fromEntries(new FormData(e.target));const r=await api({...form,type:cart?'order':'request',items:cart,subject:cart?'درخواست سفارش فروشگاه':form.subject+(product?' — '+product.name:'')});setReceipt(r.id);onDone?.();
 }catch(err){setStatus(err.message)}finally{setBusy(false)}}
 if(receipt)return <div className="receipt" role="status"><h2>درخواست شما ثبت شد</h2>کد پیگیری <b dir="ltr">{receipt}</b></div>;
 return <form className="panel" onSubmit={submit}><h2>{cart?'ثبت سفارش':'درخواست همکاری و واردات'}</h2>{!cart&&<label>موضوع<select name="subject" defaultValue={types[initial]}>{types.map(x=><option key={x}>{x}</option>)}</select></label>}{product&&<p>{product.name}</p>}<label>نام یا نام مجموعه<input required name="name" autoComplete="name"/></label><label>شماره تماس یا ایمیل<input name="contact" required dir="auto"/></label><label>{cart?'نشانی تحویل و توضیحات':'تجهیزات، تعداد و جزئیات درخواست'}<textarea required name="message" rows="4"/></label><button className="cta" disabled={busy||Boolean(cart&&!cart.length)}>{busy?'در حال ثبت…':cart?'ثبت نهایی سفارش':'ارسال درخواست'}</button><p role="status">{status}</p></form>
}
export default function App(){
 const [route,go]=useState(location.hash.slice(1)||'/'),[changes,setChanges]=useState({}),[toast,notify]=useState('');
 const [favorites,setFavorites]=useState(()=>{try{return JSON.parse(localStorage.getItem('sportiva-favorites'))||[]}catch{return []}});useEffect(()=>{localStorage.setItem('sportiva-favorites',JSON.stringify(favorites))},[favorites]);function toggle(id){setFavorites(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])}
 const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('fitzone-cart'))||[]}catch{return []}});
 const reload=()=>api().then(d=>setChanges(d.changes));useEffect(()=>{reload().catch(()=>notify('اتصال به سرویس ثبت سفارش برقرار نشد'));const nav=()=>{go(location.hash.slice(1)||'/');window.scrollTo(0,0)};window.addEventListener('hashchange',nav);return()=>window.removeEventListener('hashchange',nav)},[]);
 useEffect(()=>{localStorage.setItem('fitzone-cart',JSON.stringify(cart))},[cart]);useEffect(()=>{if(toast){const t=setTimeout(()=>notify(''),2500);return()=>clearTimeout(t)}},[toast]);
 const map=new Map(seed.map(p=>[p.id,p]));Object.entries(changes).forEach(([id,p])=>p?map.set(+id,p):map.delete(+id));for(const [id,item] of map)map.set(id,localizeCatalogItem(item));const list=[...map.values()],bag=cart.filter(x=>map.has(x.id));
 const [,page,id,sub]=route.split('/'),sport=sports.findIndex(s=>s.key===id),p=map.get(+id);
 function add(p,option,size){if(p.stock===0||sizeAvailability(p,size)===0)return;const key=p.id+'-'+option;setCart(prev=>prev.some(x=>x.key===key)?prev.map(x=>x.key===key?{...x,qty:Math.min(999,x.qty+1)}:x):[...prev,{key,id:p.id,option,size,qty:1}]);notify('به سبد خرید اضافه شد')}
 if(page==='admin')return <Admin list={list} reload={reload} api={api}/>;
 return <Shop.Provider value={{add,favorites,toggle}}><Navigation list={list} bag={bag} route={route}/><PageShell page={page}>
 {!page?<Market list={list}/>:
 page==='kits'?<Kits key={route} list={list} group={id||''}/>:page==='credits'?<PhotoCredits/>:page==='brands'?<Brands list={list}/>:page==='collection'&&id==='accessories'?<AccessoryCollection list={list} group={sub}/>:page==='collection'&&id==='balls'?<BallCollection list={list} group={sub}/>:page==='collection'||page==='brand'||page==='catalog'||(page==='sport'&&sport>=0)?<Discovery key={route} title={page==='collection'&&id==='football-boots'?'استوک و کفش فوتبال':page==='collection'&&id==='featured'?'منتخب کفش و پوشاک':undefined} list={page==='collection'&&id==='featured'?featuredProducts(list):page==='collection'&&id==='football-boots'?list.filter(p=>p.collection==='football-boots'):page==='collection'&&id==='shoes'?list.filter(shoes):list} sport={page==='sport'?sport:page==='brand'?sports.findIndex(s=>s.key===sub):-1} brand={page==='brand'?decodeURIComponent(id||''):''}/>:
 page==='favorites'?<><Shelf title="علاقه‌مندی‌های شما" list={list.filter(p=>favorites.includes(p.id))}/>{!list.some(p=>favorites.includes(p.id))&&<p className="wrap">با لمس قلب روی هر کالا، آن را اینجا ذخیره کنید.</p>}</>:page==='account'?<Account/>:page==='product'&&p?<><Product key={id} p={p} add={add}/><section className="wrap feedback"><h2>نظرات کاربران</h2><p>{p.rating?'★ '+fa(p.rating)+' از ۵ · '+fa(p.reviews)+' امتیاز':'هنوز امتیازی ثبت نشده است.'}</p>{p.comments?.map((c,i)=><p key={i}>{c.text||String(c)}</p>)}</section><Shelf title="محصولات مشابه" list={list.filter(x=>x.sport===p.sport&&x.id!==p.id).slice(0,4)}/></>:page==='request'?<section className="wrap narrow"><Inquiry key={route} initial={Number(id)||0} product={map.get(+sub)}/></section>:
 page==='cart'?<section className="wrap narrow"><h1>سبد خرید</h1>{bag.length?<><CartSummary items={bag} products={map} onQuantity={(key,value)=>setCart(prev=>prev.map(line=>line.key===key?{...line,qty:Math.min(999,Math.max(1,Math.floor(Number(value)||1)))}:line))} onRemove={key=>setCart(prev=>prev.filter(line=>line.key!==key))}/><a className="cta" href="#/checkout">ادامه ثبت سفارش</a></>:<a href="#/catalog">سبد خالی است · مشاهده محصولات ←</a>}</section>:
 page==='checkout'?<section className="wrap narrow">{bag.length>0&&<CartSummary items={bag} products={map}/>}<Inquiry cart={bag} onDone={()=>setCart([])}/></section>:
 <section className="wrap narrow"><h1>{page==='about'?'درباره اسپرتیوا':'واردات و تأمین تجهیزات'}</h1><p>اسپرتیوا برای ورزشکاران، مدارس، تیم‌ها و مدیران باشگاه یک مسیر مشترک برای انتخاب کالا و درخواست تأمین فراهم می‌کند.</p>{types.slice(0,4).map((t,i)=><a className="serviceLink" key={t} href={'#/request/'+i}><h2>{t}</h2><p>{['فهرست تجهیزات و بودجه را برای بررسی مشخصات و صدور پیش‌فاکتور ارسال کنید.','تعداد مورد نیاز و مدل‌های مدنظر را برای دریافت قیمت عمده مشخص کنید.','کشور مبدأ، برند و زمان تحویل دلخواه را برای بررسی امکان واردات مستقیم اعلام کنید.','ابعاد فضای تمرین، رشته‌ها و ظرفیت مجموعه را برای برنامه تجهیز ثبت کنید.'][i]}</p>←</a>)}</section>}
 </PageShell><footer><Brand/><a href="#/credits">عکاسان و مجوزها</a><a href="#/about">درباره مجموعه</a><a href="#/request/4">پشتیبانی</a><a href="#/admin">پنل مدیریت</a><a href="#/brands">راهنمای برندها</a><a href="#/services">خدمات واردات</a><small>مدل‌های مرجع و کالاهای نمایشی · قیمت فروش و موجودی با استعلام</small></footer>{toast&&<aside role="status">{toast}</aside>}</Shop.Provider>
}

