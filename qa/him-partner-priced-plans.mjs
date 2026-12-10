// Source-only audit; no network, build, deployment or lead submission.
import assert from 'node:assert/strict';
import {guideOffers,guidePlanNames,priceHeadline} from '../src/lib/fin-offers.mjs';
import {getNationalAdvertisedMarket,getZipMarket,listZipCodes} from '../src/lib/commercial-market.mjs';
import {getSupplementalMarket} from '../src/lib/supplemental-market.mjs';
import {supplementalOffers} from '../src/lib/supplemental-catalog.mjs';
const p={slug:'optimum',program:'optimum'},cable=guideOffers(p,2);
assert.deepEqual(cable.map(o=>[o.name,o.downloadMbps,o.monthlyPrice,o.technology,o.uploadMbps]),[["Internet 300 Mbps",300,35,"cable",20],["Internet 500 Mbps",500,45,"cable",20],["1 Gig Internet",940,55,"cable",35]]);
assert.equal(priceHeadline(cable).startingPrice,35);assert(cable.every(o=>guidePlanNames(p).includes(o.name)));assert.equal(guideOffers(p,1).length,4);assert.equal(guideOffers(p,3).length,4);
const byProvider={},issues=[];
function check(rows,scope){for(const p of rows){const k=byProvider[p.slug]??={scopes:0,plans:0};k.scopes++;k.plans+=p.offers.length;if(!Number.isFinite(p.startingPrice)||p.startingPrice<=0||!p.offers.length||p.offers.some(o=>!Number.isFinite(o.monthlyPrice)||o.monthlyPrice<=0))issues.push({scope,provider:p.slug,startingPrice:p.startingPrice,plans:p.offers.map(o=>[o.name,o.monthlyPrice])});}}
check([...getNationalAdvertisedMarket(),...supplementalOffers()],'national');for(const zip of listZipCodes())check([...getZipMarket(zip).providers,...getSupplementalMarket([zip])],zip);
console.log(JSON.stringify({byProvider,issueCount:issues.length,examples:issues.slice(0,30)},null,2));assert.equal(issues.length,0,'Every listed provider must have priced plans');
