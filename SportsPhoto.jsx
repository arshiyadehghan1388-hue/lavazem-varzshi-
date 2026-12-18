import React from 'react';
import {sports} from './catalog.js';
import credits from './photographers.json';
import './sportsPhotography.css';

export function SportsPhoto({sport,small=false,priority=false}){
  if(!credits[sport])return null;
  const src='/sports/'+sport+(small?'-small':'')+'.webp';
  return <img className="sports-photo" src={src} alt="" decoding="async" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>;
}

export function PhotoCredits(){
  const titles={shoes:'کفش ورزشی',team:'زمین فوتبال',travel:'سفر و طبیعت'};
  return <section className="wrap narrow photo-credits">
    <h1>عکاسان و مجوز تصاویر ورزشی</h1>
    <p>تصاویر از ویکی‌مدیا کامنز دریافت شده‌اند. تغییرات شامل تنظیم اندازه، برش برای نمایش و تبدیل به WebP است. هر نسخهٔ ویرایش‌شده با همان مجوز عکس اصلی منتشر می‌شود.</p>
    {Object.entries(credits).map(([key,credit])=><article key={key}>
      <SportsPhoto sport={key} small/>
      <div><h2>{sports.find(s=>s.key===key)?.name||titles[key]}</h2>
      <bdi>{credit.artist}</bdi>
      <div><a href={credit.source}>عکس و اطلاعات اثر</a> · <a dir="ltr" href={credit.terms}>{credit.terms.split('/').filter(Boolean).slice(-2).join(' ').toUpperCase()}</a></div></div>
    </article>)}
  </section>
}
