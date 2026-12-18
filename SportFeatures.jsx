import React from 'react';
import {sports} from './catalog.js';
import {SportsPhoto} from './SportsPhoto.jsx';
import {Icon} from './Shop.jsx';
import './sportFeatures.css';

const highlights=[
  ['volleyball','قدرت هر اسپک'],
  ['badminton','سرعت روی تور'],
  ['boxing','تمرین در رینگ'],
  ['weightlifting','قدرت در دستان تو']
];

export function SportFeatures(){
 return <section className="sport-features" aria-label="رشته‌های منتخب">
   {highlights.map(([key,title])=><a href={'#/sport/'+key} key={key}>
     <SportsPhoto sport={key}/>
     <span>{sports.find(s=>s.key===key).name}</span>
     <strong>{title}</strong>
   </a>)}
 </section>
}

const services=[
 ['quote','پیش‌فاکتور','ثبت درخواست قیمت','/request/0'],
 ['bag','سفارش عمده','تعداد و مدل دلخواه','/request/1'],
 ['search','واردات اختصاصی','جست‌وجوی مدل خاص','/request/2'],
 ['sliders','تجهیز باشگاه','برنامه‌ریزی برای مجموعه‌ها','/request/3'],
 ['heart','علاقه‌مندی‌ها','ذخیرهٔ انتخاب‌ها','/favorites'],
 ['user','پشتیبانی','ارتباط با فروشگاه','/request/4']
];

export function StoreServices(){
 return <section className="store-services">
   <h2>چرا اسپرتیوا؟</h2>
   <div>{services.map(([icon,title,detail,route])=><a href={'#'+route} key={route}>
     <i><Icon name={icon}/></i><strong>{title}</strong><small>{detail}</small>
   </a>)}</div>
 </section>
}
