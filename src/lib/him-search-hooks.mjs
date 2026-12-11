/** Independent price and speed extremes; a headline never implies the maximum tier costs the entry rate. */
import {offerMonthlyPrice,offerSpeedRank} from './offer-speed.mjs';
export const dollars=n=>'$'+Number(n).toFixed(2).replace(/\.00$/,'')+'/mo';
export const speed=n=>n>=1000?`${n/1000} Gig`:`${n} Mbps`;
export function offerRows(rows,date=new Date().toISOString().slice(0,10)){
 return rows.flatMap(p=>(p.offers||[]).filter(o=>offerMonthlyPrice(o)!==null&&!o.historicalPrice&&(!o.offerExpiration||o.offerExpiration>=date)).map(o=>({...o,provider:p.name,slug:p.slug,technologies:p.technologies}))).sort((a,b)=>a.monthlyPrice-b.monthlyPrice||offerSpeedRank(b)-offerSpeedRank(a));
}
export function strongest(rows){
 const offers=offerRows(rows),entry=offers[0]??null;
 const fixed=offers.filter(o=>!o.speedEvidence&&offerSpeedRank(o)>0&&!/^(dsl|copper)$/i.test(o.technology||'')).sort((a,b)=>offerSpeedRank(b)-offerSpeedRank(a));
 const fastest=fixed[0]??null,max=fastest?offerSpeedRank(fastest):0;
 // Low entry rates are compelling on their own. Otherwise highlight a genuinely multi-gig maximum.
 const speedFirst=max>=2000&&(!entry||entry.monthlyPrice>30);
 const mode=speedFirst?'speed':entry?'price':'match';
 const text=mode==='speed'?`Up to ${speed(max)}`:mode==='price'?`Plans From ${dollars(entry.monthlyPrice)}`:'Find Your Internet Match';
 return {text,entry,fastest,max,mode};
}
export function benefits(h){
 const p=h.entry?`Plans from ${dollars(h.entry.monthlyPrice)}${h.entry.priceScope==='select-market'||h.entry.marketSpecificPromotion?' in select areas':''}.`:null;
 const s=h.max?`Compare speeds up to ${speed(h.max)}.`:null;
 return h.mode==='speed'?[s,p]:[p,s];
}
