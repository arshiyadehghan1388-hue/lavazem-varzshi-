import {isFootwearOrKit} from './productMedia.js';
export function featuredProducts(products){
 return products.filter(p=>isFootwearOrKit(p)&&p.stock!==0&&p.images[0]?.startsWith('/'))
  .sort((a,b)=>Number(b.stock>0&&b.price>0)-Number(a.stock>0&&a.price>0)
    ||Number(b.images[0].startsWith('/catalog/kits/'))-Number(a.images[0].startsWith('/catalog/kits/'))
    ||Number(!!b.kitGroup)-Number(!!a.kitGroup))
  .slice(0,24);
}
