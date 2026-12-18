import ballExpansion from './ballExpansion.json' with {type:'json'};
import accessories from './accessoryCatalog.json' with {type:'json'};
import footballBootsExpansion from './footballBootsExpansion.json' with {type:'json'};
import {verifiedKits,kitProduct} from './kitCatalog.js';
import footballBoots from './footballBoots.json' with {type:'json'};
import studio from './studio.json' with {type:'json'};
import reference from './reference.json' with {type:'json'};
import {specialistSports,coreGroups} from './disciplines.js';
import { products } from './products.js';
import supply from './supply.json' with { type: 'json' };

export const sports = [
 ['fitness','بدنسازی و فیتنس','دمبل، هالتر، دستگاه قدرتی، تردمیل و دوچرخه ثابت'],
 ['football','فوتبال','توپ، کفش، لباس تیمی، دروازه، تور و تجهیزات تمرینی'],
 ['futsal','فوتسال','توپ کم‌جهش، کفش سالنی، دروازه و تجهیزات سالن'],
 ['volleyball','والیبال','توپ، تور، پایه و تجهیزات داوری'],
 ['basketball','بسکتبال','توپ، حلقه، تخته و تجهیزات تمرینی'],
 ['swimming','شنا','عینک، کلاه، لباس شنا و تجهیزات استخر'],
 ['combat','ورزش‌های رزمی','بوکس، کیک‌بوکسینگ، تکواندو، کاراته، جودو و MMA'],
 ['tennis','تنیس و پدل','راکت، توپ، تور و لوازم زمین'],
 ['badminton','بدمینتون','راکت، توپ پردار و تور'],
 ['cycling','دوچرخه‌سواری','دوچرخه، کلاه، لباس و لوازم جانبی'],
 ['athletics','دوومیدانی','کفش، نیزه، دیسک، وزنه و تجهیزات مسابقه'],
 ['gymnastics','ژیمناستیک','تشک، حلقه، میله و پوشاک تخصصی'],
 ['outdoor','کوهنوردی و کمپینگ','کفش، کوله، چادر و تجهیزات ایمنی'],
 ['water','آبی و ساحلی','فین، جلیقه، تخته و تجهیزات ساحلی'],
 ['clubs','تجهیز مجموعه‌ها','تجهیزات مدارس، باشگاه‌ها و مجموعه‌های ورزشی'],
 ['yoga','یوگا','مت و تجهیزات تمرین یوگا'],
].concat(specialistSports).map(([key,name,range,family],i)=>({key,name,range,family:family||coreGroups[i]}));
const groups=[10,0,0,0,0,15,0,9,12,2,1,1,0,0,0,14,0,0,10,9];
const accessoryUpdates=new Map(accessories.filter(p=>!p.sportKey).map(p=>[p.id,p]));
const newAccessories=accessories.filter(p=>p.sportKey).map(({sportKey,...p})=>({...p,sport:sports.findIndex(s=>s.key===sportKey)}));

export const seed=[
 ...products.map((p,i)=>({...p,sport:groups[i],images:[p.image],spec:p.options.join(' / '),country:p.country||'نیاز به تأیید تأمین‌کننده'})),
 ...supply.map(p=>({...p,brand:({110:'Select',111:'Molten',131:'Molten',151:'Speedo',152:'Speedo',161:'Venum',162:'Venum',170:'Wilson',190:'Joma',230:'Speedo'})[p.id],price:p.price||0,oldPrice:0,isNew:true,reviews:0,spec:p.spec||p.name,description:'برای دریافت مشخصات سری ساخت و شرایط تأمین این مدل، پیش‌فاکتور درخواست کنید.',country:p.country||'نیاز به تأیید تأمین‌کننده'}))
 ,...studio,...footballBootsExpansion,...footballBoots,...reference,...verifiedKits,...newAccessories,...ballExpansion.map(({sportKey,...p})=>({...p,sport:sports.findIndex(s=>s.key===sportKey)}))
].map(kitProduct).map(p=>accessoryUpdates.has(p.id)?{...p,...accessoryUpdates.get(p.id)}:p);
