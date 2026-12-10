/** Official advertised legacy internet offers. Not fiber rates or exact-address quotes. */
export const legacyOfferEvidence={
  "kinetic": {
    "price": 44.99,
    "terms": "Advertised DSL rate for 12 months with AutoPay. Service speed depends on the address; offer eligibility, taxes, fees and equipment terms may apply.",
    "url": "https://www.gokinetic.com/residential/offer-conditions"
  },
  "frontier": {
    "price": 64.99,
    "terms": "Advertised Frontier Internet rate with Auto Pay and paperless billing; one-time charges may apply. Service and speed depend on the address.",
    "url": "https://frontier.com/shop/internet/high-speed-internet-services"
  },
  "brightspeed": {
    "price": 65,
    "advertisedMaxMbps": 100,
    "terms": "Advertised Brightspeed Internet starting rate; copper speeds up to 100 Mbps in eligible areas. Actual speed, equipment charges and service eligibility depend on the address.",
    "url": "https://www.brightspeed.com/availability/"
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
  return {...id,technologies:['DSL'],price:e.price,priceScope:'select-market',terms:e.terms,reportedCoverage:{dsl:coverage},addressQualification:true,offers:[{name:'High-Speed Internet',downloadMbps:null,monthlyPrice:e.price,technology:'dsl',priceScope:'select-market',priceNote:e.terms,speedEvidence:{kind:'address-variable',...(e.advertisedMaxMbps?{advertisedMaxMbps:e.advertisedMaxMbps,sourceUrl:e.url}:{})},contract:null,contractTerms:null,uploadMbps:null,regularPrice:null,dataCap:null,features:slug==='frontier'?['Unlimited data']:[]}]};
 });
}
