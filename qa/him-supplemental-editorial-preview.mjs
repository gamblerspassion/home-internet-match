import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {supplementalEditorialReferences,supplementalEditorialEnabled,supplementalEditorialSelection} from '../src/lib/him-supplemental-editorial-reference.mjs';
import {listRenderablePaths} from '../src/lib/seo-publication.mjs';
const out='evidence/supplemental-editorial';mkdirSync(out,{recursive:true});
const env={HIM_RESULT_DESIGN_PREVIEW:'true',HIM_EDITORIAL_REFERENCE_PREVIEW:'true'};
const selection=supplementalEditorialSelection();
for(const family of ['state','city','provider-city','provider-state'])assert(selection.filter(v=>v.family===family).length>=2,'Missing '+family);
assert(supplementalEditorialReferences.every(p=>supplementalEditorialEnabled(p,env)&&!supplementalEditorialEnabled(p,{...env,HIM_RELEASE_AUTHORIZED:'true'})));
const known=new Set(listRenderablePaths().map(p=>p.replace(/\/$/,'')||'/'));
const browser=await chromium.launch();
const report=[],failures=[];
const origin='http://127.0.0.1:4173';
const context=await browser.newContext();
await context.route('**/*',r=>/^http:\/\/127\.0\.0\.1:417[34]\//.test(r.request().url())&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
const page=await context.newPage();
try{
 for(const {path,family} of selection){
  const id=path.slice(1).replaceAll('/','--');
  let before;
  const baseline=await fetch('http://127.0.0.1:4174'+path+'/');assert.equal(baseline.status,200);
  before=await baseline.text();
  for(const width of [320,390,1440]){
   const row={path,family,width},errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
   try{
    await page.setViewportSize({width,height:900});const response=await page.goto(origin+path+'/',{waitUntil:'load',timeout:90000});assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const root=page.locator('.him-supplemental-editorial');await root.waitFor();
    row.layout=await root.evaluate(e=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,primarySections:[...e.querySelectorAll(':scope>section')].map(x=>({heading:x.querySelector('h2')?.textContent,height:x.getBoundingClientRect().height,overflow:x.scrollWidth>x.clientWidth+2,hidden:!!x.closest('details:not([open])')})),anchors:[...e.querySelectorAll('nav a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>!document.getElementById(h.slice(1))||document.getElementById(h.slice(1)).closest('details:not([open])'))}));
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+id+'-'+width+'-top.png',animations:'disabled'});
    await root.screenshot({path:out+'/'+id+'-'+width+'-editorial.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    assert.equal(row.layout.pageWidth,width);assert(row.layout.primarySections.every(s=>!s.overflow&&!s.hidden));assert.deepEqual(row.layout.anchors,[]);assert.deepEqual(errors,[]);
    assert((await page.locator('meta[name=robots]').getAttribute('content')).includes('noindex'));
    if(width===390){
     const d=await page.evaluate(({before,path})=>{
       const old=new DOMParser().parseFromString(before,'text/html');
       const collect=doc=>{
        const main=doc.querySelector('main')||doc.body;
        const links=[...main.querySelectorAll('a[href]')].map(a=>{try{const u=new URL(a.getAttribute('href'),'https://homeinternetmatch.com'+path+'/');return u.origin==='https://homeinternetmatch.com'?{path:u.pathname.replace(/\/$/,'')||'/',query:u.search}:null}catch{return null}}).filter(Boolean);
        const orders=[...main.querySelectorAll('[data-signup-provider],[data-provider-handoff]')].map(a=>[a.getAttribute('data-signup-provider')||a.getAttribute('data-provider-handoff'),a.getAttribute('data-signup-plan')||'',a.getAttribute('data-provider-handoff')?a.getAttribute('href'):'']).filter(x=>x[0]);
        return {links,orders,title:doc.title,description:doc.querySelector('meta[name=description]')?.content,canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href')};
       };return {old:collect(old),now:collect(document)};
     },{before,path});
     const key=x=>x.path+x.query, prior=new Map(d.old.links.map(x=>[key(x),x])), next=new Map(d.now.links.map(x=>[key(x),x]));
     const removed=[...prior].filter(([k])=>!next.has(k)).map(([,v])=>v);
     const nextPaths=new Set(d.now.links.map(x=>x.path));
     row.delta={lost:removed.filter(x=>known.has(x.path)&&((/^\/(internet-providers|provider|compare)\//.test(x.path)&&!nextPaths.has(x.path))||new URLSearchParams(x.query).has('zip'))),unresolved:[...next].filter(([k,x])=>!prior.has(k)&&!known.has(x.path)).map(([,v])=>v),lostOrders:[...new Set(d.old.orders.map(JSON.stringify))].filter(x=>!new Set(d.now.orders.map(JSON.stringify)).has(x))};
     assert.equal(d.old.title,d.now.title);assert.equal(d.old.description,d.now.description);assert.equal(d.old.canonical,d.now.canonical);
     assert.deepEqual(row.delta.lost,[]);assert.deepEqual(row.delta.unresolved,[]);assert.deepEqual(row.delta.lostOrders,[]);
    }
   }catch(e){row.failure=String(e);failures.push(row)}finally{page.off('pageerror',listener);report.push(row);console.log('SUPPLEMENTAL_EDITORIAL',JSON.stringify(row))}
  }
 }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify({selection,report,failures},null,2))}
assert.equal(failures.length,0,JSON.stringify(failures));
