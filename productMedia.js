export function isFootwearOrKit(product){
 return Boolean(product.kitGroup||product.surface||product.category==='کفش'||product.collection==='shoes'||/\b(shoes|boots|cleats|jersey)\b/i.test(product.kind||''));
}

export function isBallProduct(product){
 if(/replacement grip|inflatable volleyball court/i.test(product.name))return false;
 if(product.ballSports?.length)return true;
 return /(?:^|\s)توپ(?:\s|$)/.test(product.name)||/(?:\b|foot|basket|volley|base|hand|racquet|soft)balls?$/i.test(product.kind||'')||/\bfootball size \d\b/i.test(product.name);
}
