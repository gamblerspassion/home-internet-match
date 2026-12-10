import {compareAdvertisedOffers} from './offer-speed.mjs';
const key=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
// Reviewed reporting-name aliases, not fuzzy matches or a new availability catalog.
const aliases={metronetholdings:'metronet',texaswindstreaminc:'windstream',altafibernetworksolutions:'altafiber',mediacomxtream:'mediacom',gfiber:'gfiber',googlefiber:'gfiber',viasatinc:'viasat',coxcommunications:'cox',conexonconnectllc:'conexonconnect',pointbroadbandfiberholdingllc:'pointbroadband',cspirewireless:'cspire',risebroadband:'riseinternet',mobilcommincdbaheavenwirenet:'heavenwire',xiberllc:'xiber',attair:'att',attfiber:'att',armstrongutilitiesinc:'armstrong',wowinternetcablephone:'wow',arvig:'arvigmultiwav',clearwave:'clearwavefiber',blueridgecabletechnologies:'blueridgecable',huntercommunicationsinc:'huntercommunications',greatplainscommunicationsllc:'rightfiberformerlygreatplains',cspire:'cspire',consolidatedcommunications:'consolidatedcommunications'};
// Reviewed official destinations from fin-wired-offer-evidence.json; no offer price or checkout eligibility inferred.
const extra=[
 {name:'Metronet',url:'https://www.t-mobile.com/home-internet/fiber/plans',types:['fiber'],discoveryOnly:true},
 {name:'Frontier',url:'https://go.frontier.com/fiber/internet',types:['fiber'],discoveryOnly:true},
 {name:'Windstream',url:'https://www.gokinetic.com/',types:['fiber'],discoveryOnly:true},
 {name:'AT&T',url:'https://www.att.com/internet/fiber/',types:['fiber'],discoveryOnly:true},
 {name:'Optimum',url:'https://www.optimum.com/internet',types:['fiber','cable'],discoveryOnly:true},
 {name:'Xfinity',url:'https://www.xfinity.com/learn/internet-service',types:['fiber','cable'],discoveryOnly:true},
 {name:'HughesNet',price:39.99,scope:'Lite plan, first 12 months with ACH; fees extra',planExamples:[{name:'Lite',monthlyUsd:39.99,technology:'satellite',scope:'ACH discount; equipment and other fees extra',promoMonths:12}],date:'2026-12-03',url:'https://www.hughesnet.com/home-satellite-internet-plans',types:['satellite']},
 {name:'Viasat',price:39.99,scope:'Essentials introductory starting price, then $69.99/mo; address dependent',planExamples:[{name:'Essentials',monthlyUsd:39.99,technology:'satellite',scope:'Starting price; then $69.99/mo; address dependent',promoMonths:12}],date:'2026-12-03',url:'https://www.viasat.com/satellite-internet/plans/',types:['satellite']},
 {name:'Cox',url:'https://www.cox.com/residential/internet.html',types:['cable','fiber']},
 {name:'Verizon',planExamples:[{name:'5G Home',monthlyUsd:35,technology:'fixed_wireless',scope:'With eligible Verizon mobile plan; check address'}],url:'https://www.verizon.com/home/internet/',types:['fixed_wireless','fiber']},
 {name:'Heavenwire',planExamples:[{name:'HW-7 · 7 Mbps',downloadMbps:7,monthlyUsd:77.20,technology:'fixed_wireless',scope:'2-year agreement; includes $12.25/mo required fees'},{name:'HW-10 · 10 Mbps',downloadMbps:10,monthlyUsd:102.20,technology:'fixed_wireless',scope:'2-year agreement; includes $12.25/mo required fees'}],url:'https://www.heavenwire.net/heavenwire-services',types:['fixed_wireless']},
 {name:'Xiber',url:'https://xiber.com/residential/residents',types:['fiber']},
 {name:'Consolidated Communications',url:'https://www.consolidated.com/residential',types:['fiber','dsl']},
 {name:'CenturyLink',url:'https://www.centurylink.com/',types:['dsl','fiber']}
];
// Local artwork and verified brand domains take precedence over generic initials.
const brands={metronet:[null,'t-mobile.com'],frontier:[null,'frontier.com'],windstream:[null,'gokinetic.com'],att:[null,'att.com'],optimum:[null,'optimum.com'],xfinity:[null,'xfinity.com'],spectrum:['spectrum','spectrum.com'],consolidatedcommunications:['consolidated-communications','consolidated.com'],altafiber:['altafiber','altafiber.com'],hughesnet:['hughesnet','hughesnet.com'],viasat:['viasat','viasat.com'],mediacom:['mediacom','mediacomcable.com'],gfiber:['google-fiber','gfiber.com'],astoundbroadband:['astound','astound.com'],fidiumfiber:['fidium','fidiumfiber.com'],sparklight:['sparklight','sparklight.com'],wow:['wow','wowway.com'],ziplyfiber:['ziply','ziplyfiber.com'],cox:['cox','cox.com'],verizon:['verizon','verizon.com'],centurylink:[null,'centurylink.com'],quantumfiber:[null,'q.com'],breezeline:[null,'breezeline.com'],allofiber:[null,'allocommunications.com'],nextlink:[null,'nextlinkinternet.com'],riseinternet:[null,'risebroadband.com'],heavenwire:[null,'heavenwire.net'],xiber:[null,'xiber.com']};
const partnerNames={frontier:['frontier'],kinetic:['kinetic','windstream'],brightspeed:['brightspeed'],spectrum:['spectrum','charter'],xfinity:['xfinity','comcast'],optimum:['optimum','altice'],'att-fiber':['att'],'att-air':['att'],'verizon-fios':['verizon'],'tmobile-fiber':['metronet','metronetholdings','tmobile'],'tmobile-5g':['tmobile'],starlink:['starlink'],viasat:['viasat']};
const label=t=>({fiber:'Fiber',cable:'Cable',fixed_wireless:'Fixed wireless',dsl:'DSL',satellite:'Satellite'}[t]||t);
export const normalize=v=>{const k=key(v);if(k.startsWith('windstream'))return 'windstream';return aliases[k]||k;};
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const speedLabel=v=>v>=1000?`${v/1000} Gbps`:`${v} Mbps`;
export function additionalProviderRows(research,references,active=[]){
 const excluded=new Set(active.flatMap(slug=>partnerNames[slug]||[normalize(slug)]));
 const catalog=providerCatalog(references);
 const grouped=new Map();
 for(const n of research?.network||[]){
  if(n[7]!=='2025-12-31'||!positive(n[5]))continue;
  const id=normalize(n[0]),reportId=normalize(n[1]);
  if(excluded.has(id)||excluded.has(reportId))continue;
  const ref=catalog.get(id)||catalog.get(reportId);if(!ref)continue;
  const k=normalize(ref.name);if(excluded.has(k)||!ref.url||(ref.discoveryOnly&&!ref.types.includes(n[3])))continue;
  const row=grouped.get(k)||{key:k,ref,types:new Set(),footprint:0};
  row.types.add(n[3]);row.footprint=Math.max(row.footprint,Number(n[4])||0);grouped.set(k,row);
 }
 return [...grouped.values()].sort((a,b)=>Number(b.types.has('fiber')||b.types.has('cable'))-Number(a.types.has('fiber')||a.types.has('cable'))||b.footprint-a.footprint||a.ref.name.localeCompare(b.ref.name)).map(r=>({...r,types:[...r.types]}));
}

