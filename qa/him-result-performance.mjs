import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import {listTemplatePaths} from '../src/lib/template-market.mjs';
import assert from 'node:assert/strict';
import {isIndexable} from '../src/lib/seo-publication.mjs';
const origin='http://127.0.0.1:4173';
const pick=(family,preferred)=>{const p=listTemplatePaths(family);return (p.find(x=>x===preferred)||p.find(x=>x.includes('spectrum'))||p[0])+'/';};
const routes=[['homepage','/'],['state-directory','/internet-providers/'],['large-city','/internet-providers/new-york-ny/'],['supplemental-state','/internet-providers/hawaii/'],['supplemental-provider-state','/provider/tmobile-5g/texas/'],['state','/internet-providers/ohio/'],['city','/internet-providers/cincinnati-oh/'],['neighborhood','/internet-providers/oh/cincinnati-avondale/'],['zip','/internet-providers/zip/01002/'],['zip-results','/zip-results/?zip=45238'],['availability','/check-availability/'],['provider','/provider/spectrum/'],['provider-state',pick('provider-state','/provider/spectrum/ohio')],['provider-city','/provider/spectrum/cincinnati-oh/'],['comparison',pick('comparison','/compare/spectrum-vs-brightspeed')],['directory','/providers/']];
const out='evidence/mobile-performance';mkdirSync(out,{recursive:true});
const results=[];const failures=[];
for(const [name,path] of routes){
 let chrome;
 try{
  const res=await fetch(origin+path);assert.equal(res.status,200);
  const html=await res.text();
  if(!['homepage','state-directory'].includes(name))assert(html.includes('data-him-result-design="candidate"'),'Not the design candidate');
  if(['state','city','large-city','neighborhood','zip','provider-state','provider-city'].includes(name))assert(html.includes('data-editorial-reference='),'Missing approved geographic editorial layout '+path);
  if(name.startsWith('supplemental-'))assert(html.includes('data-supplemental-editorial='),'Missing supplemental editorial layout '+path);
  if(name==='provider')assert(html.includes('him-national-provider-editorial'),'Missing national profile');
  if(name==='state-directory')assert(html.includes('data-state-directory='),'Missing state directory');
  if(process.env.HIM_AUDIT_PRIVATE_STATIC==='true'){const expected=isIndexable(new URL(path,origin).pathname)?'index, follow':'noindex, follow';assert(html.includes('content="'+expected+'"'),'Private static robots mismatch: '+path);}else assert(/noindex,\s*nofollow/.test(html),'Preview indexing guard missing');
  chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless=new','--no-sandbox','--disable-dev-shm-usage','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1;localhost']});
  const run=await lighthouse(origin+path,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance'],formFactor:'mobile',maxWaitForLoad:60000});
  const lhr=run.lhr;
  assert(!lhr.runtimeError,JSON.stringify(lhr.runtimeError));
  writeFileSync(out+'/'+name+'.json',JSON.stringify(lhr));
  const v=k=>lhr.audits[k]?.numericValue??null;
  const row={name,path,score:Math.round(lhr.categories.performance.score*100),lcpMs:v('largest-contentful-paint'),cls:v('cumulative-layout-shift'),tbtMs:v('total-blocking-time'),fcpMs:v('first-contentful-paint'),transferBytes:v('total-byte-weight')};
  results.push(row);console.log('MOBILE_LAB',JSON.stringify(row));
 }catch(e){failures.push({name,path,error:String(e)});console.log('MOBILE_LAB_FAILURE',name,String(e));}
 finally{if(chrome)await chrome.kill();}
}
const summary={results,failures,environment:'Local built Astro preview, mobile simulated throttling, external network blocked. Lab screening only; not production CDN, field Core Web Vitals, or live checkout.',targets:{score:90,lcpMs:2500,cls:0.1,tbtMs:200}};
writeFileSync(out+'/summary.json',JSON.stringify(summary,null,2));
assert.equal(failures.length,0,JSON.stringify(failures));
assert.equal(results.length,routes.length);
assert(results.every(r=>r.score>=90&&r.lcpMs!==null&&r.lcpMs<=2500&&r.cls!==null&&r.cls<=.1&&r.tbtMs!==null&&r.tbtMs<=200),'Mobile lab targets not met; review evidence and repeat on the actual delivery environment before release');
