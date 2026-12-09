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
 ['src/lib/seo-publication.mjs','fcbb11a6b0bba71d7e4bd9743240145136d4c97b'],
 ['src/lib/fin-editorial.mjs','c14b047c0b10b2304f474e6b7467b16bcec36502'],
 ['src/lib/provider-city-sales.mjs','cda9b0ba6c262c291444700d81f53fe5d27b6058'],
 ['src/components/ProviderCitySales.astro','bea9e9f42de3d27b62b44e0550f90171bdfcc9fa'],
 ['src/lib/provider-city-intelligence.mjs','e3eba222ca82b2dcdeea153230a680be5d772112'],
 ['src/components/HimSupplementalEditorialReference.astro','d23b731d987ed36b52d06b49e02266d7849b769f'],
 ['src/lib/offer-speed.mjs','bca8f58bba51899c89796b9a8e6649cb005ae32d'],
 ['src/components/ProviderCard.astro','8a8d38eaf581322df2d1dfa33b433f2a90c031a8'],
 ['src/lib/local-buying-highlights.mjs','ae9f47edff03f1d9d8912d79c944fec841275e9e'],
 ['qa/him-supplemental-geographic.test.mjs','eb3eb009c705cd8fff09331d888aef94b7153389'],
 ['scripts/compile-static-lookup.mjs','fedbefca17f8365d0f1aedd80134e0a88aec050f'],
 ['src/lib/supplemental-catalog.mjs','1e931bcaf60a496099501aabec717213e5014903'],
 ['src/lib/supplemental-local.mjs','251eee61cba84367fed01d9432e83dd33295fda5'],
 ['src/lib/supplemental-market.mjs','3c72b601e10e22668902937c2d7f9c7a5ed4390c'],
 ['src/lib/supplemental-copy.mjs','35ffaab450b1c41c35126401c4aef386f59e09b7'],
 ['src/pages/[...legacy].astro','b15dd10a462cb18535aa6babe06250a945d7b1ce'],
 ['src/pages/index.astro','f8d054405fd368ac534220db4289f5c522b62dae'],
 ['src/components/ResultMatches.astro','5d4a03bdbbecf7622122bc3f5e290cc0d43e5851'],
 ['src/components/SupplementalShopping.astro','aea723fed2880d50ae7187c6d72353cdbca6dadc'],
 ['src/lib/him-result-design.mjs','6b4172b2a103b20091d582d92943fd45d4785354'],
 ['src/lib/him-editorial-reference.mjs','efdc9a0269f97d45b869c0eca825df7d19ada32d'],
 ['src/lib/him-supplemental-editorial-reference.mjs','c9c742baff175c4964423d1d421ae7545fde9931'],
 ['src/lib/him-national-directory-preview.mjs','d70e79b01c95a528255b4ddd85b9c95b22ee8ac2'],
 ['src/pages/internet-providers/index.astro','9e0da90c27f9bbc35495894852314f47d215d3fe'],
 ['src/components/HistoricalEditorialGuide.astro','a9576472f6e72c7041ff63e4d665efcd046ce45a'],
 ['src/components/SupplementalLanding.astro','8771c43374a94c1ac2478f8923017d06b04e9c93'],
 ['src/pages/provider/[slug].astro','98c683df05990181c396d124f4d9b457094122fc'],
 ['src/pages/provider/[slug]/[market].astro','4afa81555d61459ddfb91a5c1be56823be86682e'],
 ['src/pages/compare.astro','06ebd6e246cc7150d88885c7efe8150b73dc088f'],
 ['src/components/StickyCallBar.astro','40d6394a866e4ba3490f0a84f4dd3d22292b8ce6'],
 ['src/components/SignUpForm.astro','87841d71507c04996d87a0b4df9cbdc9824668d0']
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
