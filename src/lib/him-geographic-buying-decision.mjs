/** Evidence-based shopping decisions, not estimates of address-level availability. */
const fmt=n=>n.toLocaleString('en-US');
const label=z=>'ZIP '+z;
const area=n=>n===1?'ZIP area':'ZIP areas';
const names=rows=>[...new Set(rows.map(p=>p.name).filter(Boolean))].join(', ');
export function geographicBuyingDecision({family,zips,zipRows,providerName=null}){
 const total=zips.length,postalSet=new Set(zips);
 if(postalSet.size!==total||zipRows.length!==total||new Set(zipRows.map(r=>r.zip)).size!==total||zipRows.some(r=>!postalSet.has(r.zip)))throw Error('Invalid local buying scope');
 if(!total)return {kind:'no-postal-scope',heading:'Start with your service address',text:'Enter the postal code for your home to compare reported networks and available plan options.',zip:null};
 const ranked=[...zipRows].sort((a,b)=>b.providers.length-a.providers.length||a.zip.localeCompare(b.zip));
 const positive=ranked.filter(r=>r.providers.length>0),multiple=positive.filter(r=>r.providers.length>1);
 const fiber=positive.filter(r=>r.providers.some(p=>p.fiber)),cable=positive.filter(r=>r.providers.some(p=>p.cable));
 const both=positive.filter(r=>r.providers.some(p=>p.fiber)&&r.providers.some(p=>p.cable));
 if(providerName){
  const sample=positive[0];
  if(!sample)return {kind:'provider-unmatched',heading:'Check the service address first',text:'No matching wired partner observation appears within the associated postal scope. Confirm the provider’s exact-address eligibility before choosing a plan.',zip:null};
  return {kind:'provider-footprint',heading:'Where to check '+providerName+' first',text:providerName+' has partner service observations in '+fmt(positive.length)+' of '+fmt(total)+' associated '+area(total)+'. '+label(sample.zip)+' is one of the reported areas.'+(positive.length<total?' Other associated postal areas have no matching partner observation in this inventory.':'')+' Use your own service ZIP and street address; a report does not establish service at every home.',zip:sample.zip};
 }
 if(!positive.length)return {kind:'no-wired-report',heading:'Check other connection options',text:(total===1?'This ZIP area has no matching wired partner observation in this inventory.':'None of the '+fmt(total)+' associated ZIP areas has a matching wired partner observation in this inventory.')+' This does not mean wired service is unavailable. Check your address and compare any wireless or satellite options shown.',zip:total===1?zips[0]:null};
 const sample=both[0]??multiple[0]??fiber[0]??cable[0]??positive[0];
 const low=ranked.at(-1);
 if(total>1&&ranked[0].providers.length!==low.providers.length){
  const high=ranked[0];
  return {kind:'postal-choice-gap',heading:'Why the service ZIP matters',text:label(high.zip)+' has '+fmt(high.providers.length)+' reported wired partner '+(high.providers.length===1?'option':'options')+' ('+names(high.providers)+'), while '+label(low.zip)+' has '+fmt(low.providers.length)+'. '+fmt(multiple.length)+' of '+fmt(total)+' associated '+area(total)+' have more than one wired partner observation. Compare the plans for your actual ZIP; neither count establishes how many providers serve a particular home.',zip:high.zip};
 }
 if(both.length){
  return {kind:'fiber-cable',heading:'Compare fiber and cable at your address',text:label(sample.zip)+' has both fiber and cable partner observations: '+names(sample.providers)+'. '+(total>1?fmt(both.length)+' of '+fmt(total)+' associated '+area(total)+' show both technologies. ':'')+' Check the technology of the exact plan, its upload tier and recurring rate; a single provider may report both technologies.',zip:sample.zip};
 }
 if(multiple.length)return {kind:'multiple-partners',heading:'Compare the reported providers side by side',text:label(sample.zip)+' lists '+fmt(sample.providers.length)+' wired partner options: '+names(sample.providers)+'. '+(total>1?fmt(multiple.length)+' of '+fmt(total)+' associated '+area(total)+' have multiple wired partner observations. ':'')+' Confirm which can serve your home, then compare the same speed tier and full recurring charge.',zip:sample.zip};
 const type=fiber.length?'fiber':cable.length?'cable':null;
 return {kind:type?'single-'+type:'single-partner',heading:'Start with the reported wired option',text:label(sample.zip)+' lists '+names(sample.providers)+(type?' with a '+type+' observation':'')+'. '+(total>1?fmt(positive.length)+' of '+fmt(total)+' associated '+area(total)+' have a wired partner observation. ':'')+' Compare this provider’s available tiers and any other network options for your address rather than assuming the fastest advertised tier is necessary.',zip:sample.zip};
}
