import React from 'react';
import {sports} from './catalog.js';
import {isBallProduct} from './productMedia.js';
import {ProductStudio} from './ProductStudio.jsx';
import {Discovery} from './Discovery.jsx';
import './ballCollections.css';

const route='#/collection/balls';
const priority=['football','volleyball','futsal','basketball','handball','tennis','table-tennis','rugby'];
const names={'table-tennis':'توپ پینگ‌پنگ',tennis:'توپ تنیس',padel:'توپ پدل'};
const fa=n=>n.toLocaleString('fa-IR');

export function ballCollections(list){
 const groups=new Map();
 for(const product of list){
  if(!isBallProduct(product))continue;
  const keys=new Set([sports[product.sport]?.key,...(product.ballSports||[])]);
  for(const key of keys){
   const sport=sports.find(item=>item.key===key);
   if(!sport)continue;
   if(!groups.has(key))groups.set(key,{key,title:names[key]||'توپ '+sport.name,products:[]});
   groups.get(key).products.push(product);
  }
 }
 return [...priority.map(key=>groups.get(key)).filter(Boolean),...[...groups.values()].filter(group=>!priority.includes(group.key))];
}

export function BallCategories({list,compact=false,active}){
 const groups=ballCollections(list);
 const visible=compact?groups.slice(0,8):groups;
 const cover=compact?groups[0]?.products.find(p=>p.images[0]?.startsWith('/')):null;
 if(!groups.length)return null;
 return <section className={'ball-categories '+(compact?'ball-categories-home':'wrap')} aria-label="دسته‌های توپ ورزشی">
  <header><h2>{compact?'توپ‌های ورزشی':'انتخاب رشته'}</h2><a href={route} target={compact?'_blank':undefined} rel={compact?'noopener':undefined} aria-current={active===''?'page':undefined}>همهٔ توپ‌ها ←</a></header>
  {cover&&<a className="ball-catalog-banner" href={route} target="_blank" rel="noopener">
   <ProductStudio src={cover.images[0]} allowOriginal sizes="140px"/>
   <span><strong>همهٔ مدل‌های توپ</strong><small>مشاهدهٔ مجموعه در تب جدید ↗</small></span>
  </a>}
  <div className="ball-category-grid">{visible.map(group=>{
   const cover=group.products.find(p=>p.images[0]?.startsWith('/'))||group.products[0];
   return <a key={group.key} href={route+'/'+group.key} aria-current={active===group.key?'page':undefined}>
    <ProductStudio src={cover.images[0]} allowOriginal sizes="140px"/>
    <div><strong>{group.title}</strong><small>{fa(group.products.length)} مدل</small></div>
    <span aria-hidden="true">←</span>
   </a>;
  })}</div>
 </section>;
}

export function BallCollection({list,group}){
 const groups=ballCollections(list);
 const active=groups.find(entry=>entry.key===group);
 return <><BallCategories list={list} active={active?.key||''}/><Discovery key={active?.key||'balls'} title={active?.title||'همهٔ توپ‌های ورزشی'} list={active?.products||list.filter(isBallProduct)}/></>;
}
