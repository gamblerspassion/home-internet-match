import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {SITE,getSeoDisposition} from '../src/lib/seo-publication.mjs';
import {publicationLocalRedirects} from '../src/lib/him-article-migration.mjs';
import {inspectHtml} from './generate-sitemap.mjs';
export function localRedirectRules(){
 const rules=publicationLocalRedirects();
 const sources=new Set(rules.map(r=>r.from));
 assert.equal(sources.size,rules.length);
 for(const r of rules){
  assert.equal(r.status,301);
  assert.equal(getSeoDisposition(r.from)?.decision,'REDIRECT',r.from);
  const target=r.to.replace(/\/$/,'');
  assert(!sources.has(target),'Redirect chain '+r.from);
  assert(['INDEX','NOINDEX_FOLLOW'].includes(getSeoDisposition(target)?.decision),'Missing local redirect target '+r.to);
 }
 return rules;
}
export function writeLocalRedirects(root){
 const rules=localRedirectRules();
 if(!rules.length){const p=join(root,'_redirects');if(existsSync(p))unlinkSync(p);return 0;}
 for(const r of rules){
  const html=readFileSync(join(root,r.from.slice(1),'index.html'),'utf8'),v=inspectHtml(html);
  assert(v.redirect&&v.refreshTargets.length===1&&v.refreshTargets[0],r.from+' missing redirect HTML');
  assert.equal(new URL(v.refreshTargets[0],SITE).href,new URL(r.to,SITE).href,r.from+' redirect target mismatch');
 }
 const content=rules.map(r=>r.from+' '+r.to+' '+r.status+'!').join('\n')+'\n';
 writeFileSync(join(root,'_redirects'),content);
 assert.equal(readFileSync(join(root,'_redirects'),'utf8'),content);
 return rules.length;
}
