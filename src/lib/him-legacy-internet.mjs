/** Official advertised legacy internet offers. Not fiber rates or exact-address quotes. */
import {DSL_PARTNER_PRICE_GUIDE} from '../data/commercial/currentPartnerPriceGuide.mjs';
export const legacyOfferEvidence={
  "kinetic": {
    "price": DSL_PARTNER_PRICE_GUIDE.kinetic.plans[0].monthlyUsd,
    "terms": "Advertised DSL rate for 12 months with AutoPay. Service speed depends on the address; offer eligibility, taxes, fees and equipment terms may apply.",
    "url": "https://www.gokinetic.com/residential/offer-conditions"
  },
  "frontier": {
    "price": DSL_PARTNER_PRICE_GUIDE.frontier.plans[0].monthlyUsd,
    "terms": "Advertised Frontier Internet rate with Auto Pay and paperless billing; one-time charges may apply. Service and speed depend on the address.",
    "url": "https://frontier.com/shop/internet/high-speed-internet-services"
  },
  "brightspeed": {
    "price": DSL_PARTNER_PRICE_GUIDE.brightspeed.plans[0].monthlyUsd,
    "advertisedMaxMbps": 140,
    "publishedSpeedTiers": [[1.5,0.5],[3,0.5],[6,0.5],[10,0.75],[10,1],[15,0.75],[20,1.5],[30,1.5],[40,3],[60,5],[80,10],[100,10],[140,20]],
    "terms": "Published Brightspeed copper plans: $65/mo, unlimited data, $0 modem rental on the inspected broadband labels. Published download tiers from 1.5 to 140 Mbps; standard installation $30, technician installation $99 or waived per tier. Service eligibility and available tier are confirmed at ordering.",
    "url": "https://www.brightspeed.com/help/broadband-label/"
  }
};
export const isLegacyOnly=p=>p?.technologies?.length===1&&p.technologies[0].toLowerCase()==='dsl';
export function legacyRows(record,active,identities){
 if(record?.basis!=='2020_CENSUS_ZCTA')return [];
 const excluded=new Set(active.map(p=>p.slug)),best=new Map();
 for(const n of record.network||[]){
  const [name,brand,,tech,,served,total,date]=n;
  if(date!=='2025-12-31'||tech!=='dsl'||!Object.hasOwn(legacyOfferEvidence,brand)||!Number.isInteger(served)||!Number.isInteger(total)||served<=0||total<served||excluded.has(brand))continue;
  if(!best.has(brand)||served/total>best.get(brand)[0]/best.get(brand)[1])best.set(brand,[served,total]);
 }
 return [...best].sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]).map(([slug,coverage])=>{
  const id=identities.find(p=>p.slug===slug);if(!id)throw Error('Missing legacy partner identity '+slug);
  const e=legacyOfferEvidence[slug];
  return {...id,technologies:['DSL'],price:e.price,priceScope:'select-market',terms:e.terms,reportedCoverage:{dsl:coverage},addressQualification:true,offers:[{name:'High-Speed Internet',downloadMbps:null,monthlyPrice:e.price,technology:'dsl',priceScope:'select-market',priceNote:e.terms,speedEvidence:{kind:'address-variable',...(e.advertisedMaxMbps?{advertisedMaxMbps:e.advertisedMaxMbps,sourceUrl:e.url,publishedSpeedTiers:e.publishedSpeedTiers}:{})},contract:null,contractTerms:null,uploadMbps:null,regularPrice:null,dataCap:null,features:['frontier','brightspeed'].includes(slug)?['Unlimited data']:[]}]};
 });
}
