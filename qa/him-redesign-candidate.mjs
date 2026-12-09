import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {listRenderablePaths,getSeoDisposition,canonicalFor} from '../src/lib/seo-publication.mjs';
import {listZipCodes,getZipMarket} from '../src/lib/commercial-market.mjs';
import {getSupplementalMarket} from '../src/lib/supplemental-market.mjs';
import {providerHandoffUrl} from '../src/lib/provider-handoff.mjs';
import {gzipSync} from 'node:zlib';
mkdirSync('evidence',{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const pinned=JSON.parse(readFileSync('qa/him-redesign-baseline.json','utf8'));
const allowed=new Set(['src/lib/additional-provider-model.mjs','src/components/AdditionalProviderCards.astro','src/lib/client/additional-provider-cards.mjs',"src/components/GeographicMarketComparison.astro","src/components/GeographicIntelligence.astro","src/components/GeographicMarketGuide.astro","src/components/FinLocalContext.astro","src/components/AreaBroadbandReport.astro","src/components/FinGeographicMatchup.astro","src/components/LocalShoppingHero.astro","src/components/ProviderCityIntelligence.astro","src/components/ProviderSearch.astro","src/layouts/Base.astro","src/lib/client/static-market.mjs","src/pages/compare/[slug].astro","src/pages/internet-providers/[city].astro","src/pages/internet-providers/[stateAbbr]/[neighborhood].astro","src/pages/internet-providers/[state].astro","src/pages/internet-providers/zip/[zip].astro","src/pages/providers.astro","src/pages/zip-results.astro"]);
// Exact, reviewed conversion fix exceptions; all other protected files retain baseline bytes.
const reviewedCheckoutFix=new Map([
 ['src/pages/internet-providers/index.astro','52dc224b3a703103d47a7385ebd0e3af1c6a0790'],
 ['src/pages/internet-providers/index.astro','6dd29d8e29d51bac2da0d8430065654fcaa118aa'],
 ['src/components/HistoricalEditorialGuide.astro','a9576472f6e72c7041ff63e4d665efcd046ce45a'],
 ['src/components/SupplementalLanding.astro','e9863bb04501678e4aa7c61a4b771339c9222caa'],
 ['src/pages/provider/[slug].astro','98c683df05990181c396d124f4d9b457094122fc'],
 ['src/pages/provider/[slug]/[market].astro','4afa81555d61459ddfb91a5c1be56823be86682e'],
 ['src/pages/compare.astro','06ebd6e246cc7150d88885c7efe8150b73dc088f'],
 ['src/components/StickyCallBar.astro','40d6394a866e4ba3490f0a84f4dd3d22292b8ce6'],
 ['src/components/SignUpForm.astro','66b45bdcab5649f137ca665784a795db1b5d032d']
]);
for(const [path,sha] of reviewedCheckoutFix){const b=readFileSync(path);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('Reviewed checkout fix mismatch '+path);}
let protectedFiles=0;
for(const f of pinned.files){if(allowed.has(f.path)||reviewedCheckoutFix.has(f.path))continue;protectedFiles++;const b=readFileSync(f.path);const actual=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(actual!==f.sha)throw Error('Baseline source mismatch '+f.path);}
const routes=[...new Set(listRenderablePaths())].sort().map(path=>({path,canonical:canonicalFor(path),...getSeoDisposition(path)}));
const counts={};for(const r of routes)counts[r.family+':'+r.decision]=(counts[r.family+':'+r.decision]||0)+1;
const zipRows=listZipCodes().sort().map(zip=>({zip,wired:getZipMarket(zip),supplemental:getSupplementalMarket([zip])}));
const catalogHash=hash(JSON.stringify(zipRows));
const providerSlugs=[...new Set(zipRows.flatMap(z=>[...z.wired.providers,...z.supplemental].map(p=>p.slug)))].sort();
const handoffs=providerSlugs.map(slug=>({slug,href:providerHandoffUrl(slug)||null}));
writeFileSync('evidence/route-ledger.json.gz',gzipSync(JSON.stringify(routes)));
writeFileSync('evidence/zip-market-baseline.json.gz',gzipSync(JSON.stringify(zipRows)));
writeFileSync('evidence/source-baseline.json',JSON.stringify({commit:pinned.baselineCommit,verifiedFiles:protectedFiles,routeCount:routes.length,counts,zipCount:zipRows.length,catalogHash,handoffs},null,2));
console.log(JSON.stringify({verifiedFiles:protectedFiles,routeCount:routes.length,counts,zipCount:zipRows.length,catalogHash},null,2));
