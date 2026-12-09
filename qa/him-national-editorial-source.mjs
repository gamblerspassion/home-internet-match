import assert from 'node:assert/strict';
import {mkdirSync,openSync,writeSync,closeSync,writeFileSync} from 'node:fs';
import {editorialInventory,editorialReferenceEnabled} from '../src/lib/him-editorial-reference.mjs';
import {supplementalEditorialInventory,supplementalEditorialEnabled} from '../src/lib/him-supplemental-editorial-reference.mjs';
import {listRenderablePaths,getSeoDisposition} from '../src/lib/seo-publication.mjs';
import {listViasatExpansionPaths} from '../src/lib/supplemental-local.mjs';
import {viasatZipEvidence} from '../src/lib/viasat-zip-evidence.mjs';
import {supplementalProvider} from '../src/lib/supplemental-catalog.mjs';
import {marketContext} from '../src/lib/market-context.mjs';
import {routeScope} from '../src/lib/geographic-scope.mjs';
import {offerScope,offerSpeed} from '../src/lib/local-buying-highlights.mjs';
import {offerUploadLabel} from '../src/lib/offer-speed.mjs';
import {formatMarketPrice as price} from '../src/lib/market-view.mjs';
const env={HIM_RESULT_DESIGN_PREVIEW:'true',HIM_EDITORIAL_REFERENCE_PREVIEW:'true',HIM_EDITORIAL_NATIONWIDE_PREVIEW:'true'};
const known=new Set(listRenderablePaths());
const viasatRoutes=listViasatExpansionPaths();assert.equal(known.size,56812+viasatRoutes.length-1,'Unexpected route delta outside Viasat');
const viasat=supplementalProvider('viasat');
const inventory=[...editorialInventory.map(path=>({path,kind:'original',enabled:editorialReferenceEnabled})),...supplementalEditorialInventory.map(path=>({path,kind:'supplemental',enabled:supplementalEditorialEnabled}))].sort((a,b)=>a.path.localeCompare(b.path));
assert.equal(new Set(inventory.map(x=>x.path)).size,inventory.length,'Editorial template collision');
mkdirSync('evidence/national-editorial',{recursive:true});
const fd=openSync('evidence/national-editorial/expected.jsonl','w');
const counts={}, totals={plans:0,providerCoverage:0,zipRows:0};
try{
 for(const {path,kind,enabled} of inventory){
  assert(known.has(path),'Not renderable '+path);
  assert(enabled(path,env),'Missing preview '+path);
  for(const blocked of [{HIM_RELEASE_AUTHORIZED:'true'},{HIM_ORDER_SUBMISSION_ENABLED:'true'},{CONTEXT:'production'},{HIM_EDITORIAL_REFERENCE_PREVIEW:'false'},{HIM_RESULT_DESIGN_PREVIEW:'false'}])assert(!enabled(path,{...env,...blocked}),'Unsafe preview scope '+path);
  const scope=routeScope(path);assert(scope?.zips?.length,'Missing scope '+path);
  const key=kind+':'+scope.family;counts[key]=(counts[key]||0)+1;
  const record={path,kind,family:scope.family,decision:getSeoDisposition(path)?.decision};
  if(kind==='original'){
   const c=marketContext(path);assert(c,'Missing source '+path);
   record.plans=c.m.providers.flatMap(p=>p.offers.map(o=>({provider:p.slug,plan:o.name,facts:[o.name,offerSpeed(o),offerUploadLabel(o),price(o.monthlyPrice),offerScope(o),o.priceNote,o.contract,o.contractTerms,o.dataCap,...(o.features||[]),...(Number.isFinite(o.regularPrice)&&o.regularPrice>0&&o.regularPrice!==o.monthlyPrice?[price(o.regularPrice)]:[])].filter(Boolean)})));
   record.coverage=c.m.providers.map(p=>({provider:p.slug,cells:[p.name,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug)).length,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug&&v.fiber)).length,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug&&v.cable)).length]}));
   record.zipRows=(c.m.family==='state'?[]:c.m.family==='provider-state'?c.zipRows.filter(z=>z.providers.length>0):c.zipRows).map(z=>({zip:z.zip,providers:z.providers.map(p=>p.name),fiber:z.providers.filter(p=>p.fiber).length}));
   for(const k of Object.keys(totals))totals[k]+=record[k==='providerCoverage'?'coverage':k].length;
  }
  if(scope.provider==='viasat')record.viasat={count:scope.zips.filter(z=>viasatZipEvidence(z)).length,associated:scope.zips.length,plans:viasat.offers.map(o=>({name:o.name,price:price(o.monthlyPrice),regular:price(o.regularPrice)}))};
  writeSync(fd,JSON.stringify(record)+'\n');
 }
}finally{closeSync(fd);}
const summary={routes:inventory.length,counts,totals,renderable:known.size,viasatAdded: viasatRoutes.length-1,productionActivation:false};
writeFileSync('evidence/national-editorial/source-inventory.json',JSON.stringify(summary,null,2));
console.log('NATIONAL_EDITORIAL_SOURCE',JSON.stringify(summary));
