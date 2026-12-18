import official from './verifiedKits.json' with {type:'json'};

const known={
  1117766416460586:{kitGroup:'club',team:'لیورپول',kitCountry:'انگلستان',kitType:'پیش از مسابقه'},
  1117283201083056:{kitGroup:'club',team:'ویارئال',kitCountry:'اسپانیا',kitType:'میهمان',season:'۲۰۱۶/۱۷',year:'2016'},
  1117719345009763:{kitGroup:'other',team:'شیکاگو بلک‌هاکس',kitType:'پیراهن هاکی'},
  1117717458492359:{kitGroup:'other',kitType:'دوبنده کشتی'},
  1117850264571707:{kitGroup:'other',kitType:'دوبنده کشتی'},
  1117794687504736:{kitGroup:'other',kitType:'لباس شنا'}
};

export const verifiedKits=official;
export function kitProduct(p){
  if(p.kitGroup)return p;
  if(known[p.id])return {...p,...known[p.id]};
  if([2,4,7,11,17,210,211,212].includes(p.id))return {...p,kitGroup:'other',kitType:p.sport===11?'لباس ژیمناستیک':'لباس تمرین'};
  return p;
}
