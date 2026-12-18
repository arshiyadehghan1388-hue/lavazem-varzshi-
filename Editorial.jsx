import React,{useEffect,useRef,useState} from 'react';
import {sports} from './catalog.js';
const fa=n=>Number(n).toLocaleString('fa-IR');
export function GearEdit({products}){
 const choices=products.filter(p=>[100,130,150,160].includes(p.id));
 const [index,select]=useState(0),p=choices[index]||choices[0];
 if(!p)return null;
 return <section className="gear-edit wrap" aria-label="انتخاب تجهیزات"><div className="gear-info"><h2>تجهیزات از نزدیک</h2><h3>{p.name}</h3><p>{p.spec}</p><a className="cta" href={'#/product/'+p.id}>بررسی کالا ←</a></div><div className="gear-image"><img key={p.id} src={p.images[0]} alt={p.name} loading="lazy"/></div><div className="gear-picker">{choices.map((item,i)=><button key={item.id} aria-pressed={p.id===item.id} onClick={()=>select(i)}><img alt="" loading="lazy" src={item.images[0]}/><span>{sports[item.sport].name}</span></button>)}</div></section>
}
export function SportWall({products}){
 const [expanded,setExpanded]=useState(false);
 const artwork={basketball:'arena0.jpg',football:'sportiva-1-800.jpg',tennis:'sportiva-2-800.jpg',athletics:'hero0.jpg'};
 const order=['football','fitness','tennis','basketball',...sports.map(s=>s.key).filter(k=>!['football','fitness','tennis','basketball'].includes(k))];
 return <section className="wrap sport-wall"><header><h2>وارد زمین شو</h2><button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?'نمایش کمتر':'همهٔ '+fa(sports.length)+' رشته'} {expanded?'−':'+'}</button></header><div className="wall-grid">{order.slice(0,expanded?order.length:4).map(key=>{const idx=sports.findIndex(s=>s.key===key),s=sports[idx],item=products.find(p=>p.sport===idx&&p.id>=100)||products.find(p=>p.sport===idx);return <a key={key} href={'#/sport/'+key} className={artwork[key]?'wall-photo':'wall-object'}>{(artwork[key]||item)&&<img loading="lazy" alt="" src={artwork[key]?'/catalog/'+artwork[key]:item.images[0]}/>}<div><h3>{s.name}</h3><p>{s.range}</p></div><b aria-hidden="true">↙</b></a>})}</div></section>
}
export function PageShell({page,children}){
 const main=useRef(null);
 useEffect(()=>{const targets=main.current.querySelectorAll('.sport-wall,.gear-edit,.serviceBand,.shelf');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{transform:'translateY(12px)'},{transform:'none'}],{duration:380,easing:'ease-out'});observer.unobserve(e.target)}}));if(!matchMedia('(prefers-reduced-motion: reduce)').matches)targets.forEach(t=>observer.observe(t));return()=>observer.disconnect()},[page]);
 return <main ref={main} className={'page-'+(page||'home')}>{page&&<div className="backline"><a href="#/">اسپرتیوا</a><span>/</span><a href="#/catalog">فروشگاه</a></div>}{children}</main>
}

