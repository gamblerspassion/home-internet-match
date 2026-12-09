import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {listTemplatePaths} from '../src/lib/template-market.mjs';
import {listRenderablePaths} from '../src/lib/seo-publication.mjs';
import {nationalProvider} from '../src/lib/national-market.mjs';
import {nationalDirectoryEnabled} from '../src/lib/him-national-directory-preview.mjs';
import {expansionStateDirectory} from '../src/lib/supplemental-local.mjs';
const out='evidence/national-directory';mkdirSync(out,{recursive:true});
const paths=['/providers','/internet-providers',...listTemplatePaths('provider')];
const env={HIM_RESULT_DESIGN_PREVIEW:'true',HIM_NATIONAL_DIRECTORY_PREVIEW:'true'};
for(const path of paths){assert(nationalDirectoryEnabled(path,env));for(const blocked of [{HIM_RELEASE_AUTHORIZED:'true'},{HIM_ORDER_SUBMISSION_ENABLED:'true'},{CONTEXT:'production'},{HIM_RESULT_DESIGN_PREVIEW:'false'}])assert(!nationalDirectoryEnabled(path,{...env,...blocked}));}
const known=new Set(listRenderablePaths().map(p=>p.replace(/\/$/,'')||'/'));
const browser=await chromium.launch();
const ctx=await browser.newContext();
await ctx.route('**/*',r=>/^http:\/\/127\.0\.0\.1:417[34]\//.test(r.request().url())&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
const page=await ctx.newPage();const report=[],failures=[];
for(const path of paths){
 const isState=path==='/internet-providers',isDirectory=path==='/providers',profile=!isState&&!isDirectory;
 const selector=isState?'.him-state-directory':isDirectory?'.directory-compact-band':'.him-national-provider-editorial';
 const old=await fetch('http://127.0.0.1:4174'+path+'/');assert.equal(old.status,200);const before=await old.text();
 for(const width of [320,390,1440]){
  const row={path,width};const errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
  try{
   await page.setViewportSize({width,height:900});const response=await page.goto('http://127.0.0.1:4173'+path+'/',{waitUntil:'load',timeout:90000});assert.equal(response.status(),200);
   await page.evaluate(()=>document.fonts.ready);
   const root=page.locator(selector).first();await root.waitFor();
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   const id=path.slice(1).replaceAll('/','--');
   await page.screenshot({path:out+'/'+id+'-'+width+'-top.png',animations:'disabled'});
   await root.screenshot({path:out+'/'+id+'-'+width+'-editorial.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
   row.metrics=await page.evaluate(({selector})=>({pageWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,overflow:[...document.querySelectorAll(selector)].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className),badAnchors:[...document.querySelectorAll(selector+' nav a[href^="#"],.provider-page-nav a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)}),{selector});
   assert.equal(row.metrics.pageWidth,width,'Page overflow');assert.deepEqual(row.metrics.overflow,[]);assert.deepEqual(row.metrics.badAnchors,[]);assert.deepEqual(errors,[]);
   assert((await page.locator('meta[name=robots]').getAttribute('content')).includes('noindex'));
   if(isState){const states=await page.locator('.hd-region [data-state-directory]').evaluateAll(xs=>xs.map(x=>({href:x.getAttribute('href').replace(/\/$/,'')})));assert.equal(states.length,51);assert.deepEqual(states.map(x=>x.href).sort(),expansionStateDirectory().map(x=>x.path).sort());}
   if(profile){const m=nationalProvider(path.split('/').at(-1));assert.equal(await page.locator('#provider-plans .brand-plan-card').count(),m.offers.length);}
   if(width===390){
    const d=await page.evaluate(({before,path})=>{
      const collect=doc=>{
       const main=doc.querySelector('main')||doc.body;
       const links=[...main.querySelectorAll('a[href]')].map(a=>{try{const href=a.getAttribute('href');if(href.startsWith('#'))return null;const u=new URL(href,'https://homeinternetmatch.com'+path+'/');return u.origin==='https://homeinternetmatch.com'?u.pathname.replace(/\/$/,'')+u.search:null}catch{return null}}).filter(Boolean);
       const orders=[...doc.querySelectorAll('[data-signup-provider],[data-provider-handoff]')].map(a=>[a.getAttribute('data-signup-provider')||a.getAttribute('data-provider-handoff'),a.getAttribute('data-signup-plan')||'',a.hasAttribute('data-provider-handoff')?a.getAttribute('href'):'']).filter(x=>x[0]).map(JSON.stringify);
       return {links:[...new Set(links)],orders:[...new Set(orders)],title:doc.title,description:doc.querySelector('meta[name=description]')?.content,canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href'),h1:[...doc.querySelectorAll('h1')].map(x=>x.textContent.trim().replace(/\s+/g,' '))};
      };return {before:collect(new DOMParser().parseFromString(before,'text/html')),after:collect(document)};
    },{before,path});
    const key=x=>x.split('?')[0]||'/';const a=new Set(d.after.links),b=new Set(d.before.links);
    row.delta={lost:d.before.links.filter(x=>known.has(key(x))&&!a.has(x)),unresolved:d.after.links.filter(x=>!b.has(x)&&!known.has(key(x))),lostOrders:d.before.orders.filter(x=>!d.after.orders.includes(x))};
    for(const k of ['title','description','canonical','h1'])assert.deepEqual(d.before[k],d.after[k]);
    assert.deepEqual(row.delta.lost,[]);assert.deepEqual(row.delta.unresolved,[]);assert.deepEqual(row.delta.lostOrders,[]);
    if(isDirectory){const disclosure=page.locator('.reference-list-disclosure'),query=page.locator('#reference-query');assert.equal(await disclosure.getAttribute('open'),null);const total=await page.locator('.reference-card').count();const name=await page.locator('.reference-card h3').first().textContent();await query.fill(name.trim());await page.waitForTimeout(150);assert(await disclosure.evaluate(e=>e.open));row.referenceSearchMatches=await page.locator('.reference-card:not([hidden])').count();assert(row.referenceSearchMatches>0);await query.fill('');assert.equal(await page.locator('.reference-card:not([hidden])').count(),total);}
   }
  }catch(e){row.failure=String(e);failures.push(row)}finally{page.off('pageerror',listener);report.push(row);console.log('NATIONAL_DIRECTORY',JSON.stringify(row))}
 }
}
await browser.close();writeFileSync(out+'/report.json',JSON.stringify({paths,report,failures},null,2));assert.equal(failures.length,0,JSON.stringify(failures));