export function providerCatalog(references){return new Map([...extra,...references].map(r=>[normalize(r.name),r]));}
export function excludedProviderKeys(active=[]){return new Set(active.flatMap(slug=>partnerNames[slug]||[normalize(slug)]));}
function compatibleTechnology(technology,types,refTypes=[]){if(!technology||technology==='fixed broadband'||technology==='mixed')return refTypes.some(t=>types.includes(t))||!refTypes.length;return technology.split('/').some(t=>types.includes(t.trim()));}
export function compactPlans(ref,types,date=new Date().toISOString().slice(0,10)){if(ref.historicalPrice||(ref.offerExpiration&&ref.offerExpiration<date))return [];
 const plans=(ref.planExamples||[]).filter(p=>positive(p.monthlyUsd)&&(positive(p.downloadMbps)||p.name)&&compatibleTechnology(p.technology,types,ref.types)&&(!p.offerExpiration||p.offerExpiration>=date));
 // Preserve explicit, single-tier price/speed evidence already present in the approved reference.
 // Never combine separate speed evidence with an unrelated starting price.
 const evidence=ref.speedEvidence,pairedSpeed=evidence?.downloadMbps;
 if(!plans.length&&evidence?.kind==='paired'&&Array.isArray(pairedSpeed)&&pairedSpeed.length===1&&positive(pairedSpeed[0])&&positive(ref.price)&&ref.types?.some(t=>types.includes(t)))plans.push({downloadMbps:pairedSpeed[0],monthlyUsd:ref.price,scope:ref.scope,sourceUrl:evidence.url||ref.url,offerExpiration:ref.offerExpiration});
 return plans.sort(compareAdvertisedOffers).filter((p,i,all)=>all.findIndex(q=>q.monthlyUsd===p.monthlyUsd&&q.downloadMbps===p.downloadMbps&&q.name===p.name&&q.technology===p.technology&&q.scope===p.scope)===i).map(p=>({name:p.name||(positive(p.downloadMbps)?speedLabel(p.downloadMbps):'Internet'),speed:positive(p.downloadMbps)?'Up to '+speedLabel(p.downloadMbps):null,price:`$${p.monthlyUsd.toFixed(2)}/mo`,scope:p.scope||ref.scope||'Published price example',terms:p.promoMonths?`First ${p.promoMonths} months`:null,url:p.sourceUrl||ref.url}));}
export function cardModel(row){const {ref}=row;let url;try{url=new URL(ref.url);}catch{}if(url?.protocol!=='https:')return null;const b=brands[row.key];const domain=b?.[1]||url.hostname.replace(/^www\./,'');const plans=compactPlans(ref,row.types);for(const p of plans)p.scope='Published example: '+p.scope;const example=positive(ref.price)&&!ref.historicalPrice&&(!ref.offerExpiration||ref.offerExpiration>=new Date().toISOString().slice(0,10));const retailLinks={astoundbroadband:'https://www.astound.com/',quantumfiber:'https://www.quantumfiber.com/',spectrum:'https://www.spectrum.com/internet',verizon:'https://www.verizon.com/home/internet/'};return {key:row.key,name:ref.name==='Windstream'?'Kinetic (Windstream)':ref.name,types:row.types.map(label).join(' / '),discoveryOnly:ref.discoveryOnly===true,url:retailLinks[row.key]||url.href,brand:[b?.[0]||null,domain,ref.name],plans,price:example?`$${ref.price.toFixed(2)}/mo`:null,scope:ref.scope||null};}
