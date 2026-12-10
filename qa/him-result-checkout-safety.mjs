import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {listZipCodes,getZipMarket} from '../src/lib/commercial-market.mjs';
import {getSupplementalMarket} from '../src/lib/supplemental-market.mjs';
import {providerHandoffUrl} from '../src/lib/provider-handoff.mjs';
import {expectedSearchProviders} from './him-search-provider-expectations.mjs';
import {isLegacyOnly} from '../src/lib/him-legacy-internet.mjs';
const origin='http://127.0.0.1:4173';
const market=z=>[...expectedSearchProviders(z),...getSupplementalMarket([z])];
const direct=p=>!providerHandoffUrl(p.slug);
const zips=listZipCodes().sort();
const sample=(predicate)=>zips.find(z=>predicate(market(z)));
const cases=[['city example','45238'],['one direct provider',sample(p=>p.filter(direct).length===1)],['many direct providers',sample(p=>p.filter(direct).length>=5)],['no direct provider',sample(p=>p.filter(direct).length===0)],['external handoff',sample(p=>p.some(x=>!direct(x)))],['legacy after Starlink',sample(p=>p.some(isLegacyOnly)&&p.some(x=>x.slug==='starlink'))],['legacy only',sample(p=>p.some(isLegacyOnly)&&p.filter(direct).every(isLegacyOnly))]].filter(x=>x[1]);
const absentScenarios=['one direct provider','many direct providers','no direct provider','external handoff'].filter(label=>!cases.some(x=>x[0]===label));
const results=[],failures=[];mkdirSync('evidence',{recursive:true});
const browser=await chromium.launch();
try{
 for(const width of [390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  // Hard deny nonlocal requests and every method other than GET, HEAD.
  // No test enters customer details or submits an order.
  await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(20000);
  const testCase=async(label,path,fn)=>{
   const row={label,path,width};let errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
   try{
    const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:60000});assert.equal(res.status(),200,path);
    assert.equal(await page.locator('body').getAttribute('data-him-result-design'),'candidate');
    assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex/);
    await fn(row);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.deepEqual(errors,[]);
   }catch(e){row.failure=String(e);failures.push(row);}finally{page.off('pageerror',onError);results.push(row);console.log('RESULT_CHECKOUT',JSON.stringify(row));}
  };
  const openOrder=async(a,zip)=>{
   const provider=await a.getAttribute('data-signup-provider'),plan=await a.getAttribute('data-signup-plan');
   assert(provider&&plan,'Expected exact provider and plan');
   await a.click();await page.locator('#signup-modal.open').waitFor();
   await page.waitForFunction(({provider,plan})=>document.querySelector('#su-provider')?.value===provider&&document.querySelector('#su-plan')?.value===plan,{provider,plan});
   if(zip)assert.equal(await page.locator('#su-zip').inputValue(),zip);
   assert.equal(await page.locator('#su-submit-btn').isDisabled(),true);
   await page.locator('#su-close').click();await page.locator('#signup-modal.open').waitFor({state:'hidden'});
   return {provider,plan,zip:zip||null};
  };
  for(const [label,zip] of cases)await testCase(label,'/zip-results/?zip='+zip,async row=>{
   await page.waitForFunction(z=>document.querySelector('#ps-root')?.dataset.selectedZip===z,zip);
   const expected=market(zip);const rows=page.locator('#ps-results article[data-provider-slug]');
   const actual=await rows.evaluateAll(xs=>xs.map(x=>x.dataset.providerSlug));
   assert.deepEqual([...actual].sort(),expected.map(p=>p.slug).sort(),'provider identity parity');
   const legacy=expected.filter(isLegacyOnly);if(legacy.length){assert.deepEqual(actual.slice(-legacy.length).sort(),legacy.map(p=>p.slug).sort(),'legacy cards must rank last');for(const p of legacy){const card=page.locator('#ps-results article[data-provider-slug="'+p.slug+'"]');assert((await card.innerText()).includes('
   assert.equal(await page.locator('#ps-results .ps-shop-toolbar').count(),0);
   row.providers=actual;row.orders=[];row.external=[];
   for(const p of expected){
    const card=page.locator('#ps-results article[data-provider-slug="'+p.slug+'"]');assert.equal(await card.count(),1);
    const handoff=providerHandoffUrl(p.slug);
    const links=await card.locator('a[data-signup-plan],a[data-provider-handoff]').evaluateAll(xs=>xs.map(a=>({plan:a.dataset.signupPlan,provider:a.dataset.signupProvider,zip:a.dataset.marketZip,handoff:a.dataset.providerHandoff,href:a.getAttribute('href'),target:a.target})));
    if(handoff){assert(links.length>0);assert(links.every(l=>l.href===handoff&&l.target==='_blank'&&l.handoff===p.slug&&!l.provider));row.external.push(p.slug);continue;}
    assert.deepEqual(links.map(l=>l.plan).sort(),p.offers.map(o=>o.name).sort());
    assert(links.every(l=>l.provider===p.slug&&l.zip===zip&&l.href==='#get-connected'));
    if(!p.offers.length)continue;
    const toggle=card.locator('.ps-view-plans');await toggle.click();
    await card.locator('details.ps-plans[open]').waitFor();
    // Verify each listed plan's attributes, then exercise first and last distinct plans.
    const plans=card.locator('a[data-signup-plan]');
    for(const index of [...new Set([0,p.offers.length-1])])row.orders.push(await openOrder(plans.nth(index),zip));
    await toggle.click();await card.locator('details.ps-plans:not([open])').waitFor({state:'attached'});
   }
   if(!expected.some(direct))assert.match(await page.locator('.him-match-stage').first().innerText(),/No direct-order partner match/);
  });
  for(const path of ['/internet-providers/ohio/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/','/internet-providers/zip/01002/'])await testCase('static plan modal',path,async row=>{
   const button=page.locator('.him-static-matches .pc-view-plans-btn').first();await button.click();
   const overlay=page.locator('.pc-modal-overlay:visible');await overlay.waitFor();
   const a=overlay.locator('a[data-signup-plan]').first();row.order=await openOrder(a,path.includes('/zip/')?'01002':undefined);
  });
  for(const path of ['/provider/spectrum/','/provider/spectrum/ohio/','/provider/spectrum/cincinnati-oh/'])await testCase('provider tier selection',path,async row=>{
   row.order=await openOrder(page.locator('main a[data-signup-provider="spectrum"][data-signup-plan]:visible').first());
  });
  if(width===390){
   const zip=sample(ps=>ps.some(p=>p.slug==='spectrum'));
   assert(zip,'No Spectrum market available for sticky checkout test');
   await testCase('provider sticky CTA preserves provider after ZIP qualification','/provider/spectrum/',async row=>{
    const button=page.locator('.sticky-cta a').first();
    await button.waitFor({state:'attached'});
    row.trigger=await button.evaluate(a=>({provider:a.dataset.signupProvider||null,direct:a.hasAttribute('data-direct-order'),href:a.getAttribute('href')}));
    // Use the actual delegated click handler even if the sticky bar is scroll-gated.
    await button.evaluate(a=>a.click());
    await page.locator('#signup-modal.open').waitFor();
    const zipField=page.locator('#su-order-zip');
    if(await zipField.isVisible()){
     await zipField.fill(zip);await page.locator('#su-order-zip-go').click();
     await page.waitForFunction(()=>Array.from(document.querySelector('#su-provider')?.options||[]).some(o=>o.value==='spectrum'));
    }
    row.selectedProvider=await page.locator('#su-provider').inputValue();
    assert.equal(row.selectedProvider,'spectrum','Provider-specific sticky CTA must retain provider context after qualification');
    assert.equal(await page.locator('#su-submit-btn').isDisabled(),true);
    const unsupported=sample(ps=>ps.some(p=>direct(p))&&!ps.some(p=>p.slug==='spectrum'));
    assert(unsupported,'No market without Spectrum found');
    await zipField.fill(unsupported);
    await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(z=>document.querySelector('#su-zip')?.value===z&&document.querySelector('#su-order-zip-status')?.textContent?.includes('not listed'),unsupported);
    assert.equal(await page.locator('#su-provider').inputValue(),'','Unavailable provider must not remain selected');
    assert.equal(await page.locator('#su-provider option[value="spectrum"]').count(),0);
    await zipField.fill(zip);
    await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(()=>document.querySelector('#su-provider')?.value==='spectrum');
    row.requalified=true;
    await page.locator('#su-close').click();
    await page.goto(origin+'/internet-providers/ohio/',{waitUntil:'domcontentloaded'});
    await page.locator('.sticky-cta a[data-direct-order]').first().evaluate(a=>a.click());
    await page.locator('#signup-modal.open').waitFor();
    await zipField.fill(zip);await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(z=>document.querySelector('#su-zip')?.value===z,zip);
    assert.equal(await page.locator('#su-provider').inputValue(),'','Generic checkout must not retain provider preference');
    row.genericReset=true;
    await page.locator('#su-close').click();
   });
  }
  await testCase('invalid ZIP','/zip-results/?zip=00000',async row=>{
   await page.locator('[data-zip-not-found]').waitFor();
   assert.equal(await page.locator('#ps-results a[data-signup-provider]').count(),0);
   assert.equal(await page.locator('#ps-root').getAttribute('data-selected-zip'),null);
  });
  await ctx.close();
 }
}finally{await browser.close();writeFileSync('evidence/result-checkout-safety.json',JSON.stringify({cases,absentScenarios,results,failures},null,2));}
assert.equal(failures.length,0,JSON.stringify(failures));
+p.price.toFixed(2)));assert.equal(await card.locator('a[data-signup-plan="High-Speed Internet"]').count(),1);}}
   assert.equal(await page.locator('#ps-results .ps-shop-toolbar').count(),0);
   row.providers=actual;row.orders=[];row.external=[];
   for(const p of expected){
    const card=page.locator('#ps-results article[data-provider-slug="'+p.slug+'"]');assert.equal(await card.count(),1);
    const handoff=providerHandoffUrl(p.slug);
    const links=await card.locator('a[data-signup-plan],a[data-provider-handoff]').evaluateAll(xs=>xs.map(a=>({plan:a.dataset.signupPlan,provider:a.dataset.signupProvider,zip:a.dataset.marketZip,handoff:a.dataset.providerHandoff,href:a.getAttribute('href'),target:a.target})));
    if(handoff){assert(links.length>0);assert(links.every(l=>l.href===handoff&&l.target==='_blank'&&l.handoff===p.slug&&!l.provider));row.external.push(p.slug);continue;}
    assert.deepEqual(links.map(l=>l.plan).sort(),p.offers.map(o=>o.name).sort());
    assert(links.every(l=>l.provider===p.slug&&l.zip===zip&&l.href==='#get-connected'));
    if(!p.offers.length)continue;
    const toggle=card.locator('.ps-view-plans');await toggle.click();
    await card.locator('details.ps-plans[open]').waitFor();
    // Verify each listed plan's attributes, then exercise first and last distinct plans.
    const plans=card.locator('a[data-signup-plan]');
    for(const index of [...new Set([0,p.offers.length-1])])row.orders.push(await openOrder(plans.nth(index),zip));
    await toggle.click();await card.locator('details.ps-plans:not([open])').waitFor({state:'attached'});
   }
   if(!expected.some(direct))assert.match(await page.locator('.him-match-stage').first().innerText(),/No direct-order partner match/);
  });
  for(const path of ['/internet-providers/ohio/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/','/internet-providers/zip/01002/'])await testCase('static plan modal',path,async row=>{
   const button=page.locator('.him-static-matches .pc-view-plans-btn').first();await button.click();
   const overlay=page.locator('.pc-modal-overlay:visible');await overlay.waitFor();
   const a=overlay.locator('a[data-signup-plan]').first();row.order=await openOrder(a,path.includes('/zip/')?'01002':undefined);
  });
  for(const path of ['/provider/spectrum/','/provider/spectrum/ohio/','/provider/spectrum/cincinnati-oh/'])await testCase('provider tier selection',path,async row=>{
   row.order=await openOrder(page.locator('main a[data-signup-provider="spectrum"][data-signup-plan]:visible').first());
  });
  if(width===390){
   const zip=sample(ps=>ps.some(p=>p.slug==='spectrum'));
   assert(zip,'No Spectrum market available for sticky checkout test');
   await testCase('provider sticky CTA preserves provider after ZIP qualification','/provider/spectrum/',async row=>{
    const button=page.locator('.sticky-cta a').first();
    await button.waitFor({state:'attached'});
    row.trigger=await button.evaluate(a=>({provider:a.dataset.signupProvider||null,direct:a.hasAttribute('data-direct-order'),href:a.getAttribute('href')}));
    // Use the actual delegated click handler even if the sticky bar is scroll-gated.
    await button.evaluate(a=>a.click());
    await page.locator('#signup-modal.open').waitFor();
    const zipField=page.locator('#su-order-zip');
    if(await zipField.isVisible()){
     await zipField.fill(zip);await page.locator('#su-order-zip-go').click();
     await page.waitForFunction(()=>Array.from(document.querySelector('#su-provider')?.options||[]).some(o=>o.value==='spectrum'));
    }
    row.selectedProvider=await page.locator('#su-provider').inputValue();
    assert.equal(row.selectedProvider,'spectrum','Provider-specific sticky CTA must retain provider context after qualification');
    assert.equal(await page.locator('#su-submit-btn').isDisabled(),true);
    const unsupported=sample(ps=>ps.some(p=>direct(p))&&!ps.some(p=>p.slug==='spectrum'));
    assert(unsupported,'No market without Spectrum found');
    await zipField.fill(unsupported);
    await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(z=>document.querySelector('#su-zip')?.value===z&&document.querySelector('#su-order-zip-status')?.textContent?.includes('not listed'),unsupported);
    assert.equal(await page.locator('#su-provider').inputValue(),'','Unavailable provider must not remain selected');
    assert.equal(await page.locator('#su-provider option[value="spectrum"]').count(),0);
    await zipField.fill(zip);
    await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(()=>document.querySelector('#su-provider')?.value==='spectrum');
    row.requalified=true;
    await page.locator('#su-close').click();
    await page.goto(origin+'/internet-providers/ohio/',{waitUntil:'domcontentloaded'});
    await page.locator('.sticky-cta a[data-direct-order]').first().evaluate(a=>a.click());
    await page.locator('#signup-modal.open').waitFor();
    await zipField.fill(zip);await page.locator('#su-order-zip-go').click();
    await page.waitForFunction(z=>document.querySelector('#su-zip')?.value===z,zip);
    assert.equal(await page.locator('#su-provider').inputValue(),'','Generic checkout must not retain provider preference');
    row.genericReset=true;
    await page.locator('#su-close').click();
   });
  }
  await testCase('invalid ZIP','/zip-results/?zip=00000',async row=>{
   await page.locator('[data-zip-not-found]').waitFor();
   assert.equal(await page.locator('#ps-results a[data-signup-provider]').count(),0);
   assert.equal(await page.locator('#ps-root').getAttribute('data-selected-zip'),null);
  });
  await ctx.close();
 }
}finally{await browser.close();writeFileSync('evidence/result-checkout-safety.json',JSON.stringify({cases,absentScenarios,results,failures},null,2));}
assert.equal(failures.length,0,JSON.stringify(failures));
