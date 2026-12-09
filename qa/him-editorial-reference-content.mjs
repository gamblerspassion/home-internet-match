import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {editorialReferences} from '../src/lib/him-editorial-reference.mjs';
import {listRenderablePaths} from '../src/lib/seo-publication.mjs';
import {marketContext} from '../src/lib/market-context.mjs';
import {offerScope,offerSpeed} from '../src/lib/local-buying-highlights.mjs';
import {offerUploadLabel} from '../src/lib/offer-speed.mjs';
import {formatMarketPrice as price} from '../src/lib/market-view.mjs';
const out='evidence/editorial-reference';mkdirSync(out,{recursive:true});
const known=new Set(listRenderablePaths().map(p=>p.replace(/\/$/,'')||'/'));
const browser=await chromium.launch();
const page=await browser.newPage();
const report=[];
const norm=s=>s.replace(/\/$/,'')||'/';
const geography=p=>p.startsWith('/internet-providers/')||p.startsWith('/provider/')||p.startsWith('/compare/');
try{
 for(const path of editorialReferences){
  const documents=[];
  for(const port of [4174,4173]){
   const res=await fetch('http://127.0.0.1:'+port+path+'/');assert.equal(res.status,200);
   const html=await res.text();
   const d=await page.evaluate(({html,path})=>{
    const doc=new DOMParser().parseFromString(html,'text/html');
    const main=doc.querySelector('main')||doc.body;
    const links=[...main.querySelectorAll('a[href]')].map(a=>{
      try{const u=new URL(a.getAttribute('href'),'https://homeinternetmatch.com'+path+'/');return u.origin==='https://homeinternetmatch.com'?{path:u.pathname.replace(/\/$/,'')||'/',query:u.search,label:a.textContent.trim().replace(/\s+/g,' ')}:null}catch{return null}
    }).filter(Boolean);
    const rows=[...main.querySelectorAll('tr')].map(tr=>[...tr.querySelectorAll('th,td')].map(td=>td.textContent.trim().replace(/\s+/g,' ')));
    const plans=[...main.querySelectorAll('table[data-editorial-plans] tr[data-editorial-plan]')].map(tr=>({provider:tr.closest('table').dataset.editorialPlans,plan:tr.dataset.editorialPlan,text:tr.textContent,action:!!tr.querySelector('a[data-signup-plan]'),actionProvider:tr.querySelector('a[data-signup-plan]')?.getAttribute('data-signup-provider'),actionPlan:tr.querySelector('a[data-signup-plan]')?.getAttribute('data-signup-plan')}));
    const zipRows=[...main.querySelectorAll('tr[data-editorial-zip]')].map(tr=>({zip:tr.dataset.editorialZip,cells:[...tr.cells].map(c=>c.textContent)}));
    const coverage=[...main.querySelectorAll('tr[data-editorial-coverage]')].map(tr=>({provider:tr.dataset.editorialCoverage,cells:[...tr.cells].map(c=>c.textContent)}));
    const orders=[...doc.querySelectorAll('[data-signup-provider],[data-provider-handoff]')].map(a=>[a.getAttribute('data-signup-provider')||a.getAttribute('data-provider-handoff'),a.getAttribute('data-signup-plan')||'',a.hasAttribute('data-provider-handoff')?a.getAttribute('href'):'']).filter(x=>x[0]);
    return {editorial:!!main.querySelector('.him-editorial-v2'),links,rows,plans,zipRows,coverage,orders,headings:[...main.querySelectorAll('h1,h2,h3')].map(h=>h.textContent.trim().replace(/\s+/g,' ')),canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href'),title:doc.title,description:doc.querySelector('meta[name=description]')?.getAttribute('content')};
   },{html,path});
   documents.push(d);
  }
  const [before,after]=documents;assert(!before.editorial&&after.editorial,'Reference mode mismatch '+path);
  assert.equal(before.title,after.title);assert.equal(before.description,after.description);assert.equal(before.canonical,after.canonical);
  const key=l=>l.path+l.query;
  const prior=new Map(before.links.map(l=>[key(l),l])),next=new Map(after.links.map(l=>[key(l),l]));
  const removed=[...prior].filter(([k])=>!next.has(k)).map(([,v])=>v);
  const added=[...next].filter(([k])=>!prior.has(k)).map(([,v])=>v);
  const unresolvedAdded=added.filter(l=>!known.has(norm(l.path)));
  const afterPaths=new Set(after.links.map(l=>l.path));
  const lostGeographicDestinations=removed.filter(l=>geography(l.path)&&known.has(l.path)&&!afterPaths.has(l.path));
  const lostZipQualifiedDestinations=removed.filter(l=>new URLSearchParams(l.query).has('zip')&&known.has(l.path));
  const c=marketContext(path);
  const normalize=x=>String(x??'').replace(/\s+/g,'').toLowerCase();
  const contains=(text,value)=>normalize(text).includes(normalize(value));
  const evidenceErrors=[];
  const expectedPlans=c.m.providers.flatMap(p=>p.offers.map(o=>({p,o})));
  for(const {p,o} of expectedPlans){
   const row=after.plans.find(r=>r.provider===p.slug&&r.plan===o.name);
   const facts=[o.name,offerSpeed(o),offerUploadLabel(o),price(o.monthlyPrice),offerScope(o),o.priceNote,o.contract,o.contractTerms,o.dataCap,...(o.features||[])].filter(Boolean);
   if(Number.isFinite(o.regularPrice)&&o.regularPrice>0&&o.regularPrice!==o.monthlyPrice)facts.push(price(o.regularPrice));
   const missing=row?facts.filter(v=>!contains(row.text,v)):facts;
   if(!row||missing.length||!row.action||row.actionProvider!==p.slug||row.actionPlan!==o.name)evidenceErrors.push({kind:'plan',provider:p.slug,plan:o.name,missing});
  }
  for(const p of c.m.providers){
   const row=after.coverage.find(r=>r.provider===p.slug);
   const expected=[p.name,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug)).length,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug&&v.fiber)).length,c.zipRows.filter(z=>z.providers.some(v=>v.slug===p.slug&&v.cable)).length];
   if(!row||row.cells.map(normalize).join('|')!==expected.map(v=>normalize(typeof v==='number'?v.toLocaleString('en-US'):v)).join('|'))evidenceErrors.push({kind:'provider-coverage',provider:p.slug,expected,actual:row?.cells});
  }
  const expectedZips=c.m.family==='state'?[]:c.m.family==='provider-state'?c.zipRows.filter(z=>z.providers.length>0):c.zipRows;
  for(const z of expectedZips){
   const row=after.zipRows.find(r=>r.zip===z.zip);
   if(!row||!z.providers.every(p=>contains(row.cells[1],p.name))||!contains(row.cells[1],z.providers.length+' wired')||Number(row.cells[2])!==z.providers.filter(p=>p.fiber).length)evidenceErrors.push({kind:'zip',zip:z.zip,actual:row?.cells});
  }
  const orderKeys=new Set(after.orders.map(JSON.stringify));
  const lostOrders=[...new Set(before.orders.map(JSON.stringify))].filter(k=>!orderKeys.has(k));
  const newRows=new Set(after.rows.map(r=>JSON.stringify(r)));
  const changedRows=before.rows.filter(r=>!newRows.has(JSON.stringify(r)));
  report.push({path,before:{links:prior.size,rows:before.rows.length,headings:before.headings},after:{links:next.size,rows:after.rows.length,headings:after.headings},removed,added,unresolvedAdded,lostGeographicDestinations,lostZipQualifiedDestinations,changedRows,evidenceErrors,lostOrders,checkedFacts:{plans:expectedPlans.length,providerCoverage:c.m.providers.length,zipRows:expectedZips.length}});
  console.log('EDITORIAL_CONTENT',JSON.stringify({path,removed:removed.length,added:added.length,lostGeographicDestinations:lostGeographicDestinations.length,unresolvedAdded:unresolvedAdded.length,changedRows:changedRows.length,evidenceErrors:evidenceErrors.length,lostOrders:lostOrders.length,checkedFacts:{plans:expectedPlans.length,providerCoverage:c.m.providers.length,zipRows:expectedZips.length}}));
 }
}finally{
 await browser.close();
 writeFileSync(out+'/content-delta.json',JSON.stringify({references:report,summary:{pages:report.length,lostGeographicDestinations:report.reduce((n,r)=>n+r.lostGeographicDestinations.length,0),unresolvedAdded:report.reduce((n,r)=>n+r.unresolvedAdded.length,0),changedRows:report.reduce((n,r)=>n+r.changedRows.length,0)}},null,2));
}
assert(report.every(r=>r.unresolvedAdded.length===0),'New internal destinations must resolve. See content delta.');
assert(report.every(r=>r.lostGeographicDestinations.length===0),'Previously linked geographic destinations must remain accessible. See content delta.');
assert(report.every(r=>r.lostZipQualifiedDestinations.length===0),'Previously linked exact ZIP destinations must remain accessible. See content delta.');
assert(report.every(r=>r.evidenceErrors.length===0),'Every original catalog, provider coverage and ZIP fact must survive. See content delta.');
assert(report.every(r=>r.lostOrders.length===0),'Existing plan actions must remain accessible. See content delta.');
// Changed table structure is not a proof of evidence loss. Require editorial review of changed rows
// and removed contextual links before any reference expansion or production promotion.
