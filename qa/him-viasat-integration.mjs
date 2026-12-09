import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {supplementalOffers,supplementalProvider,sortSupplementalPartners} from '../src/lib/supplemental-catalog.mjs';
import {getSupplementalMarket,getSupplementalMask} from '../src/lib/supplemental-market.mjs';
import {viasatZipEvidence,viasatEvidenceInventory} from '../src/lib/viasat-zip-evidence.mjs';
import {listZipCodes,getZipMarket} from '../src/lib/commercial-market.mjs';
import {getSeoDisposition,listRenderablePaths,listIndexablePaths,listProposedRedirects} from '../src/lib/seo-publication.mjs';
import {supplementalLocalContext,listViasatExpansionPaths,getSupplementalExpansionFamily,supplementalGeography,validateSupplementalExpansion} from '../src/lib/supplemental-local.mjs';
import {providerLocalReports} from '../src/lib/fin-editorial.mjs';
import {providerCitySales} from '../src/lib/provider-city-sales.mjs';
import {routeScope} from '../src/lib/geographic-scope.mjs';
import {supplementalEditorialEnabled} from '../src/lib/him-supplemental-editorial-reference.mjs';
import {toSignupCatalog} from '../src/lib/market-view.mjs';
import {offerDownloadLabel,offerDownloadBasis} from '../src/lib/offer-speed.mjs';
import {providerHandoffUrl} from '../src/lib/provider-handoff.mjs';
import {checkMarketSelection} from '../src/lib/client/checkout-selection.mjs';
import {lookupZip,setMarketOrderAction} from '../src/lib/client/static-market.mjs';
import {prepareLead} from '../src/lib/client/lead-payload.mjs';
import {requiresProviderSsn} from '../src/lib/client/identity-requirements.mjs';
import {additionalProviderRows} from '../src/lib/additional-provider-model.mjs';
import {mapHimLead,sendToHimSheet} from '../netlify/lib/him-fin-sheet.mjs';
const v=supplementalProvider('viasat');
assert.deepEqual(supplementalOffers().map(p=>p.slug),['viasat','att-air','tmobile-5g','starlink']);
assert.deepEqual(v.offers.map(o=>[o.name,o.monthlyPrice,o.regularPrice,o.contract]),[['Essentials',39.99,69.99,'24-month agreement'],['Unleashed',69.99,99.99,'No long-term contract'],['Unleashed Max',109.99,179.99,'No long-term contract']]);
assert(v.offers.every(o=>o.speedEvidence?.kind==='network-baseline'&&o.speedEvidence.maxMbps===80&&o.downloadMbps===null&&o.priceNote.includes('equipment lease')&&o.priceNote.includes('temporary bursts')));
assert.deepEqual(v.offers.map(o=>o.speedEvidence.burstMbps),[150,180,200]);
assert.deepEqual(v.offers.map(offerDownloadLabel),['Up to 150 Mbps','Up to 180 Mbps','Up to 200 Mbps']);
assert(v.offers.every(o=>offerDownloadBasis(o)==='Burst speed'));
assert.equal(v.startingPriceNote,v.offers[0].priceNote);assert(existsSync('public'+v.logo));
assert.equal(providerHandoffUrl('viasat'),null);assert(!requiresProviderSsn('viasat'));assert(providerHandoffUrl('starlink'));
assert.equal(toSignupCatalog(supplementalOffers()).find(p=>p.slug==='viasat').plans.length,3);
const known=listZipCodes().sort(),knownSet=new Set(known),reported=viasatEvidenceInventory(),counts={lookupZips:known.length,exactReports:reported.size,eligibleZipReports:0,eligiblePlans:0,negativeZips:0,byState:{}};
const shards=new Map();globalThis.fetch=async url=>{if(!shards.has(url))shards.set(url,JSON.parse(readFileSync('public'+url,'utf8')));return {ok:true,status:200,json:async()=>shards.get(url)}};
for(const zip of known){
 const e=reported.get(zip),extras=getSupplementalMarket([zip]),m=await lookupZip(zip),p=m.wirelessOptions.find(p=>p.slug==='viasat');
 assert.equal(Boolean(e),Boolean(p),zip);assert.equal(Boolean(getSupplementalMask(zip)&16),Boolean(e),zip);
 assert.deepEqual(m.wirelessOptions.map(p=>p.slug),extras.map(p=>p.slug),zip);
 if(!p){counts.negativeZips++;assert.equal(checkMarketSelection(m,'viasat','Essentials').ok,false);continue;}
 counts.eligibleZipReports++;counts.byState[m.state]=(counts.byState[m.state]||0)+1;assert.equal(m.wirelessOptions[0].slug,'viasat');
 assert.deepEqual(p.reportedCoverage.satellite,[e.locations,e.denominator]);assert.equal(p.offers.length,3);
 for(const o of p.offers){assert(checkMarketSelection(m,'viasat',o.name).ok);const a={dataset:{}};setMarketOrderAction(a,'viasat',zip,o.name);assert.equal(a.dataset.signupProvider,'viasat');assert.equal(a.dataset.signupPlan,o.name);assert.equal(a.dataset.marketZip,zip);counts.eligiblePlans++;}
 assert.equal(checkMarketSelection(m,'viasat','__not_a_plan__').ok,false);
}
assert(counts.eligibleZipReports>0);assert.equal(counts.eligibleZipReports+counts.negativeZips,known.length);
assert.equal(supplementalLocalContext('/provider/viasat').provider.slug,'viasat');assert(listRenderablePaths().includes('/provider/viasat'));
const routes=listViasatExpansionPaths(),routeCounts={national:0,state:0,city:0,reportPairs:0};
assert.equal(new Set(routes).size,routes.length);
const available=new Set(listRenderablePaths()),redirects=new Set(listProposedRedirects().map(r=>r.from));
const preview={HIM_RESULT_DESIGN_PREVIEW:'true',HIM_EDITORIAL_REFERENCE_PREVIEW:'true',HIM_EDITORIAL_NATIONWIDE_PREVIEW:'true'};
for(const path of routes){
 assert(available.has(path)&&getSeoDisposition(path)?.decision==='INDEX'&&!redirects.has(path),path);
 const f=getSupplementalExpansionFamily(path);
 if(f==='historical-provider'){routeCounts.national++;continue;}
 const g=supplementalGeography(path),scope=routeScope(path);
 assert(g&&scope&&g.slug==='viasat'&&scope.provider==='viasat',path);
 assert.deepEqual(scope.zips,[...new Set(g.zips)].sort());
 assert.equal(getSeoDisposition(g.generalPath)?.decision,'INDEX',path);
 const matches=g.zips.filter(z=>reported.has(z));assert(matches.length>0,path);
 const direct=providerLocalReports(g.zips,'viasat');assert.equal(direct.length,matches.length,path);
 for(const d of direct){const e=reported.get(d.zip);assert.equal(d.locations,e.locations);assert.equal(d.denominator,e.denominator);assert.equal(d.technology,'satellite');}
 assert(supplementalEditorialEnabled(path,preview),path);
 assert(!supplementalEditorialEnabled(path,{...preview,HIM_ORDER_SUBMISSION_ENABLED:'true'}),path);
 routeCounts.reportPairs+=direct.length;
 if(f==='provider-state')routeCounts.state++;
 else{assert.equal(f,'provider-city');routeCounts.city++;assert(g.population>0);}
}
assert.equal(routeCounts.national,1);assert.equal(routeCounts.state,51);assert(routeCounts.city>0);
assert.equal(listIndexablePaths().length,48731+routes.length);
assert.equal(listRenderablePaths().length,56812+routes.length-1);
assert.equal(providerCitySales(v).plans.length,3);
validateSupplementalExpansion();
console.log('VIASAT_GEOGRAPHIC',JSON.stringify({...routeCounts,renderable:listRenderablePaths().length,indexable:listIndexablePaths().length}));
const e=viasatZipEvidence('45238');assert(e);assert.equal(additionalProviderRows({network:[['Viasat Inc','viasat','0004963088','satellite',100,e.locations,e.denominator,'2025-12-31']]},[],['viasat']).length,0);
const input={form_type:'signup',order_ref:'IA-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',first_name:'Example',last_name:'Customer',email:'example@example.com',phone:'2025550123',address:'123 Example Street',city:'Cincinnati',state:'OH',zip:'45238',provider:'Viasat',provider_slug:'viasat',plan:'Unleashed',listed_price:'69.99',dob:'1980-01-01',adult_confirmed:'true',consent_version:'test',identity_verification_required:'false',identity_verification_status:'not_required'};
const lead=prepareLead(input,'https://homeinternetmatch.com/provider/viasat');assert(lead);assert(!lead.ssn);let captured;const response=await sendToHimSheet(mapHimLead(lead),{fetcher:async (url,opts)=>{captured=JSON.parse(opts.body);return {ok:true,text:async()=>JSON.stringify({status:'ok',version:'him-receiver-v1',order_ref:lead.order_ref,sheet_saved:true,sheet_row:2,customer_email_status:'disabled',source:'HomeInternetMatch'})}}});
assert.equal(response.status,'acknowledged');assert.equal(captured.provider,'Viasat');assert.equal(captured.plan,'Unleashed');assert.equal(captured.source,'HomeInternetMatch');
console.log('VIASAT_INTEGRATION',JSON.stringify({...counts,providerRoute:getSeoDisposition('/provider/viasat'),mockReceiver:response.status}));
