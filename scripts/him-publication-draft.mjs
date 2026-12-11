// Home Internet Match publication planning: inspect actual output, never modify preview or production.
import {readdirSync,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,relative,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
export const ORIGIN='https://homeinternetmatch.com';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Copy short metadata strings out of the large HTML backing store. V8 substring views can otherwise retain entire pages.
const detach=s=>Buffer.from(s,'utf8').toString('utf8');
// One shared single-pass decoder: Astro may emit decimal or hexadecimal entities.
export const decodeHtml=s=>String(s).replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[0-9a-f]+);/gi,entity=>{
 const key=entity.slice(1,-1).toLowerCase(),named={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:'\u00a0'};
 if(Object.hasOwn(named,key))return named[key];
 const n=key.startsWith('#x')?parseInt(key.slice(2),16):Number(key.slice(1));return Number.isInteger(n)&&n>=0&&n<=0x10ffff?String.fromCodePoint(n):entity;
});
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),decodeHtml(m[2]??m[3])]));
const canon=(origin,path)=>origin+(path==='/'?'/':path.replace(/\/+$/,'')+'/');
export function inspect(html){
 const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]??'';
 const tags=[...head.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(m=>attrs(m[0]));
 return {canonicals:tags.filter(t=>t.rel==='canonical').map(t=>t.href),robots:tags.filter(t=>t.name==='robots').map(t=>t.content),description:tags.filter(t=>t.name==='description').map(t=>t.content),title:decodeHtml(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()??''),redirect:tags.some(t=>t['http-equiv']?.toLowerCase()==='refresh')};
}
export function audit({pages,eligibility,origin=ORIGIN,preview=true,legacyArticleSlugs=[],expectedRedirects=null}){
 const wanted=new Map(eligibility.map(x=>[canon(origin,x.path),x]));
 if(wanted.size!==eligibility.length)throw Error('Duplicate eligibility path');
 // Exact predecessor links should never remain in a rendered internal navigation path.
 const oldArticleHref=legacyArticleSlugs.length?new RegExp("href=[\"'](?:"+origin.replaceAll(".","\\.")+")?(/blog/(?:"+legacyArticleSlugs.join("|")+")/?)(?:[?#][^\"']*)?[\"']","i"):null;
 const expectedRoutes=expectedRedirects===null?null:new Map(expectedRedirects.map(r=>[canon(origin,r.from),r]));
 if(expectedRoutes&&expectedRoutes.size!==expectedRedirects.length)throw Error('Duplicate expected redirect source');
 const seen=new Set(),errors=[],entries=[],counts={rendered:0,eligible:0,excluded:0,redirects:0,notFound:0},titles=new Map(),descriptions=new Map();
 for(const {path,html} of pages){
  counts.rendered++;
  if(oldArticleHref&&html.includes('/blog/')&&oldArticleHref.test(html))errors.push({path,error:'Internal link still points to migrated article',href:html.match(oldArticleHref)?.[1]});
  const url=canon(origin,path),v=inspect(html);
  if(seen.has(url))errors.push({path,error:'duplicate emitted route'});
  seen.add(url);
  if(path==='/404'){counts.notFound++;continue;}
  if(v.redirect){
   counts.redirects++;if(wanted.has(url))errors.push({path,error:'eligible route is a redirect'});
   if(expectedRoutes){const r=expectedRoutes.get(url);if(!r)errors.push({path,error:'unexpected redirect'});else{
    const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]??'';
    const tags=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).filter(t=>t['http-equiv']?.toLowerCase()==='refresh');
    const target=tags[0]?.content?.match(/^\s*0\s*;\s*url\s*=\s*(.*?)\s*$/i)?.[1];
    try{if(tags.length!==1||!target||r.status!==301||new URL(target,origin).href!==new URL(r.to,origin).href)throw Error('invalid target');}catch{errors.push({path,error:'redirect destination mismatch'});}
   }}continue;
  }
  if(expectedRoutes?.has(url))errors.push({path,error:'expected redirect emitted ordinary page'});
  if(v.canonicals.length!==1||v.canonicals[0]!==url)errors.push({path,error:'canonical mismatch'});
  if(!v.title||v.description.length!==1||!v.description[0]?.trim())errors.push({path,error:'missing/conflicting metadata'});
  const selected=wanted.get(url);
  const expected=preview?'noindex, nofollow':selected?'index, follow':'noindex, follow';
  if(v.robots.length!==1||v.robots[0]!==expected)errors.push({path,error:'robots mismatch'});
  if(!selected){counts.excluded++;continue;}
  if(!/^[a-z][a-z0-9-]*$/.test(selected.family))errors.push({path,error:'invalid family'});
  entries.push({url,family:selected.family});counts.eligible++;
  for(const [map,k] of [[titles,v.title],[descriptions,v.description[0]]]){if(!k)continue;const key=detach(k);const row=map.get(key)??{count:0,examples:[]};row.count++;if(row.examples.length<5)row.examples.push(path);map.set(key,row);}
 }
 if(expectedRoutes)for(const [url,row] of expectedRoutes)if(!seen.has(url))errors.push({path:row.from,error:'expected redirect was not emitted'});
 for(const [url,row] of wanted)if(!seen.has(url))errors.push({path:row.path,error:'eligible route was not emitted'});
 const duplicates=map=>[...map].filter(([,r])=>r.count>1).map(([text,row])=>({text,...row})).sort((a,b)=>b.count-a.count);
 return {counts,errors,entries,duplicateTitles:duplicates(titles),duplicateDescriptions:duplicates(descriptions)};
}
export function planParts(entries,origin=ORIGIN){
 const groups=new Map(),seen=new Set();
 for(const {url,family} of entries){const u=new URL(url);if(u.origin!==origin||u.search||u.hash||!u.pathname.endsWith('/')||seen.has(url)||! /^[a-z][a-z0-9-]*$/.test(family))throw Error('Invalid sitemap URL or family: '+url);seen.add(url);const g=groups.get(family)??[];g.push(url);groups.set(family,g);}
 // Stable, deterministic sitemap partition: first 28,000 URLs, then the remainder.
 // Keep a 50,000 hard limit for future growth, as required by the sitemap protocol.
 const ordered=[...groups].sort(([a],[b])=>a.localeCompare(b)).flatMap(([,urls])=>urls.sort());
 const parts=[];
 for(let offset=0,i=1;offset<ordered.length;i++){
  const limit=i===1?28000:50000,chunk=ordered.slice(offset,offset+limit),file='sitemap-'+i+'.xml';
  parts.push({file,urls:chunk,xml:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+chunk.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('')+'</urlset>'});offset+=chunk.length;
 }
 return {parts,index:'<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+parts.map(p=>'<sitemap><loc>'+esc(origin+'/'+p.file)+'</loc></sitemap>').join('')+'</sitemapindex>'};
}
export function* walkPages(root,dir=root){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())yield* walkPages(root,p);else if(e.name==='index.html'||(dir===root&&e.name==='404.html'))yield {path:e.name==='404.html'?'/404':'/'+relative(root,dir).split(sep).join('/'),html:readFileSync(p,'utf8')};}}
export function draftPublication({dist,eligibility,out}){
 const root=resolve(dist),dest=resolve(out);
 if(dest===root||dest.startsWith(root+sep)||root.startsWith(dest+sep))throw Error('Draft evidence must be separate from build output');
 if(existsSync(dest)&&readdirSync(dest).length)throw Error('Use a new empty evidence directory');
 const report=audit({pages:walkPages(root),eligibility});
 mkdirSync(dest,{recursive:true});writeFileSync(join(dest,'audit.json'),JSON.stringify({...report,entries:undefined},null,2));
 if(report.errors.length)throw Error(JSON.stringify(report.errors.slice(0,20)));
 const plan=planParts(report.entries);
 for(const p of plan.parts)writeFileSync(join(dest,p.file),p.xml);
 writeFileSync(join(dest,'sitemap.xml'),plan.index);
 writeFileSync(join(dest,'inventory.json'),JSON.stringify({draftOnly:true,counts:report.counts,parts:plan.parts.map(p=>({file:p.file,count:p.urls.length})),urls:report.entries},null,2));
 return report.counts;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [dist,eligibilityFile,out]=process.argv.slice(2);if(!dist||!eligibilityFile||!out)throw Error('Usage: node scripts/him-publication-draft.mjs DIST REVIEWED_ELIGIBILITY_JSON EVIDENCE_DIR');
 const eligibility=JSON.parse(readFileSync(eligibilityFile,'utf8'));console.log(JSON.stringify(draftPublication({dist,eligibility,out})));
}
