// Source-only audit; no network, build, deployment or lead submission.
import assert from 'node:assert/strict';
import {guideOffers,guidePlanNames,priceHeadline} from '../src/lib/fin-offers.mjs';
import {getNationalAdvertisedMarket,getZipMarket,listZipCodes} from '../src/lib/commercial-market.mjs';
import {getSupplementalMarket} from '../src/lib/supplemental-market.mjs';
import {supplementalOffers} from '../src/lib/supplemental-catalog.mjs';
import {legacyRows} from '../src/lib/him-legacy-internet.mjs';
import {getCommercialProviders} from '../src/lib/commercial-market.mjs';
import {readFileSync} from 'node:fs';
const p={slug:'optimum',program:'optimum'},cable=guideOffers(p,2);
assert.deepEqual(cable.map(o=>[o.name,o.downloadMbps,o.monthlyPrice,o.technology,o.uploadMbps]),[["Internet 300 Mbps",300,35,"cable",20],["Internet 500 Mbps",500,45,"cable",20],["1 Gig Internet",940,55,"cable",35]]);
assert.equal(priceHeadline(cable).startingPrice,35);assert(cable.every(o=>guidePlanNames(p).includes(o.name)));assert.equal(guideOffers(p,1).length,5);assert.equal(guideOffers(p,3).length,5);assert(guideOffers(p,1).some(o=>o.downloadMbps===8000&&o.monthlyPrice===90));
const byProvider={},issues=[];
function check(rows,scope){for(const p of rows){const k=byProvider[p.slug]??={scopes:0,plans:0};k.scopes++;k.plans+=p.offers.length;if(!Number.isFinite(p.startingPrice)||p.startingPrice<=0||!p.offers.length||p.offers.some(o=>!Number.isFinite(o.monthlyPrice)||o.monthlyPrice<=0))issues.push({scope,provider:p.slug,startingPrice:p.startingPrice,plans:p.offers.map(o=>[o.name,o.monthlyPrice])});}}
check([...getNationalAdvertisedMarket(),...supplementalOffers()],'national');const ids=getCommercialProviders(),shards=new Map();for(const zip of listZipCodes()){const wired=getZipMarket(zip).providers,prefix=zip.slice(0,3);if(!shards.has(prefix)){let data={};try{data=JSON.parse(readFileSync('public/data/fin-research/zip-'+prefix+'.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}shards.set(prefix,data);if(shards.size>12)shards.delete(shards.keys().next().value);}check([...wired,...getSupplementalMarket([zip]),...legacyRows(shards.get(prefix)[zip],wired,ids).map(p=>({...p,startingPrice:p.price}))],zip);}
console.log(JSON.stringify({byProvider,issueCount:issues.length,examples:issues.slice(0,30)},null,2));assert.equal(issues.length,0,'Every listed provider must have priced plans');
