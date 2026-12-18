import {displayPersian} from './displayPersian.js';
import React from 'react';
import {ProductStudio} from './ProductStudio.jsx';
import {displayPrice,priceQualifier} from './displayCatalog.js';
import './shoppingFlow.css';
const fa=number=>number.toLocaleString('fa-IR');
export function CartSummary({items,products,onQuantity,onRemove}){
 const total=items.reduce((sum,line)=>sum+displayPrice(products.get(line.id))*line.qty,0);
 const estimate=items.some(line=>!products.get(line.id).price);
 return <section className="cart-summary" aria-label="خلاصهٔ سبد خرید">
  {items.map(line=>{
   const product=products.get(line.id);
   return <article className="cart-line" key={line.key}>
    {onQuantity&&<ProductStudio src={product.images[0]}/>}
    <div><a href={'#/product/'+product.id}>{product.name}</a>{line.option&&<small>{displayPersian(line.option)}</small>}<small>{fa(displayPrice(product)*line.qty)} تومان{!product.price?' · '+priceQualifier(product):''}</small></div>
    {onQuantity?<div className="cart-actions"><label>تعداد<input type="number" min="1" max="999" aria-label={'تعداد '+product.name} value={line.qty} onChange={event=>onQuantity(line.key,event.target.value)}/></label><button onClick={()=>onRemove(line.key)}>حذف</button></div>:<span>× {fa(line.qty)}</span>}
   </article>;
  })}
  <div className="cart-total"><strong>جمع {estimate?'تقریبی':'سبد'}</strong><b>{fa(total)} تومان</b></div>
  {estimate&&<p>فروشگاه مبلغ کالاهای نمونه و موجودی آن‌ها را پس از ثبت درخواست تأیید می‌کند.</p>}
 </section>;
}
