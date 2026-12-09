import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {getCommercialProviders,listZipCodes,getZipEvidence} from '../src/lib/commercial-market.mjs';
import {getSupplementalMarket} from '../src/lib/supplemental-market.mjs';
import {supplementalOffers} from '../src/lib/supplemental-catalog.mjs';
import {exactZipEvidence} from '../src/lib/geographic-zip-evidence.mjs';
import {areaAdditionalModels} from '../src/lib/area-additional-providers.mjs';
import {normalize} from '../src/lib/additional-provider-model.mjs';
import {positiveReport} from '../src/lib/him-technology-presence.mjs';
const data=JSON.parse(readFileSync('src/data/research/provider-zip-research.json','utf8'));
const known=new Set(listZipCodes());
const slugs=[...new Set([...getCommercialProviders(),...supplementalOffers()].map(p=>p.slug))];
const eligible=new Map([...known].map(z=>[z,new Map([...getZipEvidence(z),...getSupplementalMarket([z])].map(p=>[p.slug,p.technologies.map(t=>t==='5g'?'fixed_wireless':t)]))]));
const results=[],examples=[];
for(const slug of slugs){
 const r={slug,positiveReports:0,under25:0,under25Listed:0,under25Missing:0,atLeast25Listed:0,atLeast25Missing:0,positiveUnknownPercentage:0};
 for(const [zip,technologies] of Object.entries(data[slug]||{})){
  if(!known.has(zip))continue;
  for(const [technology,n] of Object.entries(technologies)){
   if(!positiveReport(n))continue;
   // Compare only the program's technology, not unrelated network products.
   if(['att-air','tmobile-5g'].includes(slug)?technology!=='fixed_wireless':slug==='starlink'?technology!=='satellite':!['fiber','cable'].includes(technology))continue;
   r.positiveReports++;const listed=eligible.get(zip).get(slug)?.includes(technology)||false;
   const percent=100*n[2]/n[3];
   if(percent<25){r.under25++;r[listed?'under25Listed':'under25Missing']++;}else r[listed?'atLeast25Listed':'atLeast25Missing']++;
   if(!listed)examples.push({slug,zip,technology,percent,locations:n[2],denominator:n[3],network:n[0]});
  }
 }
 results.push(r);
}
const alternatives=new Map();const classified={featuredDifferentTechnology:0,alternativeNameMatched:0,rawNameMatchedOnly:0,noExactNameMatch:0};const byProvider={};
for(const gap of examples){const {zip,slug,network,technology}=gap;const active=[...eligible.get(zip).keys()];let a=alternatives.get(zip);if(!a){a={cards:areaAdditionalModels([zip],active),raw:exactZipEvidence(zip)?.network||[]};alternatives.set(zip,a);}
 const keys=new Set([normalize(network),normalize(slug)]);if(slug==='tmobile-fiber')keys.add('metronet');if(slug==='verizon-fios')keys.add('verizon');if(slug==='att-fiber')keys.add('att');
 const matches=n=>keys.has(normalize(n));
 const disposition=active.includes(slug)?'featuredDifferentTechnology':a.cards.some(c=>matches(c.name)||matches(c.key))?'alternativeNameMatched':a.raw.some(n=>matches(n[0])&&n[3]===technology&&n[5]>0)?'rawNameMatchedOnly':'noExactNameMatch';
 gap.discoveryDisposition=disposition;classified[disposition]++;const row=byProvider[slug]??={};row[disposition]=(row[disposition]||0)+1;
}
mkdirSync('evidence',{recursive:true});
const summary={zipCount:known.size,results,missingPositiveReportCount:examples.length,uniqueAffectedZips:new Set(examples.map(x=>x.zip)).size,classified,byProvider,limitations:'Positive dated network evidence is not retail program eligibility, current price, installability, or confirmation that the reporting name matches a currently authorized retail product. Discovery categories use reviewed provider name matching; unmatched aliases may still be present. This audit identifies candidate omissions; it does not alter featured cards, shopping data, checkout or the live site.'};
writeFileSync('evidence/coverage-presence-summary.json',JSON.stringify(summary,null,2));
writeFileSync('evidence/positive-report-catalog-gaps.json',JSON.stringify(examples));
console.log(JSON.stringify(summary,null,2));

// Repeat reconciliation after reviewed provider-reference additions. No commercial inventory changes.
