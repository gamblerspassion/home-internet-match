import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {editorialReferences} from '../src/lib/him-editorial-reference.mjs';
import {listRenderablePaths} from '../src/lib/seo-publication.mjs';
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
    return {editorial:!!main.querySelector('.him-editorial-v2'),links,rows,headings:[...main.querySelectorAll('h1,h2,h3')].map(h=>h.textContent.trim().replace(/\s+/g,' ')),canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href'),title:doc.title,description:doc.querySelector('meta[name=description]')?.getAttribute('content')};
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
  const newRows=new Set(after.rows.map(r=>JSON.stringify(r)));
  const changedRows=before.rows.filter(r=>!newRows.has(JSON.stringify(r)));
  report.push({path,before:{links:prior.size,rows:before.rows.length,headings:before.headings},after:{links:next.size,rows:after.rows.length,headings:after.headings},removed,added,unresolvedAdded,lostGeographicDestinations,lostZipQualifiedDestinations,changedRows});
  console.log('EDITORIAL_CONTENT',JSON.stringify({path,removed:removed.length,added:added.length,lostGeographicDestinations:lostGeographicDestinations.length,unresolvedAdded:unresolvedAdded.length,changedRows:changedRows.length}));
 }
}finally{
 await browser.close();
 writeFileSync(out+'/content-delta.json',JSON.stringify({references:report,summary:{pages:report.length,lostGeographicDestinations:report.reduce((n,r)=>n+r.lostGeographicDestinations.length,0),unresolvedAdded:report.reduce((n,r)=>n+r.unresolvedAdded.length,0),changedRows:report.reduce((n,r)=>n+r.changedRows.length,0)}},null,2));
}
assert(report.every(r=>r.unresolvedAdded.length===0),'New internal destinations must resolve. See content delta.');
assert(report.every(r=>r.lostGeographicDestinations.length===0),'Previously linked geographic destinations must remain accessible. See content delta.');
assert(report.every(r=>r.lostZipQualifiedDestinations.length===0),'Previously linked exact ZIP destinations must remain accessible. See content delta.');
// Changed table structure is not a proof of evidence loss. Require editorial review of changed rows
// and removed contextual links before any reference expansion or production promotion.
