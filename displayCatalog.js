import {displayPersian} from './displayPersian.js';
const titles={
  1117766416460586:'پیراهن مردانهٔ پیش از مسابقهٔ لیورپول، نیوبالانس',
  1117792704042405:'لانگ‌بورد کوئست کازمیک کروزر، ۳۶ اینچ',
  1117702522262653:'میت دوبل تمرین ضربه فوکوس، مشکی',
  1118047414529283:'صفحه شیب‌دار تمرین اسکوات سوکوچی',
  1117744917348160:'ابزار تمرین برگشت توپ تنیس با دو توپ',
  1118080294085296:'دستکش موی‌تای فرتکس مدل BGV9',
  1117781129016413:'کیسه بوکس مشکی گوریلا، بدون مواد پرکننده',
};

const demoPrices={
  1117702522262653:2490000,
  1117744917348160:1490000,
  1117781129016413:3890000,
};

export function localizeCatalogItem(product){
  return {
    ...product,
    sourceName:product.sourceName||product.name,
    name:displayPersian(titles[product.id]||product.name),
    description:displayPersian(product.description),
    spec:displayPersian(product.spec),
    country:displayPersian(product.country),
    team:displayPersian(product.team),
    kitType:displayPersian(product.kitType),
    edition:displayPersian(product.edition),
  };
}

const replicaBasePrices = { TF: 2750000, FG: 3550000, AG: 3350000, SG: 3550000 };
const replicaTierAdjustments = { 'اقتصادی': 0, 'میان‌رده': 300000, 'حرفه‌ای': 750000, 'پریمیوم': 950000 };

export function isReplicaBoot(product){
  return product.collection==='football-boots' && Object.hasOwn(replicaBasePrices,product.surface);
}

export function priceQualifier(product){
  if(product.price>0)return '';
  return isReplicaBoot(product)?'برآورد بازار':'نمونه';
}

export function displayPrice(product){
  if(product.price>0)return product.price;
  if(product.samplePrice>0)return product.samplePrice;
  if(isReplicaBoot(product))return replicaBasePrices[product.surface]+(replicaTierAdjustments[product.tier]??300000);
  const reference=Number(product.referenceEuro)||Number(product.referencePrice);
  if(reference>0)return Math.max(100000,Math.round(reference*100000/50000)*50000);
  return demoPrices[product.id]||1950000;
}
