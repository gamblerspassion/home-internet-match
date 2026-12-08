import {chromium} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';
const browser=await chromium.launch(),base='http://127.0.0.1:4173',checks=[];
const local=['/internet-providers/zip/01002/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/'];
try{
for(const width of [320,390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.route('**/*',r=>r.request().url().startsWith(base+'/')&&r.request().method()==='GET'?r.continue():r.abort());
 for(const zip of ['45202','01002']){
  await page.goto(base+'/zip-results/?zip='+zip);
  await page.locator('.him-results-plan-grid .ps-plan-row').first().waitFor({timeout:30000});
  const r=await page.evaluate(()=>({grids:[...document.querySelectorAll('.him-results-plan-grid')].map(g=>({tiles:g.children.length,columns:getComputedStyle(g).gridTemplateColumns})),pageWidth:document.documentElement.scrollWidth,rows:[...document.querySelectorAll('.him-results-plan-grid .ps-plan-row')].map(x=>({background:getComputedStyle(x).backgroundColor,cta:!!x.querySelector('a.btn')})),overlaps:[...document.querySelectorAll('#ps-results .ps-row')].filter(e=>{const a=e.querySelector('.ps-logo')?.getBoundingClientRect(),b=e.querySelector('.ps-info')?.getBoundingClientRect();return a&&b&&a.right>b.left+1&&a.bottom>b.top&&a.top<b.bottom}).length,research:!!document.querySelector('#ps-results .zip-research-visible'),links:document.querySelectorAll('main a[href]').length}));
  assert.equal(r.pageWidth,width);assert.equal(r.overlaps,0,'logo overlaps provider details');assert(r.grids.length>0);assert(r.rows.every(x=>x.cta&&x.background==='rgb(255, 255, 255)'));
  if(width>=390&&r.grids.some(g=>g.tiles>1))assert(r.grids.some(g=>g.tiles>1&&g.columns.split(' ').filter(x=>parseFloat(x)>0).length>=2));
  await page.screenshot({path:'evidence/zip-'+zip+'-'+width+'.png',fullPage:true});checks.push({width,zip,...r});
 }
 for(const path of local){
  const response=await page.goto(base+path);assert.equal(response.status(),200,path);
  const tiles=page.locator('[data-him-results] .him-results-inline-grid .plan-card');
  if(await tiles.count()){await tiles.first().waitFor({state:'visible'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,path);assert(await tiles.first().locator('a[data-signup-plan],a[data-provider-handoff]').count());}
  const section=page.locator('[data-area-offers]');assert(await section.isVisible(),path);
  await page.screenshot({path:'evidence/local-'+path.replace(/[^a-z0-9]+/g,'-')+width+'.png',fullPage:true});checks.push({width,path,staticTiles:await tiles.count(),pageWidth:await page.evaluate(()=>document.documentElement.scrollWidth)});
 }
 await page.goto(base+'/');const zipInput=page.locator('.home-conversion-hero .search-bar input');await zipInput.fill('01002');await page.locator('.home-conversion-hero .search-bar button').click();
 await page.waitForURL(u=>u.searchParams.get('zip')==='01002');await page.locator('.him-results-plan-grid .ps-plan-row').first().waitFor({timeout:30000});
 const action=page.locator('.him-results-plan-grid a[data-signup-provider]:visible').first();if(await action.count()){const expected=await action.getAttribute('data-signup-provider');await action.click();await page.locator('#signup-modal.open').waitFor();assert.equal(await page.locator('#su-provider').inputValue(),expected);assert.equal(await page.locator('#su-zip').inputValue(),'01002');await page.locator('#su-close').click();}
 await page.screenshot({path:'evidence/home-search-01002-'+width+'.png',fullPage:true});checks.push({width,homeSearch:new URL(page.url()).pathname});await page.close();
}
}finally{await browser.close();fs.writeFileSync('evidence/results-redesign.json',JSON.stringify(checks,null,2));}
