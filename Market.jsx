import {AccessoryCategories} from './Accessories.jsx';
import {BallCategories} from './BallCollections.jsx';
import {featuredProducts} from './featuredProducts.js';
import {MarketCover} from './MarketCover.jsx';
import './sportivaRefresh.css';
import {CollectionBanners} from './CollectionBanners.jsx';
import {SportFeatures,StoreServices} from './SportFeatures.jsx';
import {SportsPhoto} from './SportsPhoto.jsx';
import React from 'react';
import {sports} from './catalog.js';
import {Tile,Icon} from './Shop.jsx';
import {Rail,BrandRail} from './Rails.jsx';
export const shoes=p=>p.collection==='shoes'||p.category==='کفش'||/wrestling shoes|taekwondo shoes|gymnastics shoes/i.test(p.name);
function MerchRow({title,items,href}){const localItems=items.filter(product=>product.images[0]?.startsWith("/"));if(!localItems.length)return null;return <section className="merch-row"><header><h2>{title}</h2><a href={href}>مشاهدهٔ همه ←</a></header><Rail label={title} styleName="merch">{localItems.slice(0,14).map(p=><Tile key={p.id} p={p}/>)}</Rail></section>}
export function Market({list}){
 const foot=list.filter(shoes).sort((a,b)=>Number(!!b.collection)-Number(!!a.collection)),getSport=key=>list.filter(p=>sports[p.sport].key===key);
 const cards=[['استایلت کامل کن','کفش ورزشی','/collection/shoes'],['برای هر مسابقه','تجهیزات فوتبال','/sport/football'],['قدرت در هر تکرار','تمرین قدرتی','/sport/fitness'],['به آب بزن','تجهیزات شنا','/sport/swimming'],['برای روزهای بیرون','کوهنوردی','/sport/outdoor']];
 return <div className="market"><MarketCover/>
 <div className="benefits">{[['bag','ثبت سفارش','/cart'],['search','استعلام قیمت','/request/1'],['menu','واردات اختصاصی','/request/2'],['heart','تجهیز باشگاه','/services'],['user','پشتیبانی مشتریان','/request/4']].map(([ic,t,url])=><a key={t} href={'#'+url}><Icon name={ic}/>{t}</a>)}</div><div className="market-inner"><section className="circles"><header><h2>رشته‌ات را پیدا کن</h2><a href="#/catalog">مشاهدهٔ کاتالوگ ←</a></header><Rail label="رشته‌های ورزشی">{[...sports].sort((a,b)=>Number(b.key==='football')-Number(a.key==='football')).map(s=>{return <a key={s.key} href={'#/sport/'+s.key}><SportsPhoto sport={s.key} small/><span>{s.name}</span></a>})}</Rail></section>
 <MerchRow title="کفش‌های منتخب" href="#/collection/shoes" items={foot}/><MerchRow title="منتخب کفش و پوشاک" href="#/collection/featured" items={featuredProducts(list)}/><CollectionBanners list={list}/><div className="promo-grid">{cards.map(([t,sub,url])=><a key={t} href={'#'+url}><div><strong>{t}</strong><span>{sub}</span><small>خرید ←</small></div><SportsPhoto sport={url.split('/').pop()}/></a>)}</div>
 <MerchRow title="تجهیزات فوتبال" href="#/sport/football" items={getSport('football')}/><CollectionBanners list={list} team/><BallCategories list={list} compact/><AccessoryCategories list={list} compact/><MerchRow title="کیت‌های باشگاهی و ملی" href="#/kits" items={list.filter(p=>p.kitGroup==="club"||p.kitGroup==="national")}/><MerchRow title="جدیدترین تجهیزات" href="#/catalog" items={list.filter(p=>p.isNew).slice(-12).reverse()}/><a className="travel-banner" href="#/sport/outdoor"><div><h2>هرچی بخوای، همراهته!</h2><p>کوله و تجهیزات سفر</p></div><SportsPhoto sport="travel"/></a><SportFeatures/><MerchRow title="محبوب‌ترین انتخاب‌ها" href="#/catalog" items={list.filter(p=>p.reviews).sort((a,b)=>b.reviews-a.reviews)}/><MerchRow title="تجهیزات تخصصی" href="#/catalog" items={list.filter(p=>p.level)}/><MerchRow title="پیشنهادهای ویژه" href="#/catalog" items={list.filter(p=>p.oldPrice>p.price)}/><BrandRail list={list}/><StoreServices/></div><a className="support-float" href="#/request/4" aria-label="پشتیبانی مشتریان"><Icon name="user"/></a></div>
}

