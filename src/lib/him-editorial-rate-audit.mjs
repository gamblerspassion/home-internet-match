/** Extract advertised plan table rows only. Hypothetical cost examples are excluded. */
const firstTable=body=>{
 const lines=body.split('\n');const i=lines.findIndex(l=>/^\s*\|/.test(l));
 if(i<0)throw Error('Missing advertised offer table');
 let j=i;while(j<lines.length&&/^\s*\|/.test(lines[j]))j++;
 return lines.slice(i+2,j).map(l=>l.trim().slice(1,-1).split('|').map(s=>s.trim()));
};
const norm=s=>String(s).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[^a-z0-9]/gi,'').toLowerCase().replace(/^fios(?=\d)/,'').replace(/^internet(?=advantage|premier|gig|2gig)/,'');
const usd=s=>{const m=s.match(/\$([\d,]+(?:\.\d{1,2})?)/);if(!m)throw Error('Missing rate '+s);return Number(m[1].replaceAll(',',''));};
const slug=s=>s.match(/\/provider\/([a-z0-9-]+)\/?\)/)?.[1];
const linkedTables=new Set(['earthlink-network-and-billing','replace-slow-dsl','streaming-bandwidth-budget','home-office-internet-reliability','check-fiber-at-your-address','internet-for-low-lag-gaming','reduce-monthly-internet-cost','internet-assistance-eligibility','internet-plans-under-50']);
const single={ 'att-fiber-speed-tier-cost':'att-fiber','frontier-fiber-plan-selection':'frontier','fios-speed-and-equipment':'verizon-fios','optimum-fiber-or-cable':'optimum','spectrum-speed-upgrade-cost':'spectrum','tmobile-home-internet-plan-selection':'tmobile-5g','compare-satellite-home-internet':'viasat'};
const pair={'switch-spectrum-to-att-fiber':['spectrum','att-fiber'],'switch-spectrum-to-verizon-fios':['spectrum','verizon-fios']};
export function articleRateClaims(article,raw){
 const body=raw.split('---').slice(2).join('---');
 if(linkedTables.has(article))return firstTable(article==='streaming-bandwidth-budget'?body.slice(body.indexOf('## Compare streaming-friendly plans')):body).map(([p,plan,rate])=>({provider:slug(p),plan,rate:usd(rate)}));
 if(article==='calculate-household-internet-speed'){
  // The first table is application bandwidth; the second contains plan offers.
  const start=body.indexOf('## Compare three speed tiers');if(start<0)throw Error(article);
  return firstTable(body.slice(start)).map(([,plan,rate])=>({provider:slug(plan),plan:plan.replace(/^\[([^\]]+)\]\([^)]+\)$/, '$1').replace(/^(Kinetic|T-Mobile)\s+/i,''),rate:usd(rate)}));
 }
 if(article==='fiber-or-cable-for-your-household')return firstTable(body).flatMap(([,a,b])=>[a,b].map(cell=>{
  const m=cell.match(/^\[([^\]]+)\]\([^)]+\)\s+—\s+(.+)$/);if(!m)throw Error('Malformed technology rate '+cell);
  return {provider:slug(cell),plan:m[1].replace(/^(Kinetic|Frontier|T-Mobile|Spectrum)\s+/i,''),rate:usd(m[2])};
 }));
 if(pair[article])return firstTable(body).flatMap(([a,ar,b,br])=>[{provider:pair[article][0],plan:a,rate:usd(ar)},{provider:pair[article][1],plan:b,rate:usd(br)}]);
 if(single[article])return firstTable(body).map(row=>article==='compare-satellite-home-internet'?{provider:'viasat',plan:row[0],rate:usd(row[2]),regular:usd(row[3]),burst:Number(row[1].match(/\d+/)?.[0])}:{provider:single[article],plan:row[0],rate:usd(row[1])});
 return [];
}
export function checkArticleRateClaims(claims,catalog){
 const mismatches=[];
 for(const c of claims){
  const plans=catalog[c.provider]??[],match=plans.find(p=>norm(p.name)===norm(c.plan));
  if(!match||match.rate!==c.rate||(c.regular!==undefined&&match.regular!==c.regular)||(c.burst!==undefined&&match.burst!==c.burst))mismatches.push({...c,expected:match??null});
 }
 return mismatches;
}
