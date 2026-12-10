/** Published typical ranges are not fixed advertised tiers or address qualification. */
export function formatDownloadMbps(n){return typeof n==='number'&&Number.isFinite(n)&&n>0?(n>=1000?`${n/1000} Gbps`:`${n} Mbps`):null;}
export function offerDownloadLabel(o){const e=o?.speedEvidence;if(e?.kind==='address-variable'){const max=formatDownloadMbps(e.advertisedMaxMbps);return max?'Up to '+max:(o?.name||'High-Speed Internet');}if(e?.kind==='network-baseline')return 'Up to '+e.burstMbps+' Mbps';if(e?.kind==='typical-range')return `${e.minMbps}–${e.maxMbps} Mbps`;if(e?.kind==='typical-up-to')return `Up to ${e.maxMbps}+ Mbps`;return formatDownloadMbps(o?.downloadMbps??o?.speed)||'See listed tiers';}
export function offerDownloadBasis(o){return o?.speedEvidence?.kind==='address-variable'?(formatDownloadMbps(o.speedEvidence.advertisedMaxMbps)?'Download speed':'Plan'):o?.speedEvidence?.kind==='network-baseline'?'Burst speed':o?.speedEvidence?'Typical download':'Download';}
export function offerMonthlyPrice(o){const v=o&&Object.hasOwn(o,'monthlyPrice')?o.monthlyPrice:o?.promoPrice??o?.price??o?.monthlyUsd;return typeof v==='number'&&Number.isFinite(v)&&v>0?v:null;}
export function offerSpeedRank(o){const e=o?.speedEvidence;const v=e?.burstMbps??e?.advertisedMaxMbps??e?.maxMbps??o?.downloadMbps??o?.speed;return typeof v==='number'&&Number.isFinite(v)&&v>0?v:0;}
export function compareAdvertisedOffers(a,b){return (offerMonthlyPrice(a)??Infinity)-(offerMonthlyPrice(b)??Infinity)||offerSpeedRank(b)-offerSpeedRank(a);}
export function lowestAdvertisedOffer(offers=[],date=new Date().toISOString().slice(0,10)){return offers.filter(o=>offerMonthlyPrice(o)!==null&&!o.historicalPrice&&(!o.offerExpiration||o.offerExpiration>=date)).sort(compareAdvertisedOffers)[0]??null;}
export function pricedOffer(p){return headlinePriceOffer(p?.offers??p?.plans??[]);}
export function cardDownloadLabel(o){if(!o)return '';const label=offerDownloadLabel(o);return !o.speedEvidence&&offerSpeedRank(o)>0?'Up to '+label:label==='See listed tiers'?(o.name||'High-Speed Internet'):label;}
export function providerTypicalDownload(p){const o=pricedOffer(p);return `${offerDownloadLabel(o)}${o?.speedEvidence?.kind==='network-baseline'?' burst speed':o?.speedEvidence?.kind==='address-variable'?'':o?.speedEvidence?' typical':''}`;}
export function offerUploadLabel(o){const e=o?.speedEvidence;if(e?.uploadMinMbps&&e?.uploadMaxMbps)return `${e.uploadMinMbps}–${e.uploadMaxMbps} Mbps`;return formatDownloadMbps(o?.uploadMbps??o?.uploadSpeed);}

/** Independent maximum speed and lowest published plan rate. Market-specific offer terms remain attached. */
export function headlinePriceOffer(offers=[]){return lowestAdvertisedOffer(offers);}
export function providerCardMetrics(p){
 const offers=p?.offers??p?.plans??[],priced=headlinePriceOffer(offers);
 const types=p?.technologies??p?.types??[];
 const copper=types.length===1&&['dsl','copper','dsl/copper'].includes(String(types[0]).toLowerCase());
 const max=Math.max(0,...offers.map(offerSpeedRank));
 const numeric=max>0&&!copper;
 const hasBurst=offers.some(o=>o.speedEvidence?.kind==='network-baseline');
 const hasTypical=offers.some(o=>o.speedEvidence?.kind?.startsWith('typical'));
 const speedLabel=copper?'High-Speed Internet':numeric?'Up to '+(offers.some(o=>o.speedEvidence?.kind==='typical-up-to'&&offerSpeedRank(o)===max)?formatDownloadMbps(max).replace(' Mbps','+ Mbps').replace(' Gbps','+ Gbps'):formatDownloadMbps(max)):(offers[0]?.name||'Home Internet');
 return {priced,price:offerMonthlyPrice(priced),speedMbps:numeric?max:0,speedLabel,speedBasis:copper?'Home internet':numeric?hasBurst?'Maximum burst speed':hasTypical?'Published typical speeds':'Advertised speeds':'Home internet'};
}

/** Compact equivalent labels; preserve original contract in plan terms and title. */
export function compactCardContract(contract=''){
 const labels={'No annual service commitment':'No annual contract','No contract on advertised packages':'No contract','No annual contract on advertised internet plans':'No annual contract','Month-to-month service':'Month-to-month','Residential satellite internet':'Residential plans','Contract depends on plan':'Plan-specific contract'};
 return labels[contract]??contract;
}
