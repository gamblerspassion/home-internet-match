import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const out='evidence/card-review';mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
const report=[];
const routes=[['home','/'],['city','/internet-providers/cincinnati-oh/'],['state','/internet-providers/ohio/'],['zip','/internet-providers/zip/01002/'],['zip-results','/zip-results/?zip=45238']];
try{
 for(const [name,path] of routes)for(const width of [390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   const response=await page.goto('http://127.0.0.1:4173'+path,{waitUntil:'load',timeout:90000});
   if(name==='zip-results')await page.waitForFunction(()=>document.querySelector('#ps-root')?.dataset.selectedZip==='45238',{},{timeout:45000});
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('.him-card-v27').first().waitFor({timeout:30000});
   await page.evaluate(async()=>{const images=[...document.querySelectorAll('.him-card-v27 img')];for(const img of images)img.loading='eager';await Promise.allSettled(images.map(img=>img.decode()));});
   await page.screenshot({path:out+'/'+name+'-'+width+'-viewport.png',animations:'disabled'});
   const stage=page.locator(name==='home'?'#compare-providers .him-home-provider-grid':name==='zip-results'?'.him-match-stage .him-match-list':'#static-providers.him-static-matches>.flex').first();
   if(await stage.count())await stage.screenshot({path:out+'/'+name+'-'+width+'-cards.png',animations:'disabled',timeout:90000});
   if(width===1440||width===390)await page.screenshot({path:out+'/'+name+'-'+width+'-full.png',fullPage:true,animations:'disabled',timeout:90000});
   const metrics=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,robots:document.querySelector('meta[name=robots]')?.content,cards:[...document.querySelectorAll('.him-card-v27')].map(c=>{const p=c.querySelector('.him-card-rate strong'),s=c.querySelector('.him-card-speed strong'),tag=c.querySelector('.him-plan-count'),img=c.querySelector('.him-card-head img');return {provider:c.dataset.providerSlug,price:p?.textContent,speed:s?.textContent,priceSize:p?parseFloat(getComputedStyle(p).fontSize):null,speedSize:s?parseFloat(getComputedStyle(s).fontSize):null,tag:tag?.textContent,tagContrast:tag?(()=>{const cs=getComputedStyle(tag);const l=v=>v.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const x=l(cs.color),y=l(cs.backgroundColor);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)})():null,logo:img?.getAttribute('src'),logoLoaded:!!img?.naturalWidth,cardWidth:c.clientWidth,cardScroll:c.scrollWidth};})}));
   const first=page.locator('.ps-view-plans').first();let planToggle=null;
   if(await first.count()){await first.click();const expanded=await first.getAttribute('aria-expanded');await first.click();planToggle=[expanded,await first.getAttribute('aria-expanded')];}
   report.push({name,path,width,http:response.status(),errors,planToggle,...metrics});
  }catch(e){report.push({name,path,width,error:String(e),errors});await page.screenshot({path:out+'/'+name+'-'+width+'-error.png'}).catch(()=>{});}
  finally{await page.close();}
 }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
const failures=report.filter(r=>r.error||r.http!==200||r.errors?.length||r.scrollWidth>r.width||!r.cards?.length||r.cards.some(c=>c.priceSize<=c.speedSize||c.cardScroll>c.cardWidth+2||!c.logoLoaded||(c.tag&&c.tagContrast<4.5)));
console.log(JSON.stringify({routes:report.length,failed:failures.map(r=>[r.name,r.width,r.error||r.errors])},null,2));
if(failures.length)process.exitCode=1;
