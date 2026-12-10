// Synthetic fixtures; never contacts the receiver, runs a build or deploys.
import assert from 'node:assert/strict';
import {audit,planParts,ORIGIN} from '../scripts/him-publication-draft.mjs';
import {publicationLocalRedirects,articleMigration,predecessorSlugs} from '../src/lib/him-article-migration.mjs';
import {prepareLead} from '../src/lib/client/lead-payload.mjs';
import {mapHimLead,sendToHimSheet} from '../netlify/lib/him-fin-sheet.mjs';
import {checkMarketSelection} from '../src/lib/client/checkout-selection.mjs';
import {publicationMode,publicationRobots} from '../src/lib/him-publication-mode.mjs';

const old=predecessorSlugs[0], target=articleMigration.entries[0].to, from='/blog/'+old;
const path=target.slice(0,-1), eligibility=[{path,family:'blog'}], rule={from,to:target,status:301};
const html=(p,robots='index, follow',extra='')=>'<html><head><title>Fixture '+p+'</title><meta name="description" content="Fixture description"><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+ORIGIN+p+'/"></head><body>'+extra+'</body></html>';
const redirect=t=>'<html><head><meta http-equiv="refresh" content="0;url='+t+'"></head></html>';
const good=[{path,html:html(path)},{path:from,html:redirect(target)}];
const options={eligibility,origin:ORIGIN,preview:false,legacyArticleSlugs:[old],expectedRedirects:[rule]};
const clean=audit({...options,pages:good});
assert.deepEqual(clean.errors,[]);
const cases=[
 ['wrong target',[good[0],{path:from,html:redirect('/other/')}],'redirect destination mismatch'],
 ['unexpected redirect',[...good,{path:'/extra',html:redirect(target)}],'unexpected redirect'],
 ['missing redirect',[good[0]],'expected redirect was not emitted'],
 ['ordinary predecessor',[good[0],{path:from,html:html(from,'noindex, follow')}],'expected redirect emitted ordinary page'],
 ['obsolete link',[{path,html:html(path,'index, follow','<a href="'+from+'/">old</a>')},good[1]],'Internal link still points to migrated article'],
 ['wrong robots',[{path,html:html(path,'noindex, follow')},good[1]],'robots mismatch'],
 ['wrong canonical',[{path,html:html('/wrong')},good[1]],'canonical mismatch'],
 ['missing article',[good[1]],'eligible route was not emitted'],
 ['duplicate article',[...good,good[0]],'duplicate emitted route'],
];
for(const [name,pages,error] of cases)assert(audit({...options,pages}).errors.some(e=>e.error===error),name);
assert.equal(planParts(clean.entries).parts.flatMap(p=>p.urls).length,1);
assert.equal(planParts(clean.entries).parts[0].urls[0],ORIGIN+target);
assert.throws(()=>planParts([...clean.entries,...clean.entries]));
assert.equal(publicationLocalRedirects().length,articleMigration.activation==='active'?38:1);
assert.equal(publicationMode({}),'preview');
assert.equal(publicationRobots(true,{}),'noindex, nofollow');
assert.equal(publicationMode({HIM_PRIVATE_PUBLICATION_REHEARSAL:'true'}),'private-rehearsal');
assert.throws(()=>publicationMode({HIM_RELEASE_AUTHORIZED:'true'}));
assert.throws(()=>publicationMode({HIM_ORDER_SUBMISSION_ENABLED:'true'}));

const base={form_type:'signup',order_ref:'IA-00000000000000000000000000000000',first_name:'Synthetic',last_name:'Test',email:'test@example.invalid',phone:'2025550100',address:'1 Test Street',city:'Test City',state:'OH',zip:'45220',provider:'Frontier',provider_slug:'frontier',plan:'Fiber 500',adult_confirmed:'true',consent_version:'fixture',dob:'1980-01-01',identity_verification_required:'false',identity_verification_status:'not_required',listed_price:'44.99'};
const prep=x=>prepareLead(x,ORIGIN+'/test/');
const exact=prep(base),assisted=prep({...base,provider:'Other / Not sure yet',provider_slug:'other',plan:'Agent-assisted plan selection'});
assert(exact);assert(assisted);
assert.equal(prep({...base,plan:''}),null);
assert.equal(prep({...base,dob:'2020-01-01'}),null);
assert.equal(prep({...base,provider:'Spectrum',provider_slug:'spectrum'}),null);
assert.equal(prep({...base,ssn:'000000000'}),null);
const market={providers:[{slug:'frontier',offers:[{name:'Fiber 500'}]}],wirelessOptions:[{slug:'starlink',offers:[{name:'Residential Max'}]}]};
assert(checkMarketSelection(market,'frontier','Fiber 500').ok);
assert(!checkMarketSelection(market,'frontier','Fiber 1 Gig').ok);
assert(!checkMarketSelection(market,'kinetic','Fiber 100').ok);
assert(!checkMarketSelection(market,'starlink','Residential Max').ok);
for(const [payload,mode,status] of [[exact,'valid','acknowledged'],[assisted,'valid','acknowledged'],[exact,'wrong','unconfirmed'],[exact,'network','unconfirmed'],[exact,'error','not_sent']]){
 let called=0;
 const receipt=await sendToHimSheet(mapHimLead(payload),{fetcher:async(_url,opts)=>{
  called++;
  if(mode==='network')throw Error('synthetic network failure');
  const sent=JSON.parse(opts.body);
  assert.equal(sent.order_ref,payload.order_ref);
  assert.equal(sent.source,'HomeInternetMatch');
  const ack=mode==='error'?{status:'error',code:'validation_failed'}:{status:'ok',version:'him-receiver-v1',order_ref:mode==='wrong'?'wrong':sent.order_ref,sheet_saved:true,sheet_row:2,customer_email_status:'disabled'};
  return {ok:true,text:async()=>JSON.stringify(ack)};
 }});
 assert.equal(called,1);assert.equal(receipt.status,status);
}
console.log(JSON.stringify({status:'PASS',redirectAndMetadataFixtures:cases.length+1,receiptFixtures:5,realReceiverRequests:0,builds:0,deploys:0}));
