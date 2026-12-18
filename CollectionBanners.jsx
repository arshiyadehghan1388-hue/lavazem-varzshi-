import React from 'react';
import {ProductStudio} from './ProductStudio.jsx';
import {SportsPhoto} from './SportsPhoto.jsx';
import './collectionBanners.css';

const footwear=[
  ['کتانی برای هر روز','کفش‌های ورزشی و روزمره','/collection/shoes',9090],
  ['آمادهٔ دویدن','تجهیزات دویدن','/sport/running','running'],
  ['استایل کلاسیک','کتانی سفید و قرمز','/product/9091',9091],
  ['قدم‌های راحت‌تر','کفش و تجهیزات پیاده‌روی','/sport/walking','walking'],
  ['آمادهٔ مسابقه','کفش استوک بیسبال','/product/9089',9089],
];
const football=[
  ['آمادهٔ ورود به زمین','تجهیزات فوتبال','/sport/football','football'],
  ['لباس تمرین لیورپول','پوشاک تیمی نیوبالانس','/product/'+parseInt('B07QSWHJ56',36),'B07QSWHJ56'],
  ['بازی داخل سالن','تجهیزات فوتسال','/sport/futsal','futsal'],
];

export function CollectionBanners({list,team=false}){
  return <section className={'collection-banners '+(team?'team-banners':'footwear-banners')} aria-label={team?'منتخب فوتبال و فوتسال':'منتخب کفش‌های ورزشی'}>
    {(team?football:footwear).map(([title,subtitle,route,art])=>{
      const product=list.find(p=>p.id===art||p.asin===art);
      return <a key={route} href={'#'+route} className={product?'collection-product':'collection-scene'}>
        {product?<ProductStudio src={product.images[0]} sizes="(max-width:650px) 40vw, 25vw"/>:<SportsPhoto sport={art}/>}
        <div className="collection-copy"><strong>{title}</strong><span>{subtitle}</span><b>مشاهده ←</b></div>
      </a>;
    })}
  </section>;
}

