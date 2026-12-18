import React,{useState} from 'react';
import {sports} from './catalog.js';
import {formatProductSize} from './sizeStock.js';
import './admin.css';

const fa=value=>Number(value).toLocaleString('fa-IR');
const dates=new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'});
const statuses={new:'جدید',processing:'در حال پیگیری',completed:'انجام‌شده',cancelled:'لغوشده'};
const sections={overview:'نمای کلی',order:'سفارش‌ها',request:'استعلام‌ها',products:'محصولات'};
const split=value=>[...new Set(value.split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean))];

function priceDigits(value){
 return String(value??'').replace(/[۰-۹٠-٩]/g,digit=>String(digit.charCodeAt(0)%16)).replace(/[^0-9]/g,'');
}

function formatPrice(value){
 return priceDigits(value).replace(/\B(?=(\d{3})+(?!\d))/g,'٬').replace(/\d/g,digit=>'۰۱۲۳۴۵۶۷۸۹'[digit]);
}

function PriceInput({name,value}){
 const [formatted,setFormatted]=useState(()=>formatPrice(value));
 return <input name={name} type="text" inputMode="numeric" dir="ltr" value={formatted} onChange={event=>{
  const field=event.currentTarget;
  const before=priceDigits(field.value.slice(0,field.selectionStart)).length;
  const next=formatPrice(field.value);
  setFormatted(next);
  requestAnimationFrame(()=>{
   let caret=0;
   while(caret<next.length&&priceDigits(next.slice(0,caret)).length<before)caret++;
   if(document.activeElement===field)field.setSelectionRange(caret,caret);
  });
 }}/>;
}

