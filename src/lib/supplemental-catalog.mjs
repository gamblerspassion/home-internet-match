/** Residential supplemental products. The network report is not a retail address qualification.
 * Wired ranks and wired metrics must remain independent. Starlink never enters our intake. */
import {providerHandoffUrl} from './provider-handoff.mjs';
import {CURRENT_PARTNER_PRICE_GUIDE} from '../data/commercial/currentPartnerPriceGuide.mjs';
const checkedDate='2026-12-10';
const speedEvidenceByPlan={
 'Essentials':{kind:'network-baseline',maxMbps:80,burstMbps:150,sourceUrl:'https://www.viasat.com/satellite-internet/faq/',checkedDate:'2026-12-10'},
 'Unleashed':{kind:'network-baseline',maxMbps:80,burstMbps:180,sourceUrl:'https://www.viasat.com/satellite-internet/faq/',checkedDate:'2026-12-10'},
 'Unleashed Max':{kind:'network-baseline',maxMbps:80,burstMbps:200,sourceUrl:'https://www.viasat.com/satellite-internet/faq/',checkedDate:'2026-12-10'},
 'AT&T Internet Air':{kind:'typical-range',minMbps:90,maxMbps:300,uploadMinMbps:8,uploadMaxMbps:30,sourceUrl:'https://www.att.com/internet/internet-service-plans/',checkedDate},
 'Rely Internet':{kind:'typical-range',minMbps:133,maxMbps:354,sourceUrl:'https://www.t-mobile.com/home-internet/plans',checkedDate},
 'Amplified Internet':{kind:'typical-range',minMbps:170,maxMbps:498,sourceUrl:'https://www.t-mobile.com/home-internet/plans',checkedDate},
 'All-In Internet':{kind:'typical-range',minMbps:170,maxMbps:498,sourceUrl:'https://www.t-mobile.com/home-internet/plans',checkedDate},
 'Residential Max':{kind:'typical-up-to',maxMbps:400,sourceUrl:'https://starlink.com/us/support/article/886607c4-df3e-cdbd-4b3b-f998eda7ad98',checkedDate}
};
const viasatTerms='New eligible residential customers; introductory rates for 12 months. $15/mo equipment lease extra; taxes, surcharges and possible activation charges apply. Standard installation advertised free; nonstandard work may cost extra. Confirm exact address and broadband label.';
const definitions=[
 {bit:16,slug:'viasat',name:'Viasat',logo:'/viasat-logo.webp',technologies:['satellite'],contract:'Contract depends on plan',terms:viasatTerms,sourceUrl:'https://www.viasat.com/satellite-internet/plans/',priceDate:'2026-12-09',plans:[
 ['Essentials',null,39.99,['150 GB high-speed data','Unlimited standard data','Professional standard installation'],{regularPrice:69.99,contract:'24-month agreement',dataCap:'150 GB high-speed data; then unlimited standard data',priceNote:'From $39.99/mo for 12 months, then $69.99/mo. '+viasatTerms+' Baseline network speed up to 80 Mbps; temporary bursts up to 150 Mbps, not guaranteed. Reduced priority after high-speed allowance.'}],
 ['Unleashed',null,69.99,['Unlimited high-speed data','No long-term contract','Professional standard installation'],{regularPrice:99.99,contract:'No long-term contract',dataCap:'Unlimited; network prioritization policy applies',priceNote:'From $69.99/mo for 12 months, then $99.99/mo. '+viasatTerms+' Baseline network speed up to 80 Mbps; temporary bursts up to 180 Mbps, not guaranteed. Heavy use may reduce priority during congestion.'}],
 ['Unleashed Max',null,109.99,['Priority network access','Unlimited high-speed data','EasyCare included','Professional standard installation'],{regularPrice:179.99,contract:'No long-term contract',dataCap:'Unlimited; network prioritization policy applies',priceNote:'From $109.99/mo for 12 months, then $179.99/mo. '+viasatTerms+' Baseline network speed up to 80 Mbps; temporary bursts up to 200 Mbps, not guaranteed. Heavy use may reduce priority during congestion.'}]
 ]},
 {bit:1,slug:'att-air',name:'AT&T Internet Air',logo:'/att-air-logo.webp',technologies:['5g'],contract:'No annual contract',terms:'With AutoPay and paperless billing, plus taxes and fees. Check your address.',sourceUrl:'https://www.att.com/internet/internet-air/',priceDate:'2026-11-30',plans:[['AT&T Internet Air',null,null,['Unlimited data','Included All-Fi Hub','Self-setup']]]},
 {bit:2,slug:'starlink',name:'Starlink',logo:'/starlink-logo.webp',technologies:['satellite'],contract:'Residential satellite internet',terms:'Residential plan rates; equipment and final offer terms at checkout.',sourceUrl:'https://starlink.com/us/service-plans',priceDate:'2026-11-23',plans:[['Residential 100 Mbps',null,null,[]],['Residential 200 Mbps',null,null,[]],['Residential Max',null,null,[]]]},
 {bit:8,slug:'tmobile-5g',name:'T-Mobile Home Internet',logo:'/tmobile-5g-logo.webp',technologies:['5g'],contract:'No annual contract',terms:'With AutoPay, plus taxes and fees. Eligible voice-line savings may apply.',sourceUrl:'https://www.t-mobile.com/home-internet/plans',priceDate:'2026-11-30',plans:[['Rely Internet',null,null,['Gateway included','Unlimited data']],['Amplified Internet',null,null,['Premium gateway','Unlimited data']],['All-In Internet',null,null,['Premium gateway','Additional benefits; check offer terms']]]}
];
export const ACTIVE_SUPPLEMENTAL_MASK=27;
// Featured placement, not a speed or quality ranking. Keep compensation out of client bundles.
const displayOrder=['viasat','att-air','tmobile-5g','starlink'];
export function sortSupplementalPartners(rows){return [...rows].sort((a,b)=>{const rank=x=>{const i=displayOrder.indexOf(x.slug);return i<0?displayOrder.length:i;};return rank(a)-rank(b);});}
export const SUPPLEMENTAL_PRICE_DATE='2026-11-30';
export function supplementalOffers(mask=ACTIVE_SUPPLEMENTAL_MASK){return sortSupplementalPartners(definitions.filter(p=>mask&p.bit)).map(p=>{
 const id=({'att-air':'att-internet-air','tmobile-5g':'t-mobile-home-internet',starlink:'starlink'})[p.slug];const guide=id?CURRENT_PARTNER_PRICE_GUIDE[id]:null;const aliases={'Rely Internet':'Rely Home Internet','Amplified Internet':'Amplified Home Internet','All-In Internet':'All-In Home Internet'};const lookup=name=>guide?.plans.find(o=>o.name===(aliases[name]||name));if(guide&&(guide.plans.length!==p.plans.length||p.plans.some(([name])=>!lookup(name))))throw Error('Supplemental guide plan identity drift '+id);
 const offers=p.plans.map(([name,downloadMbps,monthlyPrice,features,overrides={}],i)=>({name,downloadMbps:guide?lookup(name).downloadMbps:downloadMbps,monthlyPrice:guide?lookup(name).monthlyUsd:monthlyPrice,priceNote:p.terms,priceScope:'select-market',technology:p.technologies[0],contract:p.contract,uploadMbps:null,regularPrice:null,dataCap:null,features,...(speedEvidenceByPlan[name]?{speedEvidence:speedEvidenceByPlan[name]}:{}),...overrides}));
 return {slug:p.slug,name:p.name,logo:p.logo,technologies:[...p.technologies],contract:p.contract,startingPrice:Math.min(...offers.map(o=>o.monthlyPrice)),startingPriceNote:offers.find(o=>o.monthlyPrice===Math.min(...offers.map(v=>v.monthlyPrice)))?.priceNote??p.terms,startingPriceScope:'select-market',availabilityNote:'Check service at your exact address.',addressQualification:true,sourceUrl:p.sourceUrl,priceDate:p.priceDate,offers,checkout:providerHandoffUrl(p.slug)?{type:'tracked_provider_handoff',href:providerHandoffUrl(p.slug)}:{provider:p.slug,plan:null}};
});}
export function supplementalProvider(slug){return supplementalOffers().find(p=>p.slug===slug)??null;}
export function supplementalLookupOptions(mask){return supplementalOffers(mask).map(p=>({...p,technologies:p.technologies.map(t=>t==='5g'?'5G home internet':'Satellite'),price:p.startingPrice,terms:p.startingPriceNote,priceScope:p.startingPriceScope}));}
