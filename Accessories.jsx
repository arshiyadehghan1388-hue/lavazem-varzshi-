import React from 'react';
import {Discovery} from './Discovery.jsx';
import {ProductStudio} from './ProductStudio.jsx';
import './accessories.css';

const route='#/collection/accessories';
const categories=[
 ['wristbands','مچ‌بند ورزشی','مچ‌بند نخی، عرق‌گیر و بند تمرین قدرتی'],
 ['bags','کیف‌های ورزشی','ساک باشگاه، کوله و کیف کفش'],
 ['gloves','دستکش‌های ورزشی','برای تمرین، دوچرخه‌سواری و هوای سرد'],
 ['goalkeeper','دستکش دروازه‌بانی','مدل‌های تمرین و مسابقهٔ فوتبال'],
];
const fa=n=>n.toLocaleString('fa-IR');

export function AccessoryCategories({list,compact=false,active}){
 return <section className={'accessory-categories'+(compact?'':' wrap')} aria-label="دسته‌های لوازم ورزشی">
  <header><h2>{compact?'لوازم ورزشی':'دسته‌های لوازم ورزشی'}</h2><a href={route} aria-current={active===''?'page':undefined}>همهٔ لوازم ←</a></header>
  <div className="accessory-grid">{categories.map(([id,label,description])=>{
   const products=list.filter(p=>p.accessoryGroup===id);
   if(!products.length)return null;
   return <a key={id} href={route+'/'+id} aria-current={active===id?'page':undefined}>
    <ProductStudio src={products[0].images[0]} sizes="(max-width:620px) 42vw, 22vw"/>
    <div><strong>{label}</strong><p>{description}</p><small>{fa(products.length)} مدل <span aria-hidden="true">←</span></small></div>
   </a>;
  })}</div>
 </section>;
}

export function AccessoryCollection({list,group}){
 const active=categories.find(([id])=>id===group);
 const products=list.filter(p=>p.accessoryGroup&&(!active||p.accessoryGroup===group));
 return <><AccessoryCategories list={list} active={active?.[0]||''}/><Discovery key={active?.[0]||'accessories'} title={active?.[1]||'همهٔ لوازم ورزشی'} list={products}/></>;
}
