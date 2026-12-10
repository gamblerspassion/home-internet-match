import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {listSeoDispositions,getSeoDisposition} from '../src/lib/seo-publication.mjs';
import {routeScope,postal,postalShoppingUrl} from '../src/lib/geographic-scope.mjs';
import {getRouteRecord} from '../src/lib/geographic-routes.mjs';
import {compareNeighborhoodPostalScope} from '../src/lib/him-neighborhood-postal-comparison.mjs';
const records=listSeoDispositions().filter(r=>r.family==='neighborhood'&&['INDEX','NOINDEX_FOLLOW'].includes(r.decision));
const proof=JSON.parse(readFileSync('src/data/geography/verified-neighborhood-overlap.json','utf8')).verified;
const groups=new Map(),identities=new Map(),scopes=new Map(),rows=[],errors=[];
const scope=p=>{if(!scopes.has(p))scopes.set(p,routeScope(p));return scopes.get(p);};
for(const r of records){
 const s=scope(r.path),route=getRouteRecord(r.path);
 if(!s||!s.zips.length||s.family!=='neighborhood'){errors.push({path:r.path,reason:'missing scope'});continue;}
 const zips=[...new Set(s.zips)].sort();
 if(zips.some(z=>postal(z)?.state!==s.state))errors.push({path:r.path,reason:'cross-state ZIP'});
 const verified=proof[s.identity],overlapEvidence=!!verified&&verified[0]===s.name&&verified[1]===s.state&&[...new Set(verified[2])].sort().join(',')===zips.join(',');
 const parent=s.parent?scope(s.parent):null;
 const parentShared=parent?.family==='city'&&parent.state===s.state?zips.filter(z=>parent.zips.includes(z)).length:0;
 const parentComparison=compareNeighborhoodPostalScope(s,parent);
 if(parentShared!==(parentComparison?.shared??0))errors.push({path:r.path,reason:'city comparison count mismatch'});
 const postalKey=s.state+'|'+zips.join(',');
 const identityKey=s.state+'|'+(s.identity||r.path);
 const row={path:r.path,name:s.name,state:s.state,origin:s.origin,decision:r.decision,identity:s.identity||null,parent:s.parent,parentShared,parentComparison,overlapEvidence,zips,postalKey,identityKey,zipDestinations:zips.map(zip=>({zip,href:postalShoppingUrl(zip)})),routeStatus:route?.status};
 rows.push(row);if(!groups.has(postalKey))groups.set(postalKey,[]);groups.get(postalKey).push(row);
 if(!identities.has(identityKey))identities.set(identityKey,[]);identities.get(identityKey).push(row);
}
const grouped=[...groups.values()].sort((a,b)=>b.length-a.length||a[0].postalKey.localeCompare(b[0].postalKey));
const indexed=rows.filter(r=>r.decision==='INDEX');
const indexedGroups=grouped.map(g=>g.filter(r=>r.decision==='INDEX')).filter(g=>g.length);
const byState={};
for(const r of rows){const x=byState[r.state]??={total:0,indexable:0,sharedScope:0,verifiedOverlap:0,withoutCityParentEvidence:0};x.total++;x.indexable+=Number(r.decision==='INDEX');x.sharedScope+=Number(groups.get(r.postalKey).length>1);x.verifiedOverlap+=Number(r.overlapEvidence);x.withoutCityParentEvidence+=Number(!r.parentShared);}
const summary={total:rows.length,indexable:indexed.length,distinctPostalScopes:groups.size,sharedScopePages:rows.filter(r=>groups.get(r.postalKey).length>1).length,indexableDistinctPostalScopes:indexedGroups.length,indexableSharedScopePages:indexedGroups.filter(g=>g.length>1).reduce((n,g)=>n+g.length,0),largestSharedScope:grouped[0]?.length||0,verifiedOverlap:rows.filter(r=>r.overlapEvidence).length,withoutCityParentEvidence:rows.filter(r=>!r.parentShared).length,distinctCityPostalScope:rows.filter(r=>r.parentComparison&&!r.parentComparison.identical).length,identicalCityPostalScope:rows.filter(r=>r.parentComparison?.identical).length,identityGroupsWithMultipleRoutes:[...identities.values()].filter(g=>g.length>1).length,errors,byState};
mkdirSync('evidence/neighborhood-editorial',{recursive:true});
writeFileSync('evidence/neighborhood-editorial/scope-audit.json',JSON.stringify({summary,groups:grouped.map(g=>({postalKey:g[0].postalKey,zips:g[0].zips,count:g.length,indexable:g.filter(r=>r.decision==='INDEX').length,pages:g.map(({postalKey,identityKey,...r})=>r)}))},null,2));
console.log('NEIGHBORHOOD_SCOPE_AUDIT',JSON.stringify(summary));
assert.equal(errors.length,0);assert.equal(rows.length,records.length);
// Overlap proof is association evidence, not independent neighborhood-boundary measurement.
// Do not change publication disposition based on this audit.
