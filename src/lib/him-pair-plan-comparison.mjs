import {isAdvertisedPrice} from './him-budget-plans.mjs';
/** Compare only exact shared fixed download tiers. Keep every eligible priced plan per tier.
 * Scope and offer terms remain attached to each record; no automatic winner. */
export function sharedFixedTiers(a,b){
 const groups=p=>{const m=new Map();for(const o of p.plans){if(!Number.isFinite(o.speed)||o.speed<=0||o.speedEvidence)continue;const rows=m.get(o.speed)||[];rows.push(o);m.set(o.speed,rows);}return m;};
 const A=groups(a),B=groups(b);
 return [...A.keys()].filter(s=>B.has(s)).sort((x,y)=>x-y).map(speed=>({speed,a:A.get(speed),b:B.get(speed)}));
}
export function listedRateDifference(plan){return isAdvertisedPrice(plan.price)&&isAdvertisedPrice(plan.promoPrice)&&plan.price>plan.promoPrice?Math.round((plan.price-plan.promoPrice)*100)/100:null;}

/** Use only published guide prices at a matching fixed tier; never annualize a promotion. */
export function matchedRateExample(a,b,rows=sharedFixedTiers(a,b)){
 const valid=p=>isAdvertisedPrice(p.promoPrice)&&(!p.priceScope||p.priceScope==='published-guide');
 for(const row of rows){
  const A=row.a.filter(valid).sort((x,y)=>x.promoPrice-y.promoPrice),B=row.b.filter(valid).sort((x,y)=>x.promoPrice-y.promoPrice);
  if(!A.length||!B.length)continue;
  const pa=A[0],pb=B[0];
  return {speed:row.speed,a:{provider:a.name,plan:pa.name,rate:pa.promoPrice},b:{provider:b.name,plan:pb.name,rate:pb.promoPrice},difference:Math.abs(Math.round((pa.promoPrice-pb.promoPrice)*100)/100)};
 }
 return null;
}
