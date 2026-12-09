import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out='evidence/premium-visual';mkdirSync(out,{recursive:true});
const cases=[
 ['/internet-providers/arkansas','.him-editorial-v2'],
 ['/internet-providers/new-york-ny','.him-editorial-v2'],
 ['/internet-providers/oh/cincinnati-avondale','.him-editorial-v2'],
 ['/internet-providers/zip/01002','.him-editorial-v2'],
 ['/provider/verizon-fios/new-york-ny','.him-editorial-v2'],
 ['/provider/frontier/texas','.him-editorial-v2'],
 ['/internet-providers/hawaii','.him-supplemental-editorial'],
 ['/provider/tmobile-5g/texas','.him-supplemental-editorial'],
 ['/provider/spectrum','.him-national-provider-editorial'],
 ['/provider/tmobile-fiber','.him-national-provider-editorial'],
 ['/internet-providers','.him-state-directory'],
 ['/providers','.him-premium-editorial']
];
const browser=await chromium.launch();const rows=[],failures=[];
try{
 for(const [path,selector] of cases){
  const id=path.slice(1).replaceAll('/','--');
  for(const width of [390,1440,320]){
   const context=await browser.newContext({viewport:{width,height:900}});
   await context.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4173/')&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
   const page=await context.newPage();const row={path,width};const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    const response=await page.goto('http://127.0.0.1:4173'+path+'/',{waitUntil:'load',timeout:90000});assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const root=page.locator(selector).first();await root.waitFor({timeout:10000});
    await root.screenshot({path:out+'/'+id+'-'+width+'-editorial.png',animations:'disabled',timeout:120000,style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    if(width!==320){
     await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:out+'/'+id+'-'+width+'-top.png',animations:'disabled'});
     const panels=root.locator('.him-dark-panel,.hp-provider-contrast');for(let n=0;n<Math.min(await panels.count(),3);n++)await panels.nth(n).screenshot({path:out+'/'+id+'-'+width+'-panel-'+n+'.png',animations:'disabled',style:'.site-header,.sticky-cta{visibility:hidden!important}'});
    }
    row.metrics=await root.evaluate(e=>{
     const lum=c=>{const m=c.match(/[\d.]+/g);if(!m||m.length<3)return null;const rgb=m.slice(0,3).map(x=>Number(x)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
     const bg=(el)=>{for(let x=el;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.backgroundImage!=='none'&&x.classList.contains('him-dark-panel'))return 'rgb(20,34,52)';if(cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent')return cs.backgroundColor;}return 'rgb(255,255,255)'};
     const texts=[...e.querySelectorAll('.him-dark-panel h2,.him-dark-panel h3,.him-dark-panel dt,.him-dark-panel dd,.him-dark-panel p,.him-dark-panel a,.hp-provider-contrast h3,.hp-provider-contrast strong')].filter(x=>x.getClientRects().length&&x.textContent.trim()&&!x.closest('details:not([open])'));
     const contrast=texts.map(x=>{const c=getComputedStyle(x),l1=lum(c.color),l2=lum(bg(x)),ratio=l1!==null&&l2!==null?(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05):null;const size=parseFloat(c.fontSize),large=size>=24||size>=18.67&&parseInt(c.fontWeight)>=700;return {tag:x.tagName,text:x.textContent.trim().slice(0,100),color:c.color,bg:bg(x),ratio,min:large?3:4.5};}).filter(x=>x.ratio!==null&&x.ratio<x.min);
     const dark=[...e.querySelectorAll('.him-dark-panel')].map(x=>({h:x.querySelector('h2')?.textContent,background:getComputedStyle(x).backgroundImage,height:Math.round(x.getBoundingClientRect().height)}));
     return {width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,dark,contrast,overflow:[...e.querySelectorAll('.ev2-band,.se-band,.np-band,.hd-region,.hd-summary,.ev2-buying article,.hp-dual-facts>div')].filter(x=>x.getClientRects().length&&x.scrollWidth>x.clientWidth+2).map(x=>({class:x.className,text:x.textContent.slice(0,80),scroll:x.scrollWidth,client:x.clientWidth}))};
    });
    const priceCards=await root.locator('.ev2-buying article').evaluateAll(xs=>xs.map(x=>{const price=x.querySelector('strong'),button=x.querySelector('.ev2-button'),unit=price?.querySelector('.hp-price-unit');return {border:getComputedStyle(x).borderTopColor,price:price?getComputedStyle(price).color:null,button:button?getComputedStyle(button).backgroundColor:null,unitClipped:unit?unit.scrollWidth>unit.clientWidth+1:false,priceClipped:price?price.scrollWidth>price.clientWidth+2:false};}));row.priceCards=priceCards;
    assert(priceCards.every(x=>x.border==='rgb(21, 86, 203)'&&x.price==='rgb(16, 33, 59)'&&(!x.button||x.button==='rgb(21, 86, 203)')&&!x.unitClipped&&!x.priceClipped),'Editorial price cards must use the approved HIM palette without clipping');
    assert.equal(row.metrics.width,width);assert(row.metrics.dark.length>0,'No dark sections rendered');assert(row.metrics.dark.every(x=>x.background.includes('gradient')),'Dark panel styles not loaded');assert.deepEqual(row.metrics.overflow,[]);assert.deepEqual(row.metrics.contrast,[]);assert.deepEqual(errors,[]);
    assert((await page.locator('meta[name=robots]').getAttribute('content')).includes('noindex'));
   }catch(e){row.failure=String(e);failures.push(row)}finally{rows.push(row);console.log('PREMIUM_VISUAL',JSON.stringify(row));await context.close()}
  }
 }
}finally{await browser.close();writeFileSync(out+'/report.json',JSON.stringify({rows,failures},null,2))}
assert.equal(failures.length,0,JSON.stringify(failures.map(x=>({path:x.path,width:x.width,failure:x.failure}))));