function ProductEditor({product,onSave,onClose,busy,adminKey}){
 const [images,setImages]=useState((product.images||[]).join('\n'));
 const [uploading,setUploading]=useState(false);
 const [photoMessage,setPhotoMessage]=useState('');
 async function uploadPhotos(event){
  const files=[...event.currentTarget.files];
  event.currentTarget.value='';
  if(!files.length)return;
  setUploading(true);
  setPhotoMessage('');
  let uploaded=0;
  try{
   for(const file of files){
    const response=await fetch('/api/store',{method:'POST',headers:{Authorization:'Bearer '+adminKey.trim(),'Content-Type':file.type},body:file});
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'بارگذاری عکس انجام نشد.');
    setImages(current=>[...new Set([...current.trim().split(/\s+/).filter(Boolean),result.url])].join('\n'));
    uploaded++;
   }
   setPhotoMessage(fa(uploaded)+' عکس اضافه شد.');
  }catch(error){setPhotoMessage(error.message)}finally{setUploading(false)}
 }
 const [sizes,setSizes]=useState((product.options||[]).join('، '));
 function submit(event){
  event.preventDefault();
  if(uploading)return;
  const values=Object.fromEntries(new FormData(event.currentTarget));
  const options=split(sizes);
  const fields=['name','brand','sku','category','description','spec','country'];
  const details=Object.fromEntries(fields.map(key=>[key,values[key].trim()]));
  const sizeStock=Object.fromEntries(options.flatMap((size,i)=>values['size-'+i]===''?[]:[[size,Number(values['size-'+i])]]));
  onSave({...product,...details,options,sizeStock,colors:split(values.colors),sport:Number(values.sport),
   stock:values.stock===''?undefined:Number(values.stock),price:Number(priceDigits(values.price)),
   oldPrice:Number(priceDigits(values.oldPrice)),...(product.kitGroup&&{kitGroup:values.kitGroup}),images:values.images.trim().split(/\s+/)});
 }
 return <form id="admin-editor" className="admin-panel admin-editor" onSubmit={submit}>
  <header><h2>{product.name?'ویرایش محصول':'محصول جدید'}</h2><button type="button" onClick={onClose}>بستن</button></header>
  <div className="admin-fields">
   {[['name','نام محصول'],['brand','برند'],['sku','کد کالا'],['category','گروه کالا'],['country','کشور سازنده']].map(([key,label])=><label key={key}>{label}<input name={key} required={key==='name'} defaultValue={product[key]}/></label>)}
   <label>رشته ورزشی<select name="sport" defaultValue={product.sport}>{sports.map((sport,i)=><option key={sport.key} value={i}>{sport.name}</option>)}</select></label>
   <label>قیمت فروش به تومان · صفر برای استعلام<PriceInput name="price" value={product.price}/></label>
   <label>قیمت قبل از تخفیف<PriceInput name="oldPrice" value={product.oldPrice}/></label>
   <label>موجودی کل · خالی برای استعلام<input name="stock" type="number" min="0" step="1" defaultValue={product.stock}/></label>
   <label>رنگ‌ها، با ویرگول<input name="colors" defaultValue={product.colors?.join('، ')}/></label>
   <label>سایزها، با ویرگول<input value={sizes} onChange={event=>setSizes(event.target.value)}/></label>
   <fieldset className="admin-wide"><legend>موجودی هر سایز</legend><div className="admin-sizes">{split(sizes).map((size,i)=><label key={size}>{formatProductSize(size)}<input name={'size-'+i} type="number" min="0" step="1" defaultValue={product.sizeStock?.[size]} placeholder="استعلام"/></label>)}</div></fieldset>
   <label style={{display:product.kitGroup?undefined:"none"}}>نوع کیت<select name="kitGroup" defaultValue={product.kitGroup}><option value="club">باشگاهی</option><option value="national">ملی</option><option value="retro">رترو</option><option value="other">سایر ورزش‌ها</option></select></label>
   <div className="admin-wide admin-photo-field">
    <label>انتخاب عکس از کامپیوتر<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading||busy} onChange={uploadPhotos}/></label>
    <small>JPG، PNG، WebP یا AVIF · حداکثر ۵ مگابایت برای هر عکس</small>
    {(uploading||photoMessage)&&<p role="status">{uploading?'در حال بارگذاری عکس…':photoMessage}</p>}
    <label>آدرس عکس‌ها، هر آدرس در یک خط<textarea name="images" required dir="ltr" rows="3" value={images} onChange={event=>setImages(event.target.value)}/></label>
    <div className="admin-photo-previews">{images.trim().split(/\s+/).filter(url=>url.startsWith('/api/store/photos/')||url.startsWith('/catalog/')||url.startsWith('/images/')||url.startsWith('https://')).map((url,i)=><img key={i} src={url} alt={'عکس '+fa(i+1)} loading="lazy"/>)}</div>
   </div>
   {['description','spec'].map((key,i)=><label key={key}>{i?'مشخصات فنی':'توضیحات'}<textarea name={key} rows="3" defaultValue={product[key]}/></label>)}
  </div>
  <button className="admin-primary" disabled={busy||uploading}>ذخیره محصول</button>
 </form>;
}

