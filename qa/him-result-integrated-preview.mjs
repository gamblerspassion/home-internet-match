import {chromium} from 'playwright';
import {matchRowSizes} from '../src/lib/result-match-layout.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {geographicZipEvidence} from '../src/lib/geographic-zip-evidence.mjs';
import {editorialNetworkGroups} from '../src/lib/him-editorial-network-leaders.mjs';
import {routeScope} from '../src/lib/geographic-scope.mjs';
import {technologyPresence} from '../src/lib/him-technology-presence.mjs';
import {listTemplatePaths} from '../src/lib/template-market.mjs';
const out='evidence/implemented-preview';mkdirSync(out,{recursive:true});
const browser=await chromium.launch();const report=[],mobileCardMeasurements=[];
const routeFor=(family,preferred)=>{const paths=listTemplatePaths(family);return (paths.find(p=>p===preferred)||paths.find(p=>p.includes('spectrum'))||paths[0])+'/';};
const westwood=listTemplatePaths('neighborhood').find(p=>/\/oh\/cincinnati-westwood$/.test(p))||listTemplatePaths('neighborhood').find(p=>/\/oh\/.*westwood$/.test(p)&&routeScope(p)?.name==='Westwood');
const refZip='/internet-providers/zip/45238/';
const routes=[['state','/internet-providers/ohio/'],['city','/internet-providers/cincinnati-oh/'],['neighborhood','/internet-providers/oh/cincinnati-avondale/'],['zip','/internet-providers/zip/01002/'],['zip-results','/zip-results/?zip=45238'],['availability','/check-availability/?zip=45238'],['provider','/provider/spectrum/'],['provider-city','/provider/spectrum/cincinnati-oh/'],['provider-state',routeFor('provider-state','/provider/spectrum/ohio')],['compare',routeFor('comparison','/compare/spectrum-vs-brightspeed')],['directory','/providers/'],['home','/'],...(westwood?[['neighborhood-reference',westwood+'/']]:[]),...(routeScope(refZip)?[['zip-reference',refZip]]:[])];
writeFileSync(out+'/reference-route-availability.json',JSON.stringify({westwood:westwood||null,zip45238:!!routeScope(refZip)},null,2));
try{
for(const [name,path] of routes)for(const width of [320,390,768,1024,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const response=await page.goto('http://127.0.0.1:4173'+path,{waitUntil:'load',timeout:90000});assert.equal(response.status(),200,path);
 if(name==='zip-results'||name==='availability')await page.waitForFunction(()=>document.querySelector('#ps-root')?.dataset.selectedZip==='45238',{},{timeout:45000});
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(200);
 const metrics=await page.evaluate(()=>({footerBg:getComputedStyle(document.querySelector('.site-footer')).backgroundColor,zipGrid:(()=>{const grid=document.querySelector('.him-static-matches[data-him-zip-provider-count]>.flex');return grid?{columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,count:grid.querySelectorAll('.provider-card').length,width:grid.getBoundingClientRect().width,containerWidth:grid.closest('.container').getBoundingClientRect().width}:null})(),candidate:document.body.dataset.himResultDesign==='candidate',staticRows:document.querySelectorAll('.him-static-matches .provider-card').length,legacySupplemental:document.querySelectorAll('.supplemental-shopping').length,heroContrast:(()=>{const p=document.querySelector('.local-shop-copy>p:not(.him-result-kicker)');return p?getComputedStyle(p).color:null})(),heroBackground:(()=>{const h=document.querySelector('.zip-shop-heading');return h?getComputedStyle(h).backgroundImage:null})(),width:innerWidth,scrollWidth:document.documentElement.scrollWidth,filters:document.querySelectorAll('.ps-shop-toolbar,#filters-bar').length,matchRows:document.querySelectorAll('.him-match-stage [data-provider-slug]').length,externalRows:document.querySelectorAll('.him-external-options [data-provider-slug]').length,orderLinks:[...document.querySelectorAll('.him-match-stage a.ps-direct-order,.him-external-options a.ps-direct-order')].map(a=>({href:a.getAttribute('href'),provider:a.dataset.signupProvider,zip:a.dataset.marketZip,handoff:a.dataset.providerHandoff})),robots:document.querySelector('meta[name=robots]')?.content}));
 const first=page.locator('.him-match-stage .ps-view-plans').first();let expanded=null;let closed=null;if(await first.count()){const id=await first.getAttribute('aria-controls');const details=page.locator('#'+id);assert.equal(await details.evaluate(e=>e.open),false);await first.click();await page.waitForFunction(id=>document.getElementById(id)?.open===true,id);await page.waitForFunction(id=>document.querySelector('[aria-controls="'+id+'"]')?.getAttribute('aria-expanded')==='true',id);expanded=await first.getAttribute('aria-expanded');await first.click();await page.waitForFunction(id=>document.getElementById(id)?.open===false,id);await page.waitForFunction(id=>document.querySelector('[aria-controls="'+id+'"]')?.getAttribute('aria-expanded')==='false',id);closed=await first.getAttribute('aria-expanded');}
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForFunction(()=>window.scrollY===0);await page.waitForTimeout(150);
 if(['state','city','neighborhood','zip'].includes(name)){
  const highlights=page.locator('#best-for');if(await highlights.count()){assert.equal(await highlights.count(),1);assert(await page.evaluate(()=>Boolean(document.querySelector('#best-for').compareDocumentPosition(document.querySelector('.him-editorial-research'))&Node.DOCUMENT_POSITION_FOLLOWING)));}
  const research=page.locator('.him-editorial-research').first();
  assert.equal(await page.locator('#faq.him-faq-band').count(),1);
  const summary=page.locator('summary').filter({hasText:'More local plan and provider statistics'});assert.equal(await summary.count(),1);assert.equal(await summary.evaluate(e=>e.parentElement.open),false);
  if(name==='city'){assert.equal(await page.locator('.him-coverage-band').count(),1);assert(await page.locator('.him-coverage-preview tbody tr').count()>0);assert(await page.locator('.him-coverage-preview tbody tr').count()<=4);assert.equal(await page.locator('.him-final-match-cta').count(),1);assert(await page.evaluate(()=>Boolean(document.querySelector('#faq').compareDocumentPosition(document.querySelector('.him-final-match-cta'))&Node.DOCUMENT_POSITION_FOLLOWING)));assert(await page.evaluate(()=>Boolean(document.querySelector('.him-editorial-research').compareDocumentPosition(document.querySelector('.him-coverage-band'))&Node.DOCUMENT_POSITION_FOLLOWING)));}
  const alternative=page.locator('.him-area-alternatives .additional-provider-section');if(await alternative.count()){assert.equal(await page.locator('.additional-provider-section').count(),1,'One supporting alternatives section only');assert(await page.evaluate(()=>Boolean(document.querySelector('.him-editorial-research').compareDocumentPosition(document.querySelector('.him-area-alternatives'))&Node.DOCUMENT_POSITION_FOLLOWING)));const details=alternative.locator('details').first();assert.equal(await details.evaluate(e=>e.open),false);assert(await details.locator('.additional-provider-card').count()>0);}await research.waitFor();assert.equal(await research.locator('.him-editorial-heading h2').count(),1);
  // Only the isolated editorial capture suppresses the floating site chrome. Full-page captures remain untouched.
  await research.screenshot({path:out+'/'+name+'-'+width+'-research.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  assert.equal(await research.locator('.him-consumer-next').count(),1);
  if(name==='zip')assert.equal(await research.locator('.him-editorial-tech-overview').count(),0,'Single ZIP should not show misleading aggregate threshold counts');
  if(name==='state')assert.doesNotMatch(await research.locator('.him-editorial-feature-copy').innerText(),/nearby/);
  const expectedTypes=technologyPresence(routeScope(path).zips).rows.map(r=>r.type).sort();
  const actualTypes=await research.locator('.him-technology-presence [data-connection-type]').evaluateAll(xs=>xs.map(x=>x.dataset.connectionType).sort());
  assert.deepEqual(actualTypes,expectedTypes,'Every positively reported technology must be visible, even low coverage');
  if(name==='zip')assert(actualTypes.includes('fiber'),'Amherst fiber below old benchmark must remain visible');
  const example=geographicZipEvidence(routeScope(path))?.primary;
  if(example){const expected=editorialNetworkGroups(example.network).map(g=>({type:g.type,names:[...g.names].sort()}));const actual=await research.locator('[data-reported-technology]').evaluateAll(xs=>xs.map(x=>({type:x.dataset.reportedTechnology,names:[...x.querySelectorAll('[data-reported-name]')].map(n=>n.dataset.reportedName).sort()})));assert.deepEqual(actual,expected,'Every positive local reporting name retained, not only the leading network');}
  assert.match(await research.locator('.him-editorial-heading h2').innerText(),/Find the right internet/);
  const speeds=research.locator('.him-editorial-speed details');if(await speeds.count())assert.equal(await speeds.evaluate(e=>e.open),false,'Network ceiling must not be presented as a retail plan');
  if(await highlights.count())await highlights.screenshot({path:out+'/'+name+'-'+width+'-buying-shortcuts.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  const techs=await research.locator('.him-editorial-technology').allTextContents();assert.equal(new Set(techs).size,techs.length,'Duplicate highlighted technology');
  if(name==='state')assert.match(await research.locator('.him-editorial-heading h2').innerText(),/Ohio/);
  if(name==='zip')assert.match(await research.locator('.him-editorial-heading h2').innerText(),/ZIP 01002/);
  const evidence=page.locator(name==='state'?'details.geo-research-details':'details.him-research-disclosure').first();assert.equal(await evidence.count(),1);
  assert.equal(await evidence.evaluate(e=>e.open),false);
  const tableCount=await evidence.locator('tr').count();
  await evidence.locator('summary').click();await evidence.locator('summary').waitFor();assert.equal(await evidence.evaluate(e=>e.open),true);assert.equal(await evidence.locator('tr').count(),tableCount);
  await evidence.locator('summary').click();await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 }
 if(['home','city','state','neighborhood','zip','zip-results','availability','neighborhood-reference','zip-reference'].includes(name)){
  const stage=page.locator(name==='home'?'#compare-providers .him-home-provider-grid':name==='zip-results'||name==='availability'?'.him-match-stage .him-match-list':'#static-providers.him-static-matches>.flex').first();
  if(await stage.count()&&await stage.isVisible()){
   const card=stage.locator('.provider-card.i4a-offer-row,.ps-row.ps-plan-first-row').first();
   const metric=card.locator('.pc-col-metrics,.ps-metrics');const gauge=card.locator('.him-speed-gauge');
   assert(await gauge.isVisible(),name+' speed gauge');assert.equal(await gauge.evaluate(e=>getComputedStyle(e).color),'rgb(8, 125, 53)');assert.equal(await metric.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(243, 246, 249)');
   const order=card.locator('.pc-direct-request,.ps-direct-order').first();const details=card.locator('.pc-view-plans-btn,.ps-view-plans').first();assert(await order.isVisible()&&await details.isVisible());assert(await order.evaluate(e=>getComputedStyle(e).backgroundColor)==='rgb(7, 95, 206)');
   if([320,390,1440].includes(width))await stage.screenshot({path:out+'/'+name+'-'+width+'-match-cards.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  }
 }
 const composition=await page.evaluate(()=>{const sel=['.local-shop-hero','.him-static-matches','.him-external-options','#best-for','.broadband-snapshot','.him-editorial-research','.him-area-alternatives','.him-coverage-band','#compare','#plans','#about','.him-household-choice','#faq','.him-final-match-cta','.site-footer'];return {height:document.documentElement.scrollHeight,sections:sel.flatMap(selector=>[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return {selector,y:Math.round(r.top+scrollY),height:Math.round(r.height),width:Math.round(r.width),heading:e.querySelector('h2,h3')?.textContent?.trim()||null}}))}});
 // Section screenshots can scroll the live viewport. Reset before recording site chrome.
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.waitForFunction(()=>window.scrollY===0);
 await page.waitForTimeout(150);
 if([320,390,1440].includes(width)){
  const header=await page.locator('.site-header').first().boundingBox();
  assert(header&&header.y>=-1&&header.y<120&&header.height>0,name+' '+width+' site header must occupy top viewport');
  await page.screenshot({path:out+'/'+name+'-'+width+'-viewport.png',animations:'disabled',timeout:120000});
 }
 await page.screenshot({path:out+'/'+name+'-'+width+'.png',fullPage:true,animations:'disabled',timeout:120000});
 // Layout fixtures clone the actual rendered card DOM solely for isolated visual QA. No checkout interactions or synthetic production offers.
 if(name==='city'||name==='zip-results'){
  const grid=page.locator(name==='city'?'#static-providers.him-static-matches>.him-match-grid':'.him-match-stage>.him-match-grid');assert.equal(await grid.count(),1);
  const source=await grid.evaluate(e=>({html:e.innerHTML,count:e.dataset.matchCount}));
  for(let n=1;n<=12;n++){
   await grid.evaluate((e,{n,html})=>{e.innerHTML=html;const items=[...e.querySelectorAll(':scope > .provider-card,:scope > .ps-row')];if(!items.length)throw Error('No real card template');e.replaceChildren(...Array.from({length:n},(_,i)=>{const c=items[i%items.length].cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));return c;}));e.dataset.matchCount=String(n);},{n,html:source.html});
   const result=await grid.evaluate(e=>{const b=e.getBoundingClientRect();const rects=[...e.children].map(x=>x.getBoundingClientRect());const rows=[];for(const r of rects){let row=rows.find(x=>Math.abs(x.y-r.top)<2);if(!row){row={y:r.top,left:r.left,right:r.right,count:0,min:r.height,max:r.height};rows.push(row)}row.count++;row.left=Math.min(row.left,r.left);row.right=Math.max(row.right,r.right);row.min=Math.min(row.min,r.height);row.max=Math.max(row.max,r.height);}return {width:b.width,left:b.left,right:b.right,rows};});
   const capacity=result.width<560?1:result.width<852?2:result.width<1160?3:4;
   assert.deepEqual(result.rows.map(r=>r.count),matchRowSizes(n,capacity),name+' '+width+' '+n+' row balance');
   assert(result.rows.every(r=>Math.abs(r.left-result.left)<2&&Math.abs(r.right-result.right)<2&&r.max-r.min<2),name+' '+width+' '+n+' filled, aligned rows');
   if(width<=390){const heights=await grid.evaluate(e=>[...e.children].map(x=>Math.round(x.getBoundingClientRect().height)));mobileCardMeasurements.push({name,width,count:n,heights});assert(Math.max(...heights)<=(width===320?250:225),name+' '+width+' '+n+' compact mobile card: '+heights.join(','));}
   const priceFits=await grid.evaluate(e=>[...e.querySelectorAll('.ps-price-value:has(.ps-price-unit),.pc-metric:first-child .pc-metric-value:has(.pc-metric-unit) strong')].every(p=>p.scrollWidth<=p.clientWidth+1));assert(priceFits,name+' '+width+' '+n+' price must remain intact');
   if([390,1440].includes(width)&&[1,2,3,4,5,7,8,12].includes(n))await grid.screenshot({path:out+'/'+name+'-'+width+'-layout-'+n+'.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  }
  await grid.evaluate((e,s)=>{e.innerHTML=s.html;e.dataset.matchCount=s.count},source);
 }
 report.push({name,path,width,errors,expanded,closed,...metrics,composition});await page.close();
}
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(report,null,2));writeFileSync(out+'/mobile-card-measurements.json',JSON.stringify(mobileCardMeasurements,null,2));}
assert.equal(report.length,routes.length*6);
assert(report.every(x=>x.errors.length===0&&x.scrollWidth<=x.width&&x.robots?.includes('noindex')&&x.candidate===(x.name!=='home')));
assert(report.filter(x=>['zip-results','availability'].includes(x.name)).every(x=>x.filters===0&&x.matchRows>0&&x.expanded==='true'&&x.closed==='false'&&x.orderLinks.filter(l=>l.provider).every(l=>l.zip==='45238')));
assert(report.filter(x=>x.name==='directory').every(x=>x.filters===0));
assert(report.filter(x=>['state','city','neighborhood','zip'].includes(x.name)).every(x=>x.staticRows>0&&x.legacySupplemental===0));
assert(report.filter(x=>x.name==='zip-results').every(x=>x.heroBackground?.includes('gradient')));
assert(report.filter(x=>['state','city','neighborhood','zip'].includes(x.name)).every(x=>x.heroContrast==='rgb(225, 235, 250)'),'Geographic hero description must be light and readable');

assert(report.filter(x=>x.name!=='home').every(x=>x.footerBg==='rgb(16, 33, 59)'),'Candidate dark footer missing');
assert(report.filter(x=>x.name==='zip'&&x.width===1440).every(x=>x.zipGrid&&x.zipGrid.width>=x.zipGrid.containerWidth*.75),'Legacy ZIP narrow-grid override persists');
