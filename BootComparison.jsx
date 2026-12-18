import {displayPersian} from './displayPersian.js';
import React from 'react';
import {displayPrice,priceQualifier} from './displayCatalog.js';
import {formatProductSize,sizeAvailability} from './sizeStock.js';

export function BootComparison({products,onRemove}){
 const rows=[
  ['نوع زمین',p=>p.spec||p.surface],
  ['برند',p=>p.brand],
  ['قیمت',p=>displayPrice(p).toLocaleString('fa-IR')+' تومان'+(p.price?'':' · '+priceQualifier(p))],
  ['سایز موجود',p=>(p.options||[]).filter(size=>sizeAvailability(p,size)>0).map(formatProductSize).join('، ')||'با استعلام'],
  ['سایزهای مرجع',p=>(p.options||[]).map(formatProductSize).join('، ')||'با استعلام'],
 ];
 return <section className="boot-compare" aria-label="مقایسه کفش فوتبال">
  <h2>مقایسهٔ کفش‌ها</h2>
  {!products.length?<p>دکمهٔ «مقایسه» روی دو کارت کفش را بزن.</p>:<div className="compare-table"><table>
   <thead><tr><th scope="col">مشخصات</th>{products.map(p=><th key={p.id} scope="col"><a href={'#/product/'+p.id}>{p.name}</a><button type="button" aria-label={'حذف از مقایسه: '+p.name} onClick={()=>onRemove(p.id)}>×</button></th>)}</tr></thead>
   <tbody>{rows.map(([label,read])=><tr key={label}><th scope="row">{label}</th>{products.map(p=><td key={p.id}>{displayPersian(read(p))||'—'}</td>)}</tr>)}</tbody>
  </table></div>}
 </section>;
}
