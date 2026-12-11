/** Independent editorial overlay. The inherited publication ledger stays immutable. */
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
const slugPath=/^\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;
export function validateArticleMigration(manifest){
 if(manifest.schema!==1||!['staged','active'].includes(manifest.activation)||manifest.redirectStatus!==301||!Array.isArray(manifest.entries))throw Error('Invalid editorial manifest');
 const from=new Set(),to=new Set(),titles=new Map();
 for(const row of manifest.entries){
  if(!slugPath.test(row.from)||!slugPath.test(row.to)||row.from===row.to||from.has(row.from)||typeof row.title!=='string'||!row.title.trim())throw Error('Invalid editorial mapping: '+JSON.stringify(row));
  if(titles.has(row.to)&&titles.get(row.to)!==row.title)throw Error('Conflicting successor title '+row.to);
  from.add(row.from);to.add(row.to);titles.set(row.to,row.title);
 }
 if(from.size!==37||to.size!==31||[...to].some(p=>from.has(p))||new Set(titles.values()).size!==31)throw Error('Unexpected editorial migration inventory or redirect chain');
 return {from,to,titles};
}
export const articleMigration=JSON.parse(readFileSync(resolve('docs/him-editorial-migration-map.json'),'utf8'));
const {from,to,titles}=validateArticleMigration(articleMigration);
const slug=p=>p.split('/')[2];
export const editorialMigrationActive=articleMigration.activation==='active';
export const predecessorSlugs=[...from].map(slug);
export const successorSlugs=[...to].map(slug);
export const editorialRedirects=articleMigration.entries.map(r=>({from:r.from.replace(/\/$/,''),to:r.to,status:301,reason:'INDEPENDENT_EDITORIAL_SUCCESSOR'}));
const successorByPredecessor=new Map(editorialRedirects.map(r=>[r.from,r.to]));
export function articleHref(href,active=editorialMigrationActive){
 if(!active||typeof href!=='string')return href;
 const [,path,suffix='']=href.match(/^([^?#]*)([?#].*)?$/s)??[];
 if(path===undefined)return href;
 return successorByPredecessor.has(path.replace(/\/$/,''))?successorByPredecessor.get(path.replace(/\/$/,''))+suffix:href;
}
const categories=new Set(['guides','comparisons','news','tips','deals','technology','moving']);
export function readSuccessorMetadata(){
 const folder=resolve(articleMigration.draftDirectory),files=readdirSync(folder).filter(f=>f.endsWith('.md'));
 if(files.length!==successorSlugs.length||successorSlugs.some(s=>!files.includes(s+'.md')))throw Error('Missing or unexpected successor draft');
 return successorSlugs.map(s=>{
  const raw=readFileSync(resolve(folder,s+'.md'),'utf8'),fm=raw.split('---')[1]??'',body=raw.split('---').slice(2).join('---').trim();
  const val=k=>fm.match(new RegExp('^'+k+':\\s*(.+)$','m'))?.[1].trim().replace(/^['"]|['"]$/g,'');
  const path='/blog/'+s,title=val('title'),description=val('description'),category=val('category');
  const words=(body.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').match(/[\p{L}\p{N}]+/gu)??[]).length;
  if(title!==titles.get(path+'/')||!description||!categories.has(category)||!val('date')||/^draft:\s*true\s*$/m.test(fm)||words<550||!(/\]\(\/[^)]+\)/.test(body.slice(0,750))))throw Error('Successor content acceptance failed '+path);
  return {slug:s,path,title,description,category,words};
 });
}
// Old source slugs are reference-only mappings for internal link normalization, not public redirects.
export function localArticleRedirects(){return [];}
export function publicationLocalRedirects(){return [{from:'/provider-programs',to:'/low-income-internet/',status:301},...localArticleRedirects()];}
