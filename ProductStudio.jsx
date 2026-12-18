import React,{useState} from 'react';
import {LiveProductPhoto} from './LiveProductPhoto.jsx';
import profiles from './imageProfiles.json';
import ballPhotos from './ballPhotos.json';
import './productStudio.css';

function getProfile(src){
  const entry=profiles[src];
  if(entry===null)return {limited:true};
  if(!Array.isArray(entry))return entry;
  const [key,original,width,height,sizes]=entry;
  return {original,width,height,matted:true,variants:sizes.map(w=>['/catalog/responsive/'+key+'-'+w+'.webp',w])};
}

export function ProductStudio({src,alt='',priority=false,fallback,allowOriginal=false,className='',sizes='(max-width:650px) 47vw, (max-width:950px) 32vw, 22vw'}){
  const [unusable,reject]=useState(null);
  const [failedFallback,rejectFallback]=useState(null);
  const [unusableOriginal,rejectOriginal]=useState(null);
  if(!src)return null;
  const profile=getProfile(src)||getProfile(fallback);
  const ballVariants=ballPhotos[src];
  const variants=ballVariants||(profile?.matted?profile.variants:null);
  const manufacturerPhoto=src.startsWith('https://static.nike.com/')||src.startsWith('https://thumblr.uniid.it/')||src.startsWith('/catalog/kits/')||src.startsWith('/api/store/photos/')||src.startsWith('/catalog/futsal/')||src.startsWith('/catalog/accessories/')||src.startsWith('https://cdn.shopify.com/')||src.startsWith('https://soccerwearhouse.com/')||src.startsWith('https://www.sportsa.co.za/');
  const useOriginal=(!ballVariants&&manufacturerPhoto)||allowOriginal&&(!variants||unusable===src);
  const original=manufacturerPhoto?src:profile?.original||src;
  const unavailable=profile?.limited&&!allowOriginal&&!ballVariants||unusableOriginal===original;
  
  const backup=unavailable&&fallback&&fallback!==src&&failedFallback!==fallback;
  const srcSet=variants?.map(([url,width])=>url+' '+width+'w').join(', ');
  return <span className={'product-studio '+className}>
    
    {backup?<span className="studio-subject"><img src={fallback} alt={alt} loading={priority?"eager":"lazy"} onError={()=>rejectFallback(fallback)}/></span>:unavailable?<span className="studio-unavailable" role="img" aria-label={alt+' · تصویر دقیق در دست بررسی'}>تصویر دقیق در دست بررسی</span>:
      <span className="studio-subject">{useOriginal?<img key={original} src={original} alt={alt} loading={priority?"eager":"lazy"} decoding="async" fetchPriority={priority?"high":undefined} onError={()=>rejectOriginal(original)}/>:(!variants||unusable===src)?<LiveProductPhoto key={src} src={profile?.original||src} alt={alt} priority={priority}/>:<img
        key={src}
        src={variants?.at(-1)?.[0]||src}
        srcSet={srcSet}
        sizes={srcSet?(priority?sizes:'auto, '+sizes):undefined}
        width={profile?.width} height={profile?.height}
        alt={alt} loading={priority?'eager':'lazy'} decoding="async"
        onError={()=>reject(src)}
      />}</span>}
  </span>;
}
export function originalProductImage(src){return getProfile(src)?.original}

