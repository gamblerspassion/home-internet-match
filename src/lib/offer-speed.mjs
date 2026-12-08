/** Published typical ranges are not fixed advertised tiers or address qualification. */
export function formatDownloadMbps(n){return typeof n==='number'&&Number.isFinite(n)&&n>0?(n>=1000?`${n/1000} Gbps`:`${n} Mbps`):null;}
export function offerDownloadLabel(o){const e=o?.speedEvidence;if(e?.kind==='typical-range')return `${e.minMbps}–${e.maxMbps} Mbps`;if(e?.kind==='typical-up-to')return `Up to ${e.maxMbps}+ Mbps`;return formatDownloadMbps(o?.downloadMbps??o?.speed)||'See listed tiers';}
export function offerDownloadBasis(o){return o?.speedEvidence?'Typical download':'Download';}
export function pricedOffer(p){return p?.offers?.find(o=>o.monthlyPrice===(p.startingPrice??p.price))??p?.offers?.[0]??null;}
export function providerTypicalDownload(p){const o=pricedOffer(p);return `${offerDownloadLabel(o)}${o?.speedEvidence?' typical':''}`;}
export function offerUploadLabel(o){const e=o?.speedEvidence;if(e?.uploadMinMbps&&e?.uploadMaxMbps)return `${e.uploadMinMbps}–${e.uploadMaxMbps} Mbps`;return formatDownloadMbps(o?.uploadMbps??o?.uploadSpeed);}

/** Card summary only: independently sourced starting price and highest listed download.
 * A typical range remains a typical observation, not a guaranteed advertised tier. */
export function providerCardSpeed(offers=[]){let best=null;for(const o of offers){const e=o?.speedEvidence,n=e?.maxMbps??o?.downloadMbps??o?.speed;if(typeof n!=='number'||!Number.isFinite(n)||n<=0)continue;if(!best||n>best.mbps)best={mbps:n,typical:!!e,plus:e?.kind==='typical-up-to'};}return best?{...best,label:best.typical?'Typical speeds up to':'Speeds up to',value:String(best.mbps>=1000?best.mbps/1000:best.mbps)+(best.plus?'+':''),unit:best.mbps>=1000?'Gbps':'Mbps'}:{mbps:0,label:'Download speed',value:'Check plans',unit:''};}
