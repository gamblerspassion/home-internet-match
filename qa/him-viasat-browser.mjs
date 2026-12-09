import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const out='evidence/viasat';mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:4173';
const routes=['/','/providers/','/provider/viasat/','/provider/viasat/ohio/','/provider/viasat/texas/','/provider/viasat/hawaii/','/provider/viasat/cincinnati-oh/','/provider/viasat/houston-tx/','/provider/viasat/anchorage-ak/','/internet-providers/cincinnati-oh/','/internet-providers/ohio/','/internet-providers/hawaii/','/zip-results/?zip=45238','/check-availability/?zip=45238'];
const browser=await chromium.launch();const rows=[];
try{
 for(const path of routes)for(const width of [320,390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  const page=await ctx.newPage();let row={path,width};const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const response=await page.goto(origin+path,{waitUntil:'load',timeout:90000});assert.equal(response.status(),200);
   const trigger=page.locator('a[data-signup-provider="viasat"]').first();await trigger.waitFor({state:'attached',timeout:20000});
   await page.evaluate(()=>document.fonts.ready);
   const id=path.replace(/^\//,'').replaceAll('/','-').replaceAll('?','-').replaceAll('=','-')||'home';
   const card=trigger.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," provider-card ") or contains(concat(" ",normalize-space(@class)," ")," ps-row ")][1]');
   if(await card.count()&&await card.isVisible()){
      const headline=await card.locator('.pc-col-metrics,.ps-price').first().textContent().catch(()=>null);
      if(headline){assert(!/Up to 80 Mbps/i.test(headline),'Baseline leaked into shopping headline');assert(/150\\s*Mbps/i.test(headline),'Missing advertised maximum speed: '+headline);}
    }
    if(await card.count()&&await card.isVisible())await card.screenshot({path:out+'/'+id+'-'+width+'-card.png',animations:'disabled'});
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+id+'-'+width+'-top.png',animations:'disabled'});
   row.order=await page.evaluate(()=>{const actions=[...document.querySelectorAll('a[data-signup-provider],a[data-provider-handoff]')].filter(a=>a.getClientRects().length).map(a=>a.dataset.signupProvider||a.dataset.providerHandoff);return [...new Set(actions.filter(s=>['viasat','att-air','tmobile-5g','starlink'].includes(s)))];});
   if(!path.startsWith('/provider/viasat/'))assert.equal(row.order[0],'viasat','Viasat not first supplemental option '+JSON.stringify(row.order));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.deepEqual(errors,[]);
   assert((await page.locator('meta[name=robots]').getAttribute('content')).includes('noindex'));
   if(path.startsWith('/provider/viasat/')){
    const editorial=page.locator('[data-supplemental-editorial]').first();
    if(path!=='/provider/viasat/'){
      await editorial.waitFor();assert(await editorial.locator('.him-dark-panel').count()>0);
      const anchors=await editorial.locator('nav a[href^="#"]').evaluateAll(xs=>xs.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash));assert.deepEqual(anchors,[]);
      await editorial.screenshot({path:out+'/'+id+'-'+width+'-editorial.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    }
    const planGrid=page.locator('.pcs-plans').first();
    if(await planGrid.count())await planGrid.screenshot({path:out+'/'+id+'-'+width+'-plans.png',animations:'disabled',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    const visiblePlanSpeeds=await page.locator('.pcs-speed,.shop-plan-speed,.pc-modal-plan-speed,.plan-speed').allTextContents();
    row.planSpeeds=visiblePlanSpeeds;
    if(await page.locator('.pcs-speed').count()){
      assert.deepEqual(await page.locator('.pcs-speed').allTextContents(),['Up to 150 Mbps','Up to 180 Mbps','Up to 200 Mbps']);
    }
    const exactActions=await page.locator('a[data-signup-provider="viasat"][data-signup-plan]').evaluateAll(xs=>[...new Set(xs.map(a=>a.dataset.signupPlan))]);
    assert.deepEqual(exactActions.sort(),['Essentials','Unleashed','Unleashed Max'].sort());
    await trigger.click();const provider=page.locator('#su-provider');await provider.waitFor({state:'visible',timeout:15000});assert.equal(await provider.inputValue(),'viasat');
    const plans=await page.locator('#su-plan option').allTextContents();row.plans=plans;
    for(const name of ['Essentials','Unleashed','Unleashed Max'])assert(plans.some(p=>p.includes(name)),name);
    await page.screenshot({path:out+'/'+id+'-'+width+'-signup.png',animations:'disabled'});
   }
  }catch(e){row.failure=String(e);}
  finally{rows.push(row);console.log('VIASAT_BROWSER',JSON.stringify(row));await ctx.close();}
 }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(rows,null,2))}
assert.equal(rows.filter(r=>r.failure).length,0,JSON.stringify(rows.filter(r=>r.failure)));
