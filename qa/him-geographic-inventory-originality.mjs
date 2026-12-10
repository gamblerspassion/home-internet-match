// Source-only full inventory audit. Run from repository root; no build or deploy.
// Reports equivalence of actual evidence rather than forcing artificial textual uniqueness.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {listSeoDispositions} from '../src/lib/seo-publication.mjs';
import {editorialInventory} from '../src/lib/him-editorial-reference.mjs';
import {routeScope,postal,postalShoppingUrl} from '../src/lib/geographic-scope.mjs';
import {marketContext} from '../src/lib/market-context.mjs';
import {listSupplementalExpansionPaths,supplementalLocalContext} from '../src/lib/supplemental-local.mjs';
import {shoppingCopy} from '../src/lib/supplemental-copy.mjs';
import {providerBuyingGuidance} from '../src/lib/him-provider-buying-guidance.mjs';
const editorial=new Set(editorialInventory),supplemental=new Set(listSupplementalExpansionPaths());
const families=new Set(['city','state','zip','neighborhood','provider-city','provider-state']);
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const rows=listSeoDispositions().filter(r=>r.decision==='INDEX'&&families.has(r.family));
const counts={},equivalent=new Map(),copyGroups=new Map(),uncovered=[],errors=[];
function group(map,key,path){const x=map.get(key);if(x){x.count++;if(x.examples.length<5)x.examples.push(path);}else map.set(key,{count:1,examples:[path]});}
for(const r of rows){
 try{
  const family=counts[r.family]??={total:0,standard:0,supplemental:0,other:0};family.total++;
  const scope=routeScope(r.path);
  if(!scope){uncovered.push({path:r.path,reason:'no routeScope'});family.other++;continue;}
  const zips=[...new Set(scope.zips)].sort();
  assert.equal(zips.length,scope.zips.length,r.path+' duplicate ZIPs');
  assert(zips.every(z=>postal(z)?.state===scope.state),r.path+' cross-state postal evidence');
  group(equivalent,digest([scope.state,scope.provider??null,zips]),r.path);
  if(supplemental.has(r.path)){
   const c=supplementalLocalContext(r.path);
   assert(c&&c.location,r.path+' missing supplemental context');
   const copy=shoppingCopy(c);
   assert(copy.localAdvice.length>0,r.path+' missing local analysis');
   assert(!copy.localAdvice.some(t=>/undefined|NaN|0 of 0/.test(t)),r.path+' invalid text');
   group(copyGroups,digest(copy.localAdvice),r.path);family.supplemental++;
  }else if(editorial.has(r.path)){
   const c=marketContext(r.path);
   assert(c?.buyingDecision,r.path+' missing buying decision');
   const d=c.buyingDecision;
   assert(d.zip===null||zips.includes(d.zip),r.path+' external sample ZIP');
   assert(d.zip===null||postalShoppingUrl(d.zip),r.path+' invalid shopping link');
   assert(d.heading&&d.text&&!/undefined|NaN/.test(d.text),r.path+' invalid copy');
   group(copyGroups,digest([d.heading,d.text]),r.path);family.standard++;
  }else{family.other++;uncovered.push({path:r.path,reason:'separate historical or utility template'});}
 }catch(e){errors.push({path:r.path,error:String(e)});}
}
const top=map=>[...map.values()].filter(x=>x.count>1).sort((a,b)=>b.count-a.count).slice(0,20);
const groups=Object.values(providerBuyingGuidance);
assert.equal(new Set(groups.map(g=>g.body)).size,13);
console.log(JSON.stringify({indexableGeographicRoutes:rows.length,counts,exactEvidenceGroups:equivalent.size,largestEquivalentEvidenceGroups:top(equivalent),exactDecisionTextGroups:copyGroups.size,largestRepeatedDecisionGroups:top(copyGroups),uncoveredCount:uncovered.length,uncoveredExamples:uncovered.slice(0,25),errors:errors.slice(0,50),errorCount:errors.length,notes:'Equivalent evidence can legitimately yield identical guidance. Review these clusters for distinct search intent; do not alter factual values for uniqueness.'},null,2));
if(errors.length)process.exitCode=1;
