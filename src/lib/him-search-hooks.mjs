/** Search copy uses the same advertised offer selector as provider cards. */
import {headlinePriceOffer,offerMonthlyPrice,offerSpeedRank,compareAdvertisedOffers} from './offer-speed.mjs';
export const dollars=n=>'$'+Number(n).toFixed(2).replace(/\.00$/,'')+'/mo';
export const speed=n=>n>=1000?`${n/1000} Gig`:`${n} Mbps`;
const active=(o,date)=>offerMonthlyPrice(o)!==null&&!o.historicalPrice&&(!o.offerExpiration||o.offerExpiration>=date);
const offersFor=p=>p.offers??p.plans??[];
export function offerRows(rows,date=new Date().toISOString().slice(0,10)){
 return rows.flatMap(p=>offersFor(p).filter(o=>active(o,date)).map(o=>({...o,monthlyPrice:offerMonthlyPrice(o),provider:p.name,slug:p.slug,technologies:p.technologies??p.types??[]}))).sort(compareAdvertisedOffers);
}
export function strongest(rows,{local=false,date=new Date().toISOString().slice(0,10)}={}){
 const offers=offerRows(rows,date).filter(o=>!local||o.priceScope!=='regional-example');
 const entry=headlinePriceOffer(offers),fixed=offers.filter(o=>!o.speedEvidence&&offerSpeedRank(o)>0&&!/^(dsl|copper)$/i.test(o.technology||'')).sort((a,b)=>offerSpeedRank(b)-offerSpeedRank(a));
 const fastest=fixed[0]??null,max=fastest?offerSpeedRank(fastest):0;
 const mode=entry?'price':'none',text=entry?`Plans From ${dollars(entry.monthlyPrice)}`:'Plans & Deals';
 const unlimited=offers.some(o=>[o.dataCap,...(o.features??[])].some(v=>/^(unlimited(?: high.speed)? data|no data cap|unlimited)(?:[.;,]|$)/i.test(String(v??''))));
 const savings=offers.some(o=>/new.customer|promotional|introductory|discount|credit|autopay/i.test(o.priceNote??'')||Number(o.regularPrice)>o.monthlyPrice);
 return {text,entry,fastest,max,mode,unlimited,savings};
}
export function benefits(h){
 return [h.entry?`Plans from ${dollars(h.entry.monthlyPrice)}${h.entry.priceScope==='select-market'||h.entry.marketSpecificPromotion?' in select areas':''}.`:null,h.max?`Compare speeds up to ${speed(h.max)}.`:null].filter(Boolean);
}
const joinBenefits=items=>items.length<2?items.join(''):items.length===2?items.join(' and '):items.slice(0,-1).join(', ')+' and '+items.at(-1);
export function shoppingDescription(lead,h,{order=true,limit=155,comma=true}={}){
 const items=[h.max?`speeds up to ${speed(h.max)}`:null,h.unlimited?'unlimited data':null,h.savings?'special savings for new customers':null].filter(Boolean);
 const end=order?' Order online in minutes.':'';
 const make=xs=>lead+(xs.length?(xs.length===1||!comma?' with ':', with ')+joinBenefits(xs):'')+'.'+end;
 let result=make(items);
 if(result.length>limit&&items.includes('unlimited data'))result=make(items.filter(x=>x!=='unlimited data'));
 if(result.length>limit&&result.includes('special savings for new customers'))result=result.replace('special savings for new customers','new-customer savings');
 if(result.length>limit&&end)result=result.slice(0,-end.length);
 // Drop optional hooks rather than cutting words or geographic identity.
 if(result.length>limit)result=lead+(h.max?' with speeds up to '+speed(h.max):'')+'.';
 if(result.length>limit)result=lead+'.';
 return result;
}
export function priceTitle(base,h,{compact=base,alternatives=[],limit=65}={}){
 const full=base+' | '+h.text;if(full.length<=limit)return full;
 const short=base+' | '+(h.entry?'From '+dollars(h.entry.monthlyPrice):'Plans & Deals');
 if(short.length<=limit)return short;
 const tail=' | '+(h.entry?'From '+dollars(h.entry.monthlyPrice):'Plans & Deals');
 const candidates=[compact,...alternatives].map(x=>x+tail);return candidates.find(t=>t.length<=limit)??candidates.reduce((a,b)=>b.length<a.length?b:a);
}
