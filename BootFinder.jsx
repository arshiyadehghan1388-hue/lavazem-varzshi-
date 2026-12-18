import {displayPersian} from './displayPersian.js';
import {formatProductSize} from './sizeStock.js';
import React from 'react';
const surfaces={FG:'چمن طبیعی سفت',AG:'چمن مصنوعی نسل جدید',TF:'چمن مصنوعی کوتاه',SG:'چمن طبیعی نرم و خیس',IC:'زمین صاف و سالن'};
export function BootFinder({products,filters,onApply}){
 const sizes=[...new Set(products.flatMap(p=>p.options||[]))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 return <form className="boot-finder" key={[filters.surface,filters.options,filters.max].join('/')} onSubmit={event=>{
  event.preventDefault();
  const data=new FormData(event.currentTarget);
  onApply({surface:data.get('surface'),options:data.get('size'),max:data.get('budget'),sort:'low'});
 }}>
  <h2>پیدا کردن کفش مناسب</h2>
  <div className="finder-fields">
   <label>نوع زمین<select name="surface" defaultValue={filters.surface||''} required><option value="">انتخاب زمین</option>{Object.entries(surfaces).map(([code,label])=><option key={code} value={code}>{label}</option>)}</select></label>
   <label>سایز<select name="size" defaultValue={filters.options||''}><option value="">همهٔ سایزها</option>{sizes.map(size=><option key={size} value={size}>{displayPersian(formatProductSize(size))}</option>)}</select></label>
   <label>سقف بودجه به تومان<input name="budget" type="number" min="0" inputMode="numeric" defaultValue={filters.max||''} placeholder="اختیاری"/></label>
   <button className="cta">نمایش کفش‌های مناسب</button>
  </div>
  <p>سایز و قیمت مدل‌های مرجع هنگام سفارش تأیید می‌شوند.</p>
 </form>;
}
