import {readFileSync} from 'node:fs';
import {getCommercialProviders,getZipMarket} from '../src/lib/commercial-market.mjs';
import {legacyRows} from '../src/lib/him-legacy-internet.mjs';
const ids=getCommercialProviders(),shards=new Map();
export function expectedSearchProviders(zip){const wired=getZipMarket(zip).providers,prefix=zip.slice(0,3);if(!shards.has(prefix)){let data={};try{data=JSON.parse(readFileSync('public/data/fin-research/zip-'+prefix+'.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}shards.set(prefix,data);if(shards.size>12)shards.delete(shards.keys().next().value);}return [...wired,...legacyRows(shards.get(prefix)[zip],wired,ids)];}