function EntryList({entries,changeStatus,busy}){
 if(!entries.length)return <p className="admin-empty">موردی پیدا نشد.</p>;
 return <div className="admin-entries">{entries.map(entry=><details key={entry.id}>
  <summary><span><strong>{entry.subject||'درخواست فروشگاه'}</strong><small>{entry.name} · {dates.format(new Date(entry.date))}</small></span><span className={'admin-status '+(entry.status||'new')}>{statuses[entry.status||'new']}</span></summary>
  <div className="admin-entry-body"><p>تماس <bdi>{entry.contact}</bdi></p><p>کد پیگیری <bdi>{entry.id}</bdi></p><p className="admin-message">{entry.message}</p>
   {entry.items?.map((item,i)=><p key={i}>{item.name} {item.option&&'· '+item.option} × {fa(item.qty)} · {fa(item.price*item.qty)} تومان {item.estimated&&'· برآورد'}</p>)}
   <label>وضعیت پیگیری<select value={entry.status||'new'} disabled={busy} onChange={event=>changeStatus(entry.id,event.target.value)}>{Object.entries(statuses).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
  </div>
 </details>)}</div>;
}

function QuickProductEditor({product,busy,onSave,onCancel}){
 return <form className="admin-quick-edit" aria-label={'ویرایش سریع '+product.name} onSubmit={event=>{
  event.preventDefault();
  if(busy)return;
  const values=new FormData(event.currentTarget);
  onSave(product.id,Number(priceDigits(values.get('price'))),values.get('stock')===''?null:Number(values.get('stock')));
 }}>
  <label>قیمت فروش (تومان)<PriceInput name="price" value={product.price}/><small>صفر برای استعلام</small></label>
  <label>موجودی کل<input name="stock" type="number" min="0" step="1" defaultValue={product.stock??''}/><small>خالی برای استعلام</small></label>
  <div className="admin-actions"><button className="admin-primary" disabled={busy}>ذخیره</button><button type="button" disabled={busy} onClick={onCancel}>انصراف</button></div>
 </form>;
}

export default function Admin({list,reload,api}){
 const [key,setKey]=useState(''),[entries,setEntries]=useState(null),[section,setSection]=useState('overview');
 const [search,setSearch]=useState(''),[filter,setFilter]=useState(''),[page,setPage]=useState(0),[editor,setEditor]=useState(null);
 const [quickId,setQuickId]=useState(null);
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const query=search.trim().toLowerCase();
 const matches=parts=>parts.join(' ').toLowerCase().includes(query);
 async function perform(task,success=''){
  setBusy(true);setMessage('');
  try{await task();setMessage(success)}catch(error){setMessage(error.message)}finally{setBusy(false)}
 }
 async function refreshEntries(){
  const data=await api(null,key);
  if(!data.admin)throw Error('کلید مدیریت صحیح نیست.');
  setEntries(data.entries);
 }
 function select(next){setSection(next);setSearch('');setFilter('');setPage(0);setEditor(null);setQuickId(null)}
 function saveProduct(product){return perform(async()=>{await api({type:'product',id:product.id,product},key);setEditor(null);await reload()},'محصول ذخیره شد.')}
 function saveQuick(id,price,stock){return perform(async()=>{await api({type:'product-quick',id,price,stock},key);await reload();setQuickId(null)},'قیمت و موجودی ذخیره شد.')}
 function changeStatus(id,status){return perform(async()=>{await api({type:'entry-status',id,status},key);await refreshEntries()},'وضعیت به‌روز شد.')}
 const products=list.filter(p=>(!filter||String(p.sport)===filter)&&matches([p.name,p.brand,p.sku,p.id]));
 const filteredEntries=(entries||[]).filter(e=>e.type===section&&(!filter||(e.status||'new')===filter)&&matches([e.name,e.contact,e.id,e.subject]));
 const meta=[['order','سفارش‌ها',entries?.filter(e=>e.type==='order').length],['request','استعلام‌ها',entries?.filter(e=>e.type==='request').length],['products','محصولات',list.length]];
 const activePage=Math.min(page,Math.max(0,Math.ceil(products.length/20)-1));
 const beginEdit=product=>{setQuickId(null);setEditor(product);window.scrollTo(0,0)};
 return <main className="admin-workspace" dir="rtl">
  <aside className="admin-sidebar"><a className="admin-logo" href="#/">اسپرتیوا</a>{entries&&<nav aria-label="بخش‌های مدیریت">{Object.entries(sections).map(([id,label])=><button type="button" key={id} aria-current={section===id?'page':undefined} onClick={()=>select(id)}>{label}</button>)}</nav>}
   <a className="admin-store-link" href="#/">بازگشت به فروشگاه ↖</a>
  </aside>
  <div className="admin-content"><header className="admin-heading"><div><div>مدیریت فروشگاه</div><h1>{entries?sections[section]:'ورود مدیر'}</h1></div>{entries&&<button disabled={busy} onClick={()=>{setKey('');setEntries(null);setMessage('');select('overview')}}>خروج</button>}</header>
   <p role="status" className="admin-feedback">{message}</p>
   {!entries?<form className="admin-panel admin-login" onSubmit={event=>{event.preventDefault();perform(refreshEntries)}}><label>کلید مدیریت<input type="password" dir="ltr" autoComplete="current-password" required value={key} onChange={event=>setKey(event.target.value)}/></label><button className="admin-primary" disabled={busy}>{busy?'در حال ورود…':'ورود به پنل'}</button></form>
   :section==='overview'?<><div className="admin-metrics">{meta.map(([id,label,count])=><button key={id} onClick={()=>select(id)}><span>{label}</span><strong>{fa(count)}</strong><span>مشاهده ←</span></button>)}</div>
    <section className="admin-panel"><header><h2>آخرین فعالیت‌ها</h2><button disabled={busy} onClick={()=>perform(refreshEntries)}>به‌روزرسانی</button></header><EntryList entries={entries.slice(0,6)} changeStatus={changeStatus} busy={busy}/></section></>
   :<section className="admin-panel">
    <header><h2>{sections[section]}</h2>{section==='products'?<button className="admin-primary" onClick={()=>beginEdit({id:Date.now(),sport:0,images:[],price:0,isNew:true})}>＋ محصول جدید</button>:<button disabled={busy} onClick={()=>perform(refreshEntries)}>به‌روزرسانی</button>}</header>
    {editor&&<ProductEditor key={editor.id} product={editor} busy={busy} adminKey={key} onSave={saveProduct} onClose={()=>setEditor(null)}/>}
    <div className="admin-filters"><label>جست‌وجو<input type="search" value={search} onChange={event=>{setSearch(event.target.value);setPage(0)}} placeholder={section==='products'?'نام، برند یا کد کالا':'نام، شماره تماس یا کد پیگیری'}/></label>
    <label>{section==='products'?'رشته ورزشی':'وضعیت'}<select value={filter} onChange={event=>{setFilter(event.target.value);setPage(0)}}><option value="">همه</option>{(section==='products'?sports.map((sport,i)=>[i,sport.name]):Object.entries(statuses)).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label></div>
    {section==='products'?<><div className="admin-products">{products.slice(activePage*20,activePage*20+20).map(p=><article key={p.id}>{p.images?.[0]&&<img src={p.images[0]} alt="" loading="lazy"/>}<div><a href={'#/product/'+p.id}>{p.name}</a><small>{[p.brand,p.sku,sports[p.sport]?.name].filter(Boolean).join(' · ')}</small></div><div><strong>{p.price?fa(p.price)+' تومان':'استعلام'}</strong><small>{p.stock==null?'موجودی با استعلام':p.stock===0?'ناموجود':fa(p.stock)+' عدد'}</small></div><div className="admin-actions"><button type="button" aria-expanded={quickId===p.id} disabled={busy} onClick={()=>{setEditor(null);setQuickId(quickId===p.id?null:p.id)}}>قیمت و موجودی</button><button onClick={()=>beginEdit(p)}>ویرایش</button><button className="admin-danger" disabled={busy} onClick={()=>window.confirm('«'+p.name+'» از فروشگاه حذف شود؟')&&perform(async()=>{await api({type:'delete',id:p.id},key);if(editor?.id===p.id)setEditor(null);await reload()},'محصول حذف شد.')}>حذف</button></div>{quickId===p.id&&<QuickProductEditor product={p} busy={busy} onSave={saveQuick} onCancel={()=>setQuickId(null)}/>}</article>)}</div>
     {!products.length&&<p className="admin-empty">محصولی پیدا نشد.</p>}{products.length>0&&<div className="admin-pagination"><button disabled={activePage===0} onClick={()=>setPage(activePage-1)}>قبلی</button><span>صفحه {fa(activePage+1)} از {fa(Math.ceil(products.length/20))} · {fa(products.length)} محصول</span><button disabled={(activePage+1)*20>=products.length} onClick={()=>setPage(activePage+1)}>بعدی</button></div>}</>
    :<EntryList entries={filteredEntries} changeStatus={changeStatus} busy={busy}/>}
   </section>}
  </div>
 </main>;
}
