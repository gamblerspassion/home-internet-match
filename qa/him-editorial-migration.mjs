// Source-only editorial acceptance. Run from repository root: node qa/him-editorial-migration.mjs
// No build, network requests, or publication.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {articleMigration,validateArticleMigration,articleHref,readSuccessorMetadata,editorialMigrationActive,editorialRedirects} from '../src/lib/him-article-migration.mjs';
import {getSeoDisposition,listIndexablePaths,listRenderablePaths,listProposedRedirects} from '../src/lib/seo-publication.mjs';
const {from,to}=validateArticleMigration(articleMigration);
const rows=readSuccessorMetadata();
const slug=p=>p.split('/')[2];
const body=p=>readFileSync(p,'utf8').split('---').slice(2).join('---');
const terms=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
const grams=s=>{const w=terms(s);return new Set(w.slice(0,-4).map((_,i)=>w.slice(i,i+5).join(' ')));};
const ratio=(a,b)=>[...b].filter(t=>a.has(t)).length/Math.max(1,b.size);
const drafts=new Map(rows.map(r=>[r.slug,body(resolve(articleMigration.draftDirectory,r.slug+'.md'))]));
const draftGrams=new Map([...drafts].map(([s,b])=>[s,grams(b)]));
const overlap=[],within=[],links=new Set();
for(const r of articleMigration.entries){
 const a=grams(body(resolve(articleMigration.sourceCollection,slug(r.from)+'.md'))),b=draftGrams.get(slug(r.to));
 overlap.push({from:r.from,to:r.to,sharedSuccessorFivegrams:ratio(a,b)});
 assert.equal(articleHref(r.from,true),r.to);assert.equal(articleHref(r.from.slice(0,-1),true),r.to);
 assert.equal(articleHref(r.from+'?zip=45220#plan',true),r.to+'?zip=45220#plan');
 assert.equal(articleHref(r.from,false),r.from);
 assert(!to.has(r.from)&&!from.has(r.to));
}
for(const [s,b] of drafts){
 for(const m of b.matchAll(/\]\((\/[^)\s]+)\)/g)){
  const p=m[1].split(/[?#]/)[0].replace(/\/$/,'')||'/';
  links.add(p);
  assert(!from.has(p+'/'),'Successor body references an old article: '+s+' '+p);
  if(to.has(p+'/'))continue;
  assert(['INDEX','NOINDEX_FOLLOW'].includes(getSeoDisposition(p)?.decision),'Unresolved or redirecting article destination: '+s+' '+p);
 }
}
const names=[...draftGrams.keys()];
for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
 const a=draftGrams.get(names[i]),b=draftGrams.get(names[j]);
 const similarity=Math.max(ratio(a,b),ratio(b,a));
 within.push({a:names[i],b:names[j],sharedFivegrams:similarity});
}
const redirects=new Map(listProposedRedirects().map(r=>[r.from,r.to]));
for(const r of editorialRedirects){
 const target=r.to.replace(/\/$/,'');
 if(editorialMigrationActive){
  assert.equal(getSeoDisposition(r.from)?.decision,'REDIRECT');
  assert.equal(getSeoDisposition(target)?.decision,'INDEX');
  assert.equal(redirects.get(r.from),r.to);
  assert(!redirects.has(target),'Successor redirect chain');
 }else{
  assert.equal(getSeoDisposition(r.from)?.decision,'INDEX');
  assert(!getSeoDisposition(target),'Unpublished successor collision: '+target);
  assert(!redirects.has(r.from),'Predecessor redirect collision');
 }
}
const top=(list,field)=>[...list].sort((a,b)=>b[field]-a[field]).slice(0,10);
console.log(JSON.stringify({activation:articleMigration.activation,sourceCount:from.size,successorCount:to.size,minimumNormalizedWords:Math.min(...rows.map(r=>r.words)),maximumNormalizedWords:Math.max(...rows.map(r=>r.words)),predecessorComparisons:overlap.length,withinCorpusComparisons:within.length,highestPredecessorOverlap:top(overlap,'sharedSuccessorFivegrams'),highestWithinCorpusOverlap:top(within,'sharedFivegrams'),uniqueResolvedArticleDestinations:links.size,indexable:listIndexablePaths().length,renderable:listRenderablePaths().length,notes:'Phrase overlap is a screening measure, not a ranking or originality guarantee. Review the highest overlaps, pricing and real rendered pages before release.'},null,2));
