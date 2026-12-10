// Source-only fixtures; no build or live network requests.
import assert from 'node:assert/strict';
import {geographicBuyingDecision} from '../src/lib/him-geographic-buying-decision.mjs';
import {providerBuyingGuidance} from '../src/lib/him-provider-buying-guidance.mjs';
const row=(zip,...providers)=>({zip,providers});
const A={name:'Example Fiber',fiber:true,cable:false},B={name:'Example Cable',fiber:false,cable:true},C={name:'Other Fiber',fiber:true,cable:false};
const fixtures=[
 ['no-postal-scope',[]],
 ['no-wired-report',[row('11111')]],
 ['single-fiber',[row('11111',A)]],
 ['single-cable',[row('11111',B)]],
 ['single-partner',[row('11111',{name:'Example Partner',fiber:false,cable:false})]],
 ['fiber-cable',[row('11111',A,B)]],
 ['fiber-cable',[row('11111',{name:'Mixed Network',fiber:true,cable:true})]],
 ['multiple-partners',[row('11111',A,C)]],
 ['postal-choice-gap',[row('11111',A,B),row('22222',A)]],
 ['provider-footprint',[row('11111',A),row('22222')],'Example Fiber'],
 ['provider-unmatched',[row('11111')],'Example Fiber']
];
for(const [kind,zipRows,providerName] of fixtures){
 const zips=zipRows.map(r=>r.zip);
 const result=geographicBuyingDecision({family:'city',zips,zipRows,providerName});
 assert.equal(result.kind,kind);
 assert(result.heading&&result.text);
 assert(result.zip===null||zips.includes(result.zip));
}
assert.throws(()=>geographicBuyingDecision({family:'city',zips:['11111'],zipRows:[row('22222',A)]}));
assert.throws(()=>geographicBuyingDecision({family:'city',zips:['11111','11111'],zipRows:[row('11111',A),row('11111',B)]}));
const guides=Object.values(providerBuyingGuidance);
assert.equal(guides.length,13);
for(const field of ['title','body','question','answer'])assert.equal(new Set(guides.map(r=>r[field])).size,13);
console.log(JSON.stringify({geographicFixtures:fixtures.length,rejectedScopes:2,nationalProviderGuides:guides.length}));
