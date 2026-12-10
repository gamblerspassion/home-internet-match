/** Server-side source projection. Advertised guide rates and actual offer conditions, not live address quotes. */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {lowestAdvertisedOffer,headlinePriceOffer} from './offer-speed.mjs';
import {CURRENT_PARTNER_PRICE_GUIDE} from '../data/commercial/currentPartnerPriceGuide.mjs';
const source=JSON.parse(readFileSync(resolve(process.cwd(),'src/data/commercial/fin-wired-offer-evidence.json'),'utf8'));
const approved=JSON.parse(readFileSync(resolve(process.cwd(),'src/data/commercial/partner-approved-offers.json'),'utf8'));
import {refreshPartnerEvidence} from './partner-promotion-refresh.mjs';
// FIN production commercial guide is the authoritative plan schedule. Older I4A
// evidence remains available for contracts and benefits, not a second price override.
const merged={...source.programs,...approved.programs};
for(const [id,old] of Object.entries(merged)){
 const guide=CURRENT_PARTNER_PRICE_GUIDE[id];
 if(!guide)throw Error('Missing live FIN price guide '+id);
 const descriptive=source.programs[id]||old;
 merged[id]={...old,states:guide.states,plans:guide.plans.map(plan=>({...plan,publicTerms:plan.terms??guide.terms})),sourceUrl:guide.sourceUrl,verifiedOn:guide.verifiedOn,publicTerms:guide.terms,marketPromotionReferences:guide.marketPromotionReferences??[],promotions:[...old.promotions,...descriptive.promotions.filter(p=>!old.promotions.some(q=>q.headline===p.headline))]};
}
export const finOfferEvidence=refreshPartnerEvidence(merged);
const optimumCable=JSON.parse(readFileSync(resolve(process.cwd(),'src/data/commercial/optimum-cable-offers.json'),'utf8'));
const publicRecord=r=>({headline:r.headline,conditions:r.conditions});
export function programEvidence(program){
 const e=finOfferEvidence[program];if(!e)throw Error('Missing FIN wired program '+program);
 return {contract:e.contract.headline,contractTerms:e.contract.conditions,bundles:e.bundles.map(publicRecord),promotions:e.promotions.map(publicRecord),additionalFiber:e.additionalFiber.map(publicRecord)};
}
export function guideOffers(p,mask,rule=0,state=''){
 const e=finOfferEvidence[p.program];if(!e)throw Error('Missing FIN guide '+p.program);
 const mixed=['spectrum','xfinity'].includes(p.slug);
 const fiber=Boolean(mask&1),cable=Boolean(mask&2);
 if(!fiber&&!cable)return [];
 const contract=programEvidence(p.program);
 const create=(plan,technology,scope,note)=>({name:plan.name,downloadMbps:plan.downloadMbps,technology,monthlyPrice:plan.monthlyUsd,priceScope:scope,priceNote:note,contract:contract.contract,contractTerms:contract.contractTerms,features:[contract.contract,...(plan.features??[])],checkout:{provider:p.slug,plan:plan.name}});
 // Cable-only ZIPs use the separately verified internet-only offer schedule.
 if(p.slug==='optimum'&&!fiber&&cable){
  return optimumCable.plans.map(plan=>({...create(plan,'cable',optimumCable.scope,optimumCable.terms),uploadMbps:plan.uploadMbps}));
 }
 if(!mixed&&!fiber)return [];
 const stateExample=e.states.length>0&&state&&!e.states.includes(state);
 return e.plans.filter(o=>!state||!o.eligibleStates||o.eligibleStates.includes(state)).map(o=>create(o,mixed?null:'fiber',o.marketSpecificPromotion?'select-market':stateExample?'regional-example':'published-guide',
  (o.marketSpecificPromotion?'Select qualifying markets only. ':stateExample?'Published regional example; local rates may differ. ':'')+(o.publicTerms??e.publicTerms)));
}
export function priceHeadline(offers){
 const best=headlinePriceOffer(offers);
 return best?{startingPrice:best.monthlyPrice,startingPriceScope:best.priceScope,startingPriceNote:best.priceNote}:{startingPrice:null,startingPriceScope:offers[0]?.priceScope??null,startingPriceNote:offers[0]?.priceNote??null};
}
export function guideCheckoutPlans(p){const e=finOfferEvidence[p.program];if(!e)throw Error('Missing FIN guide '+p.program);return [...e.plans,...(p.slug==='optimum'?optimumCable.plans:[])].map(o=>({name:o.name,speed:o.downloadMbps}));}
export function guidePlanNames(p){return guideCheckoutPlans(p).map(o=>o.name);}
