import React,{useState} from 'react';
import {SportsPhoto} from './SportsPhoto.jsx';

const scenes=[
 {title:'برای روز مسابقه',description:'استوک مناسب زمینت را از میان مدل‌های چمن طبیعی، مصنوعی و سالن پیدا کن.',photo:'football',link:'/collection/football-boots',action:'دیدن کفش‌های فوتبال'},
 {title:'با رنگ تیمت بازی کن',description:'پیراهن‌های باشگاهی و ملی را بر اساس تیم، فصل و نسخه پیدا کن.',photo:'team',link:'/kits',action:'دیدن کیت‌ها'},
 {title:'تمرین را جدی بگیر',description:'تجهیزات تمرین، بدنسازی و آمادگی جسمانی برای برنامهٔ بعدی.',photo:'fitness',link:'/sport/fitness',action:'دیدن تجهیزات تمرین'}
];

export function MarketCover(){
 const [active,setActive]=useState(0);
 const scene=scenes[active];
 return <section className="market-cover" aria-label="مجموعه‌های ورزشی">
   <div className="cover-main">
     <SportsPhoto key={scene.photo} sport={scene.photo} priority/>
     <div className="cover-copy" key={scene.title}>
       <h1>{scene.title}</h1>
       <p>{scene.description}</p>
       <a className="cover-action" href={'#'+scene.link}>{scene.action} <span aria-hidden="true">↖</span></a>
     </div>
     <div className="cover-switch" aria-label="انتخاب مجموعه">
       {['فوتبال','کیت تیمی','تمرین'].map((label,i)=><button type="button" key={label} aria-pressed={i===active} onClick={()=>setActive(i)}>{label}</button>)}
     </div>
   </div>
   <div className="cover-side">
     <a href="#/kits"><SportsPhoto sport="team"/><strong>کیت‌های باشگاهی و ملی</strong><span aria-hidden="true">↖</span></a>
     <a href="#/sport/outdoor"><SportsPhoto sport="travel"/><strong>کوهنوردی و کمپینگ</strong><span aria-hidden="true">↖</span></a>
   </div>
 </section>;
}
