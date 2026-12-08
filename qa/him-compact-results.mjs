import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const browser=await chromium.launch(),origin='http://127.0.0.1:4173',results=[];
try{for(const width of [320,390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});await page.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort());
 for(const zip of ['45202','01002']){
  await page.goto(origin+'/zip-results/?zip='+zip);await page.locator('.him-compact-provider').first().waitFor();
  const cards=page.locator('.him-compact-provider');const initial=await cards.evaluateAll(es=>es.map(e=>({slug:e.dataset.providerSlug,background:getComputedStyle(e).backgroundColor,rate:!!e.querySelector('.ps-rate'),speed:!!e.querySelector('.ps-speed'),plans:e.querySelectorAll('.ps-plan-row').length,open:!!e.querySelector('.him-plan-dialog[open]')})));
  assert(initial.length>0);assert.equal(new Set(initial.map(x=>x.slug)).size,initial.length);assert(initial.every(x=>!x.open&&x.background==='rgb(255, 255, 255)'&&x.rate&&x.speed));assert.equal(await page.locator('.ps-plan-row:visible').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);const geometry=await cards.evaluateAll(es=>es.map(e=>({areas:getComputedStyle(e).gridTemplateAreas,cols:getComputedStyle(e).gridTemplateColumns,logo:!!e.querySelector('.pc-logo-link img'),gauge:!!e.querySelector('.him-speed-gauge'),metric:!!e.querySelector('.pc-col-metrics'),buttons:[...e.querySelectorAll('.pc-col-actions :is(a,button)')].map(b=>Math.round(b.getBoundingClientRect().height))})));assert(geometry.every(g=>g.cols.split(' ').length===1&&g.logo&&g.gauge&&g.metric&&g.buttons.every(h=>h>=44)),JSON.stringify(geometry));const rates=await page.locator('.him-compact-provider .him-rate-amount').evaluateAll(es=>es.map(e=>({width:e.getBoundingClientRect().width,scroll:e.scrollWidth,whiteSpace:getComputedStyle(e).whiteSpace})));assert(rates.every(r=>r.whiteSpace==='nowrap'&&r.scroll<=r.width+2),JSON.stringify(rates));
  await page.screenshot({path:'evidence/zip-'+zip+'-'+width+'.png'});await page.screenshot({path:'evidence/zip-'+zip+'-'+width+'-full.png',fullPage:true});
  const first=cards.filter({has:page.locator('.ps-view-plans')}).first();await first.locator('.ps-view-plans').click();const dialog=first.locator('.him-plan-dialog[open]');await dialog.waitFor();assert(await dialog.locator('.ps-plan-row:visible').count()>0);await page.screenshot({path:'evidence/zip-'+zip+'-'+width+'-details.png'});await dialog.locator('.him-plan-dialog-close').click();assert.equal(await page.locator('.him-plan-dialog[open]').count(),0);
  const action=cards.locator('.ps-direct-order[data-signup-provider]').first();if(await action.count()){const slug=await action.getAttribute('data-signup-provider');await action.click();await page.locator('#signup-modal.open').waitFor();assert.equal(await page.locator('#su-provider').inputValue(),slug);assert.equal(await page.locator('#su-zip').inputValue(),zip);await page.locator('#su-close').click();}
  results.push({width,zip,cards:initial});
 }
 for(const path of ['/internet-providers/zip/01002/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/','/internet-providers/ohio/','/providers/','/check-availability/']){
  assert.equal((await page.goto(origin+path)).status(),200);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.equal(await page.locator('#static-providers .plan-card:visible').count(),0);const standard=await page.locator('.him-standard-provider-card:visible').evaluateAll(es=>es.map(e=>({bg:getComputedStyle(e).backgroundColor,cols:getComputedStyle(e).gridTemplateColumns,details:!!e.querySelector('.pc-view-plans-btn'),order:!!e.querySelector('.pc-direct-request')})));assert(standard.length>0,path);assert(standard.every(x=>x.bg==='rgb(255, 255, 255)'&&x.details&&x.order),JSON.stringify({path,standard}));await page.screenshot({path:'evidence/local-'+path.replace(/[^a-z0-9]+/g,'-')+width+'.png',fullPage:true});
 }
 // Regression for the exact URL reported by the owner, not just the generic ZIP page.
 await page.goto(origin+'/internet-providers/cincinnati-oh/?zip=45238');
 await page.waitForFunction(()=>document.querySelector('#ps-root')?.dataset.selectedZip==='45238');
 assert.equal(await page.locator('[data-area-offers]').isVisible(),false);
 const exact=page.locator('#ps-results .him-compact-provider');assert.equal(await exact.count(),5);assert.equal(await page.locator('#ps-results .him-compact-provider-grid').count(),1);assert.deepEqual((await exact.evaluateAll(es=>es.map(e=>e.dataset.providerSlug))).sort(),['att-air','brightspeed','spectrum','starlink','tmobile-5g']);assert.equal(await page.locator('.sticky-cta.visible').count(),0);
 assert.equal(await page.locator('#ps-results .ps-plan-row:visible').count(),0);
 const spectrum=exact.filter({has:page.locator('.ps-provider-link',{hasText:'Spectrum'})});
 assert.equal(await spectrum.count(),1);
 assert.match(await spectrum.locator('.ps-price-value').innerText(),/\$30(?:\.00)?/);
 assert.match(await spectrum.locator('.ps-speed-value').innerText(),/100\s*Mbps/i);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 const exactGrid=await page.locator('#ps-results .him-compact-provider-grid').first().evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns,display:getComputedStyle(e).display}));
 assert.equal(exactGrid.display,'grid');if(width>=1101)assert(exactGrid.columns.split(' ').filter(x=>parseFloat(x)>0).length>=3);const rects=await exact.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {slug:e.dataset.providerSlug,x:r.x,y:r.y,w:r.width,h:r.height}}));const firstRow=rects.filter(r=>Math.abs(r.y-rects[0].y)<3);if(width>=1440)assert(firstRow.length>=4,JSON.stringify(rects));for(const r of rects)assert(r.x>=0&&r.x+r.w<=width+1);assert.equal(await page.locator('#ps-results .ps-offer-group').count(),1);
 await page.screenshot({path:'evidence/cincinnati-45238-'+width+'.png'});
 await page.locator('#ps-results').scrollIntoViewIfNeeded();await page.screenshot({path:'evidence/cincinnati-45238-'+width+'-shopping.png'});
 await page.screenshot({path:'evidence/cincinnati-45238-'+width+'-full.png',fullPage:true});
 await spectrum.locator('.ps-view-plans').click();
 const sd=spectrum.locator('.him-plan-dialog[open]');await sd.waitFor();assert.equal(await sd.locator('.ps-plan-row:visible').count(),3);
 await page.screenshot({path:'evidence/cincinnati-45238-'+width+'-details.png'});
 await sd.locator('.him-plan-dialog-close').click();
 assert.equal(await page.locator('#ps-results .ps-plan-row:visible').count(),0);
 await spectrum.locator('.ps-direct-order').click();await page.locator('#signup-modal.open').waitFor();assert.equal(await page.locator('#su-provider').inputValue(),'spectrum');assert.equal(await page.locator('#su-zip').inputValue(),'45238');await page.locator('#su-close').click();
 await page.goto(origin+'/check-availability/?zip=45238');await page.waitForFunction(()=>document.querySelector('#ps-root')?.dataset.selectedZip==='45238');assert.equal(await page.locator('#ps-results .him-compact-provider').count(),5);assert.equal(await page.locator('#ps-results .him-compact-provider-grid').count(),1);assert.equal(await page.locator('#ps-results .ps-plan-row:visible').count(),0);await page.screenshot({path:'evidence/availability-45238-'+width+'.png',fullPage:true});
 results.push({width,route:'/internet-providers/cincinnati-oh/?zip=45238',providers:5,spectrumPlans:3,defaultExpanded:0,grid:exactGrid});
 await page.goto(origin+'/');await page.locator('.home-conversion-hero .search-bar input').fill('45238');await page.locator('.home-conversion-hero .search-bar button').click();
 await page.waitForURL(u=>u.pathname==='/internet-providers/cincinnati-oh/'&&u.searchParams.get('zip')==='45238');
 await page.waitForFunction(()=>document.querySelector('#ps-root')?.dataset.selectedZip==='45238');assert.equal(await page.locator('#ps-results .him-compact-provider').count(),5);assert.equal(await page.locator('#ps-results .ps-plan-row:visible').count(),0);
 await page.screenshot({path:'evidence/home-to-cincinnati-45238-'+width+'.png'});await page.locator('#ps-results .him-compact-provider-grid').screenshot({path:'evidence/cincinnati-45238-unified-grid-'+width+'.png'});assert.equal(await page.locator('.sticky-cta.visible').count(),0);
 await page.goto(origin+'/');await page.locator('.home-conversion-hero .search-bar input').fill('01002');await page.locator('.home-conversion-hero .search-bar button').click();await page.waitForURL(u=>u.searchParams.get('zip')==='01002');await page.locator('.him-compact-provider').first().waitFor();assert.equal(await page.locator('.ps-plan-row:visible').count(),0);await page.screenshot({path:'evidence/home-search-'+width+'.png'});await page.close();
}}finally{await browser.close();fs.writeFileSync('evidence/compact-results.json',JSON.stringify(results,null,2));}
