import {displayPersian} from './displayPersian.js';
import {sizeAvailability} from './sizeStock.js';
import React,{useState} from 'react';
import {ProductStudio} from './ProductStudio.jsx';
import {SportsPhoto} from './SportsPhoto.jsx';
import {Discovery} from './Discovery.jsx';
import './kits.css';

const tabs=[['','همهٔ کیت‌ها'],['club','باشگاهی'],['national','ملی'],['retro','رترو'],['other','سایر ورزش‌ها']];

export function Kits({list,group=''}){
  const selection=list.filter(p=>p.kitGroup&&(!group||p.kitGroup===group));
  return <section className={'kit-store '+(group==='retro'?'kit-retro':'')}>
    <header className="kit-hero"><SportsPhoto sport="team" priority/><div><h1>فروشگاه کیت ورزشی</h1><p>پیراهن باشگاهی، ملی و لباس تمرین</p></div></header>
    <div className="wrap">
      <div className="kit-tabs" aria-label="مجموعه‌های کیت">{tabs.map(([key,label])=><a key={key} href={'#/kits'+(key?'/'+key:'')} aria-current={group===key?'page':undefined}>{label}</a>)}</div>
      {group==='retro'&&<div className="kit-retro-note"><h2>کلکسیون پیراهن‌های تاریخی</h2><p>دهه‌های ۱۹۸۰، ۱۹۹۰ و ۲۰۰۰، کلاسیک جام جهانی و پیراهن‌های باشگاهی</p><p>در حال حاضر کیت رتروی تأییدشده برای نمایش ثبت نشده است.</p><a className="outline" href="#/request/2">درخواست تأمین کیت تاریخی</a></div>}
      {selection.length>0&&<Discovery key={group} title={tabs.find(([key])=>key===group)?.[1]} list={selection}/>}
    </div>
  </section>;
}

export function CustomizeKit({product,add}){
  const [name,setName]=useState(''),[number,setNumber]=useState(''),[size,setSize]=useState('');
  return <form className="kit-custom" onSubmit={event=>{
    event.preventDefault();
    add(product,[size&&'سایز '+displayPersian(size),product.edition,name&&'نام چاپ '+name.trim(),number&&'شماره '+number].filter(Boolean).join(' · '),size);
  }}>
    <h2>شخصی‌سازی پیراهن</h2>
    <div className="kit-preview"><ProductStudio src={product.images[0]} alt={product.name}/><span><bdi>{name}</bdi><strong>{number}</strong></span></div>
    <small>پیش‌نمایش تقریبی چاپ روی مدل انتخاب‌شده</small>
    <div className="kit-custom-fields">
      <label>نام روی لباس<input value={name} onChange={e=>setName(e.target.value)} maxLength={18}/></label>
      <label>شماره<input value={number} onChange={e=>setNumber(e.target.value)} inputMode="numeric" pattern="[0-9۰-۹٠-٩]{1,2}" maxLength={2}/></label>
      <label>سایز درخواستی<select required value={size} onChange={e=>setSize(e.target.value)}><option value="">انتخاب سایز</option>{(product.options?.length?product.options:['XS','S','M','L','XL','XXL']).map(value=><option key={value} value={value} disabled={sizeAvailability(product,value)===0}>{displayPersian(value)}{sizeAvailability(product,value)===0?" · ناموجود":""}</option>)}</select></label>
    </div>
    <button className="cta" disabled={product.stock===0}>افزودن کیت به سبد</button>
  </form>;
}
