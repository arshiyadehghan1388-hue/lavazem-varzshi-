import React,{useEffect,useRef,useState} from 'react';
import {ProductStudio,originalProductImage} from './ProductStudio.jsx';
import {isBallProduct,isFootwearOrKit} from './productMedia.js';
import './productGallery.css';

const fa=n=>n.toLocaleString('fa-IR');
export function ProductGallery({product}){
 const [index,select]=useState(0),[zoom,setZoom]=useState(false);
 const dialog=useRef(null);
 const images=[...new Set(product.images.filter(Boolean))];
 const source=images[index]||images[0];
 const allowOriginal=isBallProduct(product);
 const detail=!allowOriginal&&index===0&&product.detailImage?product.detailImage:source;
 const original=allowOriginal?source:product.detailImage&&index===0?product.detailImage:originalProductImage(source)||source;
 const presentation=isFootwearOrKit(product)?'gallery-contain':'';
 function move(offset){select((index+offset+images.length)%images.length);setZoom(false)}
 useEffect(()=>{setZoom(false)},[source]);
 return <div className={presentation}>
   <button type="button" className="product-image gallery-open" onClick={()=>dialog.current.showModal()} aria-label="بزرگ‌نمایی عکس محصول">
     <ProductStudio allowOriginal={allowOriginal} src={detail} fallback={source} alt={product.name} priority sizes="(max-width:650px) 94vw, 55vw"/>
     <span>بزرگ‌نمایی ↗</span>
   </button>
   {images.length>1&&<div className="thumbs gallery-thumbs">{images.map((image,i)=><button type="button" key={image} aria-label={'نمای '+fa(i+1)} aria-pressed={i===index} onClick={()=>select(i)}><ProductStudio allowOriginal={allowOriginal} src={image}/></button>)}</div>}
   {product.source&&<a className="photo-original" target="_blank" rel="noreferrer" href={product.source}>گالری در منبع محصول ↗</a>}
   <dialog className="product-lightbox" ref={dialog} aria-label="گالری محصول" onClose={()=>setZoom(false)} onKeyDown={e=>{if(images.length>1&&e.key==='ArrowRight')move(1);if(images.length>1&&e.key==='ArrowLeft')move(-1)}}>
     <div className="lightbox-controls">
       <button type="button" onClick={()=>dialog.current.close()}>بستن</button>
       <button type="button" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'نمای کامل':'نمای نزدیک'}</button>
       {images.length>1&&<><button type="button" onClick={()=>move(-1)}>قبلی</button><button type="button" onClick={()=>move(1)}>بعدی</button><small>{fa(index+1)} از {fa(images.length)}</small></>}
     </div>
     <div className={'lightbox-image '+(zoom?'is-zoomed':'')}><ProductStudio allowOriginal={allowOriginal} src={original} fallback={source} alt={product.name} sizes="95vw"/></div>
   </dialog>
 </div>;
}
