import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {editorialReferences,editorialReferenceEnabled,editorialReferenceSelection} from '../src/lib/him-editorial-reference.mjs';
import {marketContext} from '../src/lib/market-context.mjs';
const out='evidence/editorial-reference';mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:4173';
const env={HIM_EDITORIAL_REFERENCE_PREVIEW:'true',HIM_RESULT_DESIGN_PREVIEW:'true'};
assert(editorialReferences.every(p=>editorialReferenceEnabled(p,env)));
assert(!editorialReferenceEnabled(editorialReferences[0],{...env,HIM_RELEASE_AUTHORIZED:'true'}));
assert(!editorialReferenceEnabled(editorialReferences[0],{HIM_RESULT_DESIGN_PREVIEW:'true'}));
assert(!editorialReferenceEnabled('/',env));
console.log('EDITORIAL_SELECTION',JSON.stringify(editorialReferenceSelection));
for(const [family,paths] of Object.entries(editorialReferenceSelection.byFamily))assert(paths.length>=2,'Missing family '+family);
const browser=await chromium.launch();const report=[];const failures=[];
try{
 for(const path of editorialReferences){
  const market=marketContext(path);assert(market,'Missing reference market '+path);
  for(const width of [320,390,1440]){
   const context=await browser.newContext({viewport:{width,height:900}});
   await context.route('**/*',r=>r.request().url().startsWith(origin+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const row={path,width};
   try{
    const response=await page.goto(origin+path+'/',{waitUntil:'load',timeout:90000});assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const root=page.locator('.him-editorial-v2');await root.waitFor({timeout:15000});
    row.metrics=await root.evaluate(e=>({family:e.dataset.editorialReference,pageHeight:document.documentElement.scrollHeight,viewport:innerWidth,pageWidth:document.documentElement.scrollWidth,sections:[...e.querySelectorAll(':scope>section')].map(s=>{const r=s.getBoundingClientRect();return {id:s.id,heading:s.querySelector('h2')?.textContent,y:Math.round(r.top+scrollY),height:Math.round(r.height),visible:!!s.getClientRects().length}}),primaryHidden:[...e.querySelectorAll(':scope>section>h2')].filter(h=>h.closest('details:not([open])')).length,missingAnchors:[...e.querySelectorAll('.ev2-nav a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>!document.getElementById(h.slice(1))),overflow:[...e.querySelectorAll('.ev2-band,.ev2-table,.ev2-buying article')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>({tag:x.tagName,classes:x.className,section:x.closest('section')?.querySelector('h2')?.textContent,client:x.clientWidth,scroll:x.scrollWidth,text:x.innerText.slice(0,160)}))}));
    const id=path.slice(1).replaceAll('/','--');
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+id+'-'+width+'-top.png',animations:'disabled'});
    await root.screenshot({path:out+'/'+id+'-'+width+'-editorial.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    assert.equal(row.metrics.pageWidth,width,'Page overflow');assert.equal(row.metrics.primaryHidden,0);assert.deepEqual(row.metrics.missingAnchors,[]);assert.deepEqual(row.metrics.overflow,[]);assert.deepEqual(errors,[]);
    assert(await page.locator('meta[name=robots]').getAttribute('content').then(x=>x.includes('noindex')));
    const expected=market.m.providers.map(p=>p.slug);
    row.offers=await page.locator('.ev2-buying a[data-signup-provider]').evaluateAll(xs=>xs.map(x=>({provider:x.dataset.signupProvider,plan:x.dataset.signupPlan})));
    assert(row.offers.every(o=>expected.includes(o.provider)&&market.m.providers.find(p=>p.slug===o.provider).offers.some(p=>p.name===o.plan)),'Editorial offer drift');
    if(width!==320){
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+id+'-'+width+'-full.png',fullPage:true,animations:'disabled',timeout:120000});
    }
   }catch(e){row.failure=String(e);failures.push(row);}
   finally{row.errors=errors;report.push(row);console.log('EDITORIAL_REFERENCE',JSON.stringify(row));await context.close();}
  }
 }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify({selection:editorialReferenceSelection,references:editorialReferences,report,failures},null,2));}
assert.equal(failures.length,0,JSON.stringify(failures.map(f=>({path:f.path,width:f.width,error:f.failure}))));
