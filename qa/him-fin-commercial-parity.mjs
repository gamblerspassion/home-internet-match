import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CURRENT_PARTNER_PRICE_GUIDE,DSL_PARTNER_PRICE_GUIDE,getPartnerStartingPrice,getPartnerPublishedSpeedMbps} from '../src/data/commercial/currentPartnerPriceGuide.mjs';
import {guideOffers,priceHeadline,guideCheckoutPlans,finOfferEvidence} from '../src/lib/fin-offers.mjs';
import {providerCardMetrics} from '../src/lib/offer-speed.mjs';
import {toOriginalProvider,advertisedPrice,toSignupCatalog} from '../src/lib/market-view.mjs';
import {supplementalOffers} from '../src/lib/supplemental-catalog.mjs';
import {legacyRows} from '../src/lib/him-legacy-internet.mjs';
// Source: FIN production befceefd58aae5d322751310cc3843517d9e7263.
// Update the imported guide and provenance together when the shared commercial schedule changes.
const guide=readFileSync(new URL('../src/data/commercial/currentPartnerPriceGuide.mjs',import.meta.url));
assert.equal(createHash('sha1').update('blob '+guide.length+'\0').update(guide).digest('hex'),'a896e524e26927228c02063d13744c50d3c791eb');
let cases=0;
for(const id of Object.keys(finOfferEvidence)){
 const state=id==='kinetic'?'OH':'NY';
 const p={slug:id,program:id},offers=guideOffers(p,1,0,state);
 const expected=CURRENT_PARTNER_PRICE_GUIDE[id].plans.map(o=>[o.name,o.downloadMbps,o.monthlyUsd]);
 assert.deepEqual(offers.map(o=>[o.name,o.downloadMbps,o.monthlyPrice]),expected,id);
 const market={slug:id,name:id,technologies:['fiber'],offers,...priceHeadline(offers)};
 const card=providerCardMetrics(market),original=toOriginalProvider(market);
 assert.equal(card.price,Math.min(...expected.map(o=>o[2])),id);
 assert.equal(card.speedMbps,getPartnerPublishedSpeedMbps(id,state),id);
 assert.equal(advertisedPrice(original),card.price,id);
 assert.equal(providerCardMetrics(original).speedMbps,card.speedMbps,id);
 assert.ok(guideCheckoutPlans(p).length>=offers.length,id);
 for(const plan of offers)assert.ok(guideCheckoutPlans(p).some(q=>q.name===plan.name&&q.speed===plan.downloadMbps),id+' checkout');
 cases++;
}
const cable=guideOffers({slug:'optimum',program:'optimum'},2);
assert.equal(providerCardMetrics({technologies:['cable'],offers:cable}).speedMbps,Math.max(...cable.map(o=>o.downloadMbps)));
const shared={'att-air':'att-internet-air','tmobile-5g':'t-mobile-home-internet',starlink:'starlink'};
for(const p of supplementalOffers()){
 const id=shared[p.slug];
 if(!id)continue;
 assert.equal(providerCardMetrics(p).price,Math.min(...CURRENT_PARTNER_PRICE_GUIDE[id].plans.map(o=>o.monthlyUsd)));
 assert.deepEqual(p.offers.map(o=>[o.downloadMbps,o.monthlyPrice]),CURRENT_PARTNER_PRICE_GUIDE[id].plans.map(o=>[o.downloadMbps,o.monthlyUsd]));
 cases++;
}
const ids=['kinetic','frontier','brightspeed'];
const rows=legacyRows({basis:'2020_CENSUS_ZCTA',network:ids.map(k=>[k,k,null,'dsl',null,1,2,'2025-12-31'])},[],ids.map(slug=>({slug})));
for(const p of rows){
 const m=providerCardMetrics(p);
 assert.equal(m.price,DSL_PARTNER_PRICE_GUIDE[p.slug].plans[0].monthlyUsd);
 assert.equal(m.speedLabel,'High-Speed Internet');
 assert.equal(m.speedMbps,0);
 cases++;
}
const sample=providerCardMetrics({technologies:['fiber'],offers:[{name:'entry',monthlyPrice:30,downloadMbps:100},{name:'premium',monthlyPrice:100,downloadMbps:5000}]});
assert.equal(sample.price,30);assert.equal(sample.speedMbps,5000);
for(const file of ['src/components/ProviderCard.astro','src/lib/client/static-market.mjs']){
 const s=readFileSync(file,'utf8');
 assert.match(s,/providerCardMetrics\(/);
 assert.doesNotMatch(s,/At this price/);
 assert.match(s,/Starting at/);
}
console.log('FIN commercial parity: '+cases+' shared provider/technology cases passed, plus cable-only and card contract.');
