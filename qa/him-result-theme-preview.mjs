import {chromium} from 'playwright';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const css=readFileSync('src/styles/him-result-design.css','utf8');
const dir='evidence/result-theme';mkdirSync(dir,{recursive:true});
const samples=[['city','/internet-providers/cincinnati-oh/'],['state','/internet-providers/ohio/'],['zip','/internet-providers/zip/01002/'],['provider','/provider/spectrum/'],['provider-city','/provider/spectrum/cincinnati-oh/']];
const widths=[320,390,768,1024,1440,1920],report=[];
const browser=await chromium.launch({headless:true});
const snapshot=page=>page.evaluate(()=>{const main=document.querySelector('main');return {text:main.textContent,links:[...main.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a.dataset.signupProvider,a.dataset.signupPlan,a.dataset.marketZip]),forms:[...document.querySelectorAll('form')].map(f=>[f.id,f.getAttribute('action')])}});
try{
for(const [name,path] of samples)for(const width of widths){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:4173'+path,{waitUntil:'load',timeout:90000});
 await page.locator('main').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 const before=await snapshot(page);
 await page.evaluate(()=>document.body.dataset.himResultDesign='candidate');
 await page.addStyleTag({content:css});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const after=await snapshot(page);
 const metrics=await page.evaluate(()=>{
 const visible=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
 const hero=document.querySelector('.local-shop-hero');
 const stage=document.querySelector('#static-providers,#provider-plans,.pcs-plans');
 const overlap=[];
 for(const c of document.querySelectorAll('#static-providers .provider-card.i4a-offer-row')){
  if(!visible(c))continue;
  const m=c.querySelector('.pc-col-metrics'),a=c.querySelector('.pc-col-actions');
  if(m&&a&&visible(m)&&visible(a)&&m.getBoundingClientRect().bottom>a.getBoundingClientRect().top+1)overlap.push(c.id||c.textContent.slice(0,100));
 }
 return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,heroBackground:hero&&getComputedStyle(hero).backgroundImage,stageBackground:stage&&getComputedStyle(stage).backgroundImage,cardCount:document.querySelectorAll('#static-providers .provider-card').length,overlap};
 });
 const parity=JSON.stringify(before)===JSON.stringify(after);
 // Save evidence, including any failures; not a visual approval.
 await page.screenshot({path:dir+'/'+name+'-'+width+'.png',fullPage:true,timeout:120000,animations:'disabled'});
 report.push({name,path,width,parity,errors,...metrics});
 await page.close();
}
}finally{await browser.close();writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));}
assert.equal(report.length,samples.length*widths.length);
assert(report.every(x=>x.parity&&x.errors.length===0&&x.scrollWidth<=x.viewport&&x.overlap.length===0),'Candidate has defects; inspect report before accepting');
assert(report.filter(x=>['city','state','zip'].includes(x.name)).every(x=>x.heroBackground?.includes('gradient')&&x.stageBackground?.includes('gradient')),'Expected geographic hero/stage missing');
