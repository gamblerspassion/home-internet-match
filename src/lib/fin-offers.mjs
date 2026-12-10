/** Server-side source projection. Advertised guide rates and actual offer conditions, not live address quotes. */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {lowestAdvertisedOffer} from './offer-speed.mjs';
const source=JSON.parse(readFileSync(resolve(process.cwd(),'src/data/commercial/fin-wired-offer-evidence.json'),'utf8'));
const approved=JSON.parse(readFileSync(resolve(process.cwd(),'src/data/commercial/partner-approved-offers.json'),'utf8'));
import {refreshPartnerEvidence} from './partner-promotion-refresh.mjs';
// The October 26 approved schedule controls overlapping tiers. The separately researched
// November 23 Brightspeed 200 Mbps select-market tier must not be erased by a whole-program override.
// Source: Drive FIN_BRIGHTSPEED_INTERNET4ALL_PRICE_RECONCILIATION_445PASS_2026-11-23/READ_FIRST.md.
const brightSource=source.programs.brightspeed,brightApproved=approved.programs.brightspeed;
const bright200=brightSource.plans.find(p=>p.downloadMbps===200&&p.marketSpecificPromotion===true);
if(!bright200||bright200.monthlyUsd!==29.99)throw Error('Brightspeed documented 200 Mbps offer is missing or requires reconciliation');
const brightspeed={...brightApproved,plans:[bright200,...brightApproved.plans.filter(p=>p.downloadMbps!==200)],promotions:[...brightApproved.promotions,...brightSource.promotions.filter(p=>!brightApproved.promotions.some(q=>q.headline===p.headline))],marketPromotionReferences:brightSource.marketPromotionReferences};
// Keep approved recurring rates authoritative. Preserve distinct documented promotional references.
const optimum={...approved.programs.optimum,promotions:[...approved.programs.optimum.promotions,...source.programs.optimum.promotions.filter(p=>!approved.programs.optimum.promotions.some(q=>q.headline===p.headline))]};
export const finOfferEvidence=refreshPartnerEvidence({...source.programs,...approved.programs,brightspeed,optimum});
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
 const best=lowestAdvertisedOffer(offers);
 return best?{startingPrice:best.monthlyPrice,startingPriceScope:best.priceScope,startingPriceNote:best.priceNote}:{startingPrice:null,startingPriceScope:offers[0]?.priceScope??null,startingPriceNote:offers[0]?.priceNote??null};
}
export function guideCheckoutPlans(p){const e=finOfferEvidence[p.program];if(!e)throw Error('Missing FIN guide '+p.program);return [...e.plans,...(p.slug==='optimum'?optimumCable.plans:[])].map(o=>({name:o.name,speed:o.downloadMbps}));}
export function guidePlanNames(p){return guideCheckoutPlans(p).map(o=>o.name);}
