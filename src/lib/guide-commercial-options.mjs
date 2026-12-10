/** Guide offer lists reuse approved national catalog and order; never create offers or bundle quotes. */
import {nationalProviders} from './national-market.mjs';import {supplementalOffers} from './supplemental-catalog.mjs';
const catalog=()=>[...nationalProviders(),...supplementalOffers()];
const types={fiber:'fiber',cable:'cable',satellite:'satellite','5g':'5g','fixed-wireless':'5g',dsl:'dsl'};
const exclusions={'spectrum-alternatives':['spectrum'],'xfinity-alternatives':['xfinity'],'comcast-alternatives':['xfinity'],'att-alternatives':['att-fiber','att-air'],'cox-alternatives':[],'frontier-alternatives':['frontier']};
const consumer=['seniors','low-income','rural','gaming','streaming','apartments','students','work-from-home','large-households','smart-home','switch'];
// A mixed-technology brand's unspecified plans cannot establish a technology-specific rate.
function technologyOption(p,type){
 const offers=p.offers.filter(o=>o.technology===type||(o.technology==null&&p.technologies.length===1&&p.technologies[0]===type));
 const priced=offers.filter(o=>Number.isFinite(o.monthlyPrice)&&o.monthlyPrice>0);
 const standard=priced.filter(o=>o.priceScope==='published-guide');
 const rate=[...(standard.length?standard:priced)].sort((a,b)=>a.monthlyPrice-b.monthlyPrice)[0];
 return {...p,technologies:[type],offers,startingPrice:rate?.monthlyPrice??null,startingPriceScope:rate?.priceScope??null,startingPriceNote:rate?.priceNote??'No technology-specific rate is listed; confirm the connection and plan at your address.'};
}
// Shopping suggestions, not minimum technical requirements. Never substitute a speed or price
// for a different plan; all other tiers remain accessible through the provider and ZIP search.
const audiences={
 seniors:{budget:true},'low-income':{budget:true},students:{budget:true},
 apartments:{budget:true},rural:{wirelessFirst:true},
 gaming:{wiredFirst:true,min:300},streaming:{wiredFirst:true,min:100},
 'work-from-home':{wiredFirst:true,min:300},'large-households':{wiredFirst:true,min:500},
 'smart-home':{wiredFirst:true,min:100}
};
const hasPrice=o=>Number.isFinite(o.monthlyPrice)&&o.monthlyPrice>0;
function audienceOptions(rows,slug){
 const preference=audiences[slug];
 const price=o=>o?.monthlyPrice??Infinity;
 const featured=rows.map(p=>{
  const priced=p.offers.filter(hasPrice);
  const eligible=preference.min?priced.filter(o=>!o.speedEvidence&&Number.isFinite(o.downloadMbps)&&o.downloadMbps>=preference.min):priced;
  const pool=eligible.length?eligible:priced;
  const standard=pool.filter(o=>o.priceScope==='published-guide');
  const offer=[...(standard.length?standard:pool)].sort((a,b)=>a.monthlyPrice-b.monthlyPrice)[0]??null;
  return {...p,featuredOffer:offer};
 });
 const priority=p=>{
  if(preference.wirelessFirst)return p.technologies.some(t=>t==='satellite'||t==='5g')?0:1;
  if(preference.wiredFirst)return p.technologies.includes('fiber')?0:p.technologies.includes('cable')?1:2;
  return 0;
 };
 return featured.sort((a,b)=>Number(a.slug==='starlink')-Number(b.slug==='starlink')||priority(a)-priority(b)||(preference.budget?price(a.featuredOffer)-price(b.featuredOffer):0));
}
export function guideCommercialOptions(slug){const rows=catalog();if(Object.hasOwn(types,slug))return {kind:'technology',options:rows.filter(p=>p.technologies.includes(types[slug])).map(p=>technologyOption(p,types[slug])),map:slug==='fiber'||slug==='cable'};if(Object.hasOwn(exclusions,slug))return {kind:'alternatives',options:rows.filter(p=>!exclusions[slug].includes(p.slug)),map:false};if(Object.hasOwn(audiences,slug))return {kind:'audience',options:audienceOptions(rows,slug),map:false};if(consumer.includes(slug))return {kind:'residential',options:rows,map:false};return {kind:'specialist',options:[],map:false};}
