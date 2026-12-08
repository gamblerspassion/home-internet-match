import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const files=walk('src').filter(x=>/\.(astro|mjs|ts)$/.test(x));
const usages=files.flatMap(file=>{const s=fs.readFileSync(file,'utf8');const refs=[...s.matchAll(/<(ProviderCard|MarketProviderCard|ProviderSearch|MarketShopping|GeographicZipOffers)\b/g)].map(x=>x[1]);return refs.length?[{file,refs}]:[]});
const renderer=fs.readFileSync('src/lib/client/static-market.mjs','utf8');assert(!renderer.includes('initialOpen:!showLocationHeading'));assert(renderer.includes('planFirst:true,initialOpen:false'));assert(renderer.includes("wrap.classList.add('him-compact-provider-grid')"));
const staticCard=fs.readFileSync('src/components/ProviderCard.astro','utf8');assert(staticCard.includes('him-standard-provider-card'));
fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/provider-shopping-surface-inventory.json',JSON.stringify(usages,null,2));console.log(JSON.stringify({surfaceFiles:usages.length,usages},null,2));