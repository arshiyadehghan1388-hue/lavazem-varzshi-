import {displayPersian} from './displayPersian.js';
import React,{useEffect,useRef,useState} from 'react';
import {sports} from './catalog.js';
const files=Object.keys(import.meta.glob('/public/brands/*')).map(p=>p.replace('/public',''));
const logoMap=new Map(files.map(p=>[p.split('/').pop().split('.')[0],p]));
export const logoFor=name=>logoMap.get(String(name).toLowerCase().trim().replaceAll(' ','-'));
export function Rail({children,label,styleName='',autoPan=false}){
 const ref=useRef(null);
 const interactions=useRef({hover:false,focus:false,pressed:false,resumeAt:0,direction:-1});
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(false);

 useEffect(()=>{
  if(!autoPan)return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setReduced(preference.matches);
  update();
  preference.addEventListener('change',update);
  return ()=>preference.removeEventListener('change',update);
 },[autoPan]);

 useEffect(()=>{
  if(!autoPan||paused||reduced)return;
  const track=ref.current;
  let frame,last=0,carry=0,visible=false;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});
  observer.observe(track);
  function animate(now){
   const elapsed=last?Math.min(now-last,50):0;
   last=now;
   const state=interactions.current;
   if(visible&&!document.hidden&&!state.hover&&!state.focus&&!state.pressed&&now>=state.resumeAt){
    const limit=track.scrollWidth-track.clientWidth;
    if(limit>1){
     const isRtl=getComputedStyle(track).direction==='rtl';
     const min=isRtl?-limit:0,max=isRtl?0:limit;
     if(track.scrollLeft<=min+1)state.direction=1;
     if(track.scrollLeft>=max-1)state.direction=-1;
     carry+=elapsed*.062;
     const pixels=Math.floor(carry);
     if(pixels){
      track.scrollLeft=Math.max(min,Math.min(max,track.scrollLeft+pixels*state.direction));
      carry-=pixels;
     }
    }
   }else carry=0;
   frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
  return ()=>{cancelAnimationFrame(frame);observer.disconnect()};
 },[autoPan,paused,reduced]);

 function postpone(){interactions.current.resumeAt=performance.now()+1400}
 function slide(dir){
  postpone();
  ref.current.scrollBy({left:dir*ref.current.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 function releasePointer(){interactions.current.pressed=false;postpone()}
 return <div
  className={['rail',styleName,autoPan?'auto-pan-rail':''].filter(Boolean).join(' ')}
  onPointerEnter={event=>{if(event.pointerType==='mouse')interactions.current.hover=true}}
  onPointerLeave={()=>{interactions.current.hover=false;releasePointer()}}
  onPointerDown={()=>{interactions.current.pressed=true}}
  onPointerUp={releasePointer} onPointerCancel={releasePointer}
  onFocus={event=>{interactions.current.focus=event.target.matches(':focus-visible')}}
  onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))interactions.current.focus=false}}
  onWheel={autoPan?postpone:undefined}
 >
  <div ref={ref} className="rail-track" aria-label={label} tabIndex={0}>{children}</div>
  <button className="rail-prev" aria-label={'قبلی · '+label} onClick={()=>slide(1)}>›</button>
  <button className="rail-next" aria-label={'بعدی · '+label} onClick={()=>slide(-1)}>‹</button>
  {autoPan&&!reduced&&<button type="button" className="rail-motion" onClick={()=>setPaused(!paused)}>{paused?'ادامهٔ حرکت':'توقف حرکت'}</button>}
 </div>;
}
export function BrandRail({list,sport=-1}){
 const names=[...new Set(list.filter(p=>(sport<0||p.sport===sport)&&p.brand).map(p=>p.brand))].sort((a,b)=>a.localeCompare(b));
 const logos=names.filter(logoFor);if(!names.length)return null;
 return <section className="brand-strip"><header><h2>{sport<0?'برندهای ورزشی':'برندهای محبوب این رشته'}</h2><a href="#/brands">همهٔ برندها ←</a></header><Rail label="برندهای ورزشی" styleName="logos" autoPan={sport<0}>{(logos.length?logos:names).map(b=><a key={b} href={'#/brand/'+encodeURIComponent(b)+(sport>=0?'/'+sports[sport].key:'')} aria-label={'محصولات '+displayPersian(b)} title={displayPersian(b)}>{<span dir="auto">{displayPersian(b)}</span>}</a>)}</Rail></section>
}
