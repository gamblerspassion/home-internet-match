/** Audit private static output: internal anchor targets, JSON-LD syntax, rendered social metadata and assets.
 * No network requests, customer data, publication, or order submission.
 */
import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync,statSync} from 'node:fs';
import {join,resolve,relative,sep} from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {inspect,walkPages,ORIGIN,decodeHtml} from './him-publication-draft.mjs';
import {PRIVATE_OUTPUT,requirePreview} from '../src/lib/him-publication-mode.mjs';
import {listSeoDispositions} from '../src/lib/seo-publication.mjs';
requirePreview();
const root=resolve(PRIVATE_OUTPUT),out=resolve('evidence/extended-publication');mkdirSync(out,{recursive:true});
assert(existsSync(join(root,'index.html')),'Missing isolated static build');
const detach=s=>Buffer.from(s).toString();
const attr=(tag,name)=>{const match=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\\\'([^\\\']*)\\\'|([^\\s>]+))','i'));return match?decodeHtml(match[1]??match[2]??match[3]):null};
const files=new Set();function inventory(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())inventory(p);else files.add('/'+relative(root,p).split(sep).join('/'));}}inventory(root);
const norm=p=>p==='/'?'/':p.replace(/\/+$/,'');
const dispositions=new Map(listSeoDispositions().map(r=>[norm(r.path),r.decision]));
const uniqueTargets=new Map(),broken=new Map(),schemaErrors=[],socialErrors=[],lengthExamples=[],counts={pages:0,indexed:0,anchors:0,internalAnchors:0,externalAnchors:0,fragmentOnly:0,schemas:0,schemaPages:0,socialPages:0,longTitles:0,longDescriptions:0};
const types={};const remember=(map,key,path)=>{const k=detach(key);const row=map.get(k)??{count:0,examples:[]};row.count++;if(row.examples.length<4&&!row.examples.includes(path))row.examples.push(detach(path));map.set(k,row);};
const present=p=>files.has(p)||files.has(norm(p)+'/index.html')||(p==='/'&&files.has('/index.html'));
const localTarget=(href,path)=>{
 try{const u=new URL(href,ORIGIN+(path==='/'?'/':norm(path)+'/'));if(u.origin!==ORIGIN)return null;return decodeURIComponent(u.pathname);}catch{return undefined;}
};
const issueCounts=new Map();const issue=(list,obj)=>{issueCounts.set(list,(issueCounts.get(list)??0)+1);if(list.length<2000)list.push(obj)};
for(const {path,html} of walkPages(root)){
 counts.pages++;const v=inspect(html);if(path==='/404'||v.redirect)continue;
 const index=dispositions.get(norm(path))==='INDEX';if(index){counts.indexed++;if(v.title.length>65){counts.longTitles++;issue(lengthExamples,{path,type:'title',length:v.title.length,title:v.title});}if(v.description[0]?.length>155){counts.longDescriptions++;issue(lengthExamples,{path,type:'description',length:v.description[0].length});}}
 for(const match of html.matchAll(/<a\b[^>]*>/gi)){
  const href=attr(match[0],'href');if(!href)continue;counts.anchors++;
  if(href.startsWith('#')){counts.fragmentOnly++;continue;}
  if(/^(?:mailto:|tel:|javascript:|data:|sms:)/i.test(href))continue;
  const target=localTarget(href,path);if(target===null){counts.externalAnchors++;continue;}counts.internalAnchors++;
  if(target===undefined){remember(broken,'INVALID URL '+href,path);continue;}
  if(!uniqueTargets.has(target))uniqueTargets.set(detach(target),present(target));
  if(!uniqueTargets.get(target))remember(broken,target,path);
 }
 let pageSchemas=0;
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(attr(match[1],'type')!=='application/ld+json')continue;
  counts.schemas++;pageSchemas++;
  try{const data=JSON.parse(match[2]);const arr=Array.isArray(data)?data:data['@graph']??[data];assert(arr.length,'Empty schema graph');for(const obj of arr){assert(obj&&typeof obj==='object'&&obj['@type'],'Schema missing @type');for(const type of [].concat(obj['@type']))types[type]=(types[type]??0)+1;if(obj.url&&typeof obj.url==='string'&&obj.url.startsWith(ORIGIN)){const target=localTarget(obj.url,path);assert(target!==undefined&&present(target),'Missing local schema URL '+obj.url);}}}catch(e){issue(schemaErrors,{path,error:String(e)});}
 }
 if(pageSchemas)counts.schemaPages++;else if(index)issue(schemaErrors,{path,error:'Missing JSON-LD'});
 const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]??'';
 const tags=[...head.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>m[0]);
 const prop=name=>tags.filter(t=>attr(t,'property')===name||attr(t,'name')===name).map(t=>attr(t,'content'));
 const og=prop('og:image'),tw=prop('twitter:image');
 if(index){counts.socialPages++;for(const [key,vals] of [['og:image',og],['twitter:image',tw]]){if(vals.length!==1||!vals[0]||!vals[0].startsWith(ORIGIN)||!present(localTarget(vals[0],path)))issue(socialErrors,{path,error:'Missing or invalid '+key});}if(prop('og:url')[0]!==v.canonicals[0])issue(socialErrors,{path,error:'OG URL differs from canonical'});if(prop('og:description')[0]!==v.description[0])issue(socialErrors,{path,error:'OG description differs from metadata'});}
}
const assets={};for(const [name,width,height] of [['him-social.png',1200,630],['him-organization-logo.png',512,512],['favicon-48x48.png',48,48],['apple-touch-icon.png',180,180],['icon-192.png',192,192],['icon-512.png',512,512]]){try{const p=join(root,name),m=await sharp(p).metadata();assert.equal(m.width,width);assert.equal(m.height,height);assets[name]={width:m.width,height:m.height,bytes:statSync(p).size};}catch(e){issue(socialErrors,{path:name,error:String(e)});}}
for(const name of ['favicon.svg','site.webmanifest'])if(!files.has('/'+name))issue(socialErrors,{path:name,error:'Missing brand asset'});
try{const manifest=JSON.parse(readFileSync(join(root,'site.webmanifest'),'utf8'));for(const i of manifest.icons??[])assert(present(localTarget(i.src,'/')),'Missing manifest icon '+i.src);}catch(e){issue(socialErrors,{path:'site.webmanifest',error:String(e)});}
const sitemapIndex=readFileSync(join(root,'sitemap.xml'),'utf8'),parts=[...sitemapIndex.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);const sitemapPaths=new Set(),sitemapErrors=[];
for(const part of parts){const p=localTarget(part,'/');const xml=readFileSync(join(root,p.slice(1)),'utf8');const locs=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);if(locs.length>50000||Buffer.byteLength(xml)>50*1024*1024)sitemapErrors.push({part,error:'Sitemap size limit'});for(const loc of locs){const path=localTarget(loc,'/');if(!path||!present(path)||dispositions.get(norm(path))!=='INDEX'||sitemapPaths.has(norm(path)))issue(sitemapErrors,{part,path,error:'Missing, duplicated or ineligible sitemap URL'});sitemapPaths.add(norm(path));}}
if(sitemapPaths.size!==counts.indexed)issue(sitemapErrors,{error:'Sitemap count mismatch',actual:sitemapPaths.size,expected:counts.indexed});
const summary={...counts,uniqueInternalTargets:uniqueTargets.size,brokenTargetCount:broken.size,brokenLinks:[...broken].map(([target,row])=>({target,...row})).sort((a,b)=>b.count-a.count),schemaTypes:types,schemaErrorCount:issueCounts.get(schemaErrors)??0,socialErrorCount:issueCounts.get(socialErrors)??0,schemaErrors,socialErrors,assets,sitemapParts:parts,sitemapUrls:sitemapPaths.size,sitemapErrors,lengthExamples,scope:'Static internal href targets and JSON-LD structure; no external link checks, runtime fragment checks, or Google rich-result eligibility claims.'};
writeFileSync(join(out,'summary.json'),JSON.stringify(summary,null,2));console.log('EXTENDED_AUDIT '+JSON.stringify({...summary,brokenLinks:summary.brokenLinks.slice(0,20),schemaErrors:schemaErrors.slice(0,12),socialErrors:socialErrors.slice(0,12),lengthExamples:lengthExamples.slice(0,12)}));
assert.equal(broken.size,0,'Broken internal link targets');assert.equal(schemaErrors.length,0,'Schema validation failures');assert.equal(socialErrors.length,0,'Social/asset failures');assert.equal(sitemapErrors.length,0,'Sitemap failures');
