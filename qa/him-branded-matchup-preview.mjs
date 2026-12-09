import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {listTemplatePaths} from '../src/lib/template-market.mjs';
import {getRouteRecord} from '../src/lib/geographic-routes.mjs';
import {comparisonDirectory,nationalProviders} from '../src/lib/national-market.mjs';
import {listHistoricalEditorialPaths} from '../src/lib/historical-editorial-guides.mjs';
import {providerPalette} from '../src/lib/him-provider-brand.mjs';
const out='evidence/branded-matchups';mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:4173',pairs=comparisonDirectory(),providers=nationalProviders();
const paths=listTemplatePaths('provider-city');
const report=[],failures=[];
const browser=await chromium.launch();
const ctx=await browser.newContext();
await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
const page=await ctx.newPage();
const inspect=async(path,width,kind,slug,shots)=>{
 const row={path,width,kind,slug},errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
 try{
  await page.setViewportSize({width,height:900});const res=await page.goto(origin+path.replace(/\/$/,'')+'/',{waitUntil:'load',timeout:90000});assert.equal(res.status(),200);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(900);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  assert.equal(await page.locator('body').getAttribute('data-him-result-design'),'candidate');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  if(kind==='pair'){
   row.layout=await page.locator('.him-fight-ring').evaluate(r=>{const cards=[...r.children].map(c=>{const b=c.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,border:getComputedStyle(c).borderTopColor,overflow:c.scrollWidth>c.clientWidth+1}});return {cards,ringWidth:r.getBoundingClientRect().width,ringHeight:r.getBoundingClientRect().height,vs:getComputedStyle(r,'::after').content};});
   if(shots)await page.locator('.him-fight-ring').screenshot({path:out+'/'+path.split('/').filter(Boolean).at(-1)+'-'+width+'-ring.png',animations:'disabled',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
   row.statVisibility=await page.locator('.him-fight-ring .him-duel-fact').evaluateAll(xs=>xs.map(x=>{const r=x.getBoundingClientRect(),p=x.parentElement.getBoundingClientRect();const c=getComputedStyle(x);return {text:x.innerText,opacity:c.opacity,visibility:c.visibility,width:r.width,parentWidth:p.width,overflow:x.scrollWidth>x.clientWidth+2};}));
   assert.equal(row.statVisibility.length,6);assert(row.statVisibility.every(v=>v.opacity==='1'&&v.visibility==='visible'&&v.width>=v.parentWidth-2&&!v.overflow),'Statistics must be fully visible and readable');
   const [a,b]=row.layout.cards;
   assert(a&&b&&row.layout.cards.length===2);assert(Math.abs(a.w-b.w)<2&&Math.abs(a.h-b.h)<2&&Math.abs(a.y-b.y)<2,'Unequal matchup corners');
   assert(a.x<b.x&&a.x+a.w<=b.x+1,'Matchup must be side by side');assert(!a.overflow&&!b.overflow);
   assert.equal(row.layout.vs,'"VS"');
   if(width<=390)assert(row.layout.ringHeight<=390,'Mobile matchup excessive height '+row.layout.ringHeight);
   const tables=await page.locator('.him-matchup-page table.compare-table').evaluateAll(ts=>ts.map(t=>({width:t.getBoundingClientRect().width,parent:t.parentElement.clientWidth,scroll:t.scrollWidth})));
   assert(tables.every(t=>t.width<=t.parent+2&&t.scroll<=t.width+2),'Comparison table overflows');
  }else if(kind==='alternate'){
   const ring=page.locator('.him-compact-duel');await ring.waitFor();
   row.layout=await ring.evaluate(e=>({height:e.getBoundingClientRect().height,cards:[...e.children].map(c=>{const b=c.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,overflow:c.scrollWidth>c.clientWidth+1}})}));
   const [a,b]=row.layout.cards;assert(a&&b&&Math.abs(a.h-b.h)<2&&Math.abs(a.w-b.w)<2&&a.x<b.x&&!a.overflow&&!b.overflow,'Alternate matchup uneven');
   if(width<=390)assert(row.layout.height<=250,'Alternate matchup too tall');
   if(shots)await ring.screenshot({path:out+'/'+path.split('/').filter(Boolean).at(-1)+'-'+width+'-ring.png',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  }else if(kind==='provider'){
   const hero=page.locator('.him-branded-provider :is(.provider-hero,.pcs-hero)').first();
   row.brand=await hero.evaluate(e=>({background:getComputedStyle(e).backgroundImage,accent:getComputedStyle(e).borderTopColor,expected:getComputedStyle(e).getPropertyValue('--him-provider-accent').trim(),dark:getComputedStyle(e).getPropertyValue('--him-provider-dark').trim()}));
   assert.equal(row.brand.expected.toLowerCase(),providerPalette(slug).primary.toLowerCase());
   assert(row.brand.background.includes('gradient'));
   if(shots)await hero.screenshot({path:out+'/'+slug+'-'+(path.split('/').filter(Boolean).length===2?'national':'local')+'-'+width+'-hero.png',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  }else{
   const tiles=await page.locator('.him-comparison-directory .him-matchup-directory>a').evaluateAll(xs=>xs.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})));
   assert(tiles.length>1);assert(Math.max(...tiles.map(t=>t.h))-Math.min(...tiles.map(t=>t.h))<=2,'Unequal matchup tiles');
   if(width<=760)assert.equal(await page.locator('.him-comparison-directory .cmw-track').evaluate(e=>getComputedStyle(e).display),'grid');
   row.tiles=tiles.length;
   if(shots)await page.locator('.him-comparison-directory .him-matchup-directory').screenshot({path:out+'/directory-'+width+'-tiles.png',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
  }
  assert.deepEqual(errors,[]);
  if(shots){await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+path.split('/').filter(Boolean).join('-')+'-'+width+'-viewport.png'});}
 }catch(e){row.failure=String(e);failures.push(row);}finally{page.off('pageerror',listener);report.push(row);console.log('BRAND_RESULT',JSON.stringify(row));}
};
try{
 console.log('COMPARISON_INVENTORY',JSON.stringify(pairs));
 for(const pair of pairs){await inspect(pair.path,390,'pair',null,/att|frontier|tmobile|verizon/.test(pair.path));}
 const selected=[...new Set(pairs.filter(p=>/att/.test(p.path)).map(p=>p.path).concat(pairs.slice(0,2).map(p=>p.path)))];
 for(const path of selected)for(const w of [320,1440])await inspect(path,w,'pair',null,true);
 for(const path of [...listHistoricalEditorialPaths().filter(p=>p.family==='historical-comparison').map(p=>p.path),'/compare/att-air-vs-starlink','/compare/starlink-vs-tmobile-5g','/compare/att-air-vs-tmobile-5g']){await inspect(path,390,'alternate',null,true);if(/att.*fiber/.test(path))for(const w of [320,1440])await inspect(path,w,'alternate',null,true);}
 for(const p of providers){await inspect('/provider/'+p.slug,390,'provider',p.slug,true);const local=paths.find(x=>getRouteRecord(x)?.provider===p.slug);if(local)await inspect(local,390,'provider',p.slug,true);}
 for(const width of [320,390,768,1440])await inspect('/compare',width,'directory',null,true);
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify({pairs,providers:providers.map(p=>p.slug),report,failures},null,2));}
assert.equal(failures.length,0,JSON.stringify(failures));
