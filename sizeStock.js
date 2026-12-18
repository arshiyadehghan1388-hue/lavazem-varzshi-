export function sizeAvailability(product,size){
 return product.sizeStock && Object.hasOwn(product.sizeStock,size)
  ? product.sizeStock[size] : undefined;
}

export function readSizeStock(product,form){
 return Object.fromEntries((product.options||[]).flatMap((size,index)=>{
  const value=form.get('size-stock-'+index);
  return value!=null&&value!==''?[[size,Number(value)]]:[];
 }));
}

export function validSizeStock(product){
 const stock=product.sizeStock;
 return stock==null||typeof stock==='object'&&!Array.isArray(stock)&&Object.entries(stock).every(([size,qty])=>
  product.options?.includes(size)&&Number.isSafeInteger(qty)&&qty>=0
 );
}

export function formatProductSize(size) {
 const european = /^EU\s+(\d+)(½|⅓|⅔)?$/i.exec(size);
 if (!european) return size;
 const [, number, fraction] = european;
 const suffix = { '½': '٫۵', '⅓': ' و یک‌سوم', '⅔': ' و دوسوم' };
 return Number(number).toLocaleString('fa-IR') + (suffix[fraction] || '') + ' اروپا';
}
