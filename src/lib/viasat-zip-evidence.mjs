/** Exact direct December 2025 FCC reporting identity, not retail eligibility. Build only. */
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
let inventory;
export function viasatEvidenceInventory(){
 if(inventory)return inventory;
 const out=new Map(),dir=resolve('public/data/fin-research');
 for(const file of readdirSync(dir).filter(n=>/^zip-\d{3}\.json$/.test(n)).sort()){
  const shard=JSON.parse(readFileSync(resolve(dir,file),'utf8'));
  for(const [zip,row] of Object.entries(shard)){
   if(!/^\d{5}$/.test(zip)||row?.basis!=='2020_CENSUS_ZCTA')continue;
   const records=(row.network||[]).filter(n=>n[0]==='Viasat Inc'&&n[1]==='viasat'&&n[2]==='0004963088'&&n[3]==='satellite'&&n[7]==='2025-12-31'&&Number.isInteger(n[5])&&Number.isInteger(n[6])&&n[5]>0&&n[5]<=n[6]);
   if(records.length){const n=records.sort((a,b)=>b[5]-a[5])[0];out.set(zip,{locations:n[5],denominator:n[6],percent:n[4]});}
  }
 }
 if(!out.size)throw Error('Missing exact Viasat FCC reports');
 inventory=out;return inventory;
}
export function viasatZipEvidence(zip){return viasatEvidenceInventory().get(zip)||null;}
