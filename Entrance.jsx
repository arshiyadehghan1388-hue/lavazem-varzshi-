import React,{useEffect,useRef,useState} from 'react';
import './entrance.css';

const chapters=[
  {name:'تجهیزات ورزشی',image:'sportiva-0-1800.jpg',mobile:'sportiva-0-800.jpg',title:'هر ورزشی، هر تجهیزی،',accent:'یک انتخاب حرفه‌ای',body:'واردات و تأمین تخصصی تجهیزات ورزشی از معتبرترین برندهای جهان',action:'مشاهده محصولات',url:'/catalog'},
  {name:'فوتبال',image:'sportiva-1-1800.jpg',mobile:'sportiva-1-800.jpg',title:'از زمین تمرین',accent:'تا روز مسابقه',body:'توپ، پوشاک و تجهیزات تمرینی فوتبال را برای تیمت انتخاب کن.',action:'مشاهده تجهیزات فوتبال',url:'/sport/football'},
  {name:'تنیس و پدل',image:'sportiva-2-1800.jpg',mobile:'sportiva-2-800.jpg',title:'برای ضربهٔ بعدی',accent:'آماده باش',body:'راکت، توپ و لوازم زمین برای تمرین و رقابت.',action:'مشاهده تجهیزات تنیس',url:'/sport/tennis'}
];
export default function Entrance(){
 const track=useRef(null),[active,setActive]=useState(0);
 function go(i){const el=track.current;el.scrollTo({top:i*el.clientHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 useEffect(()=>{const el=track.current;let height=el.clientHeight;const observer=new ResizeObserver(()=>{if(el.clientHeight!==height){const i=Math.round(el.scrollTop/height);height=el.clientHeight;el.scrollTop=i*height}});observer.observe(el);return()=>observer.disconnect()},[]);
 return <section className="campaign" aria-label="مجموعه‌های اسپرتیوا"><div className="campaign-track" ref={track} tabIndex={0} aria-label="مرور مجموعه‌ها با اسکرول" onScroll={e=>setActive(Math.round(e.currentTarget.scrollTop/e.currentTarget.clientHeight))}>{chapters.map((c,i)=><article key={c.url} className={'campaign-slide slide-'+i}><picture>{c.mobile&&<source media="(max-width:650px)" srcSet={'/catalog/'+c.mobile}/>}<img src={'/catalog/'+c.image} alt="" loading={i?'lazy':'eager'} fetchPriority={i?'auto':'high'}/></picture><div className="poster-mark" aria-hidden="true" dir="ltr">اسپرتیوا</div><div className="campaign-copy">{React.createElement(i?'h2':'h1',null,c.title,<br/>,<em>{c.accent}</em>)}<p>{c.body}</p><div><a className="cta" href={'#'+c.url}>{c.action} ↙</a><a href="#/request/2">همکاری و واردات ←</a></div></div></article>)}</div><div className="chapter-nav">{chapters.map((c,i)=><button key={c.url} aria-current={active===i} onClick={()=>go(i)}><span dir="ltr">0{i+1}</span> {c.name}</button>)}</div></section>
}
