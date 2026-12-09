import assert from 'node:assert/strict';
import {resultDesignEnabled} from '../src/lib/him-result-design.mjs';
import {test} from 'node:test';
test('result preview only covers intended families and cannot enable production',()=>{
const e={HIM_RESULT_DESIGN_PREVIEW:'true'};
for(const p of ['/internet-providers/ohio/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/','/internet-providers/zip/01002/','/zip-results/','/check-availability/','/provider/spectrum/','/provider/spectrum/ohio/','/provider/spectrum/cincinnati-oh/','/compare/spectrum-vs-brightspeed/','/compare/','/providers/'])assert(resultDesignEnabled(p,e),p);
for(const p of ['/','/internet-providers/','/blog/','/deals/','/privacy/','/cheap-internet/'])assert(!resultDesignEnabled(p,e),p);
for(const flags of [{HIM_RELEASE_AUTHORIZED:'true'},{HIM_ORDER_SUBMISSION_ENABLED:'true'},{CONTEXT:'production'}])assert(!resultDesignEnabled('/zip-results/',{...e,...flags}));
assert(!resultDesignEnabled('/zip-results/',{}));
});

import {matchColumns,matchRowSizes} from '../src/lib/result-match-layout.mjs';
test('balanced matching grid',()=>{assert.equal(matchColumns(0),1);assert.equal(matchColumns(1),1);assert.equal(matchColumns(4),4);assert.equal(matchColumns(5),3);assert.equal(matchColumns(6),3);assert.equal(matchColumns(8),4);assert.equal(matchColumns(9),3);});

import {editorialNetworkLeaders,editorialNetworkGroups} from '../src/lib/him-editorial-network-leaders.mjs';
test('editorial chart features one true leading record per technology',()=>{const rows=[['Satellite A',0,0,'satellite',100,100,100],['Satellite B',0,0,'satellite',100,100,100],['Fiber A',0,0,'fiber',20,20,100],['Cable A',0,0,'cable',95,95,100],['Fiber B',0,0,'fiber',30,30,100],['Wireless A',0,0,'fixed_wireless',60,60,100],['Invalid',0,0,'fiber',101,101,100]];assert.deepEqual(editorialNetworkLeaders(rows).map(r=>r[0]),['Fiber B','Cable A','Wireless A','Satellite A']);assert.equal(editorialNetworkLeaders([]).length,0);});

import {summarizeTechnologyPresence,technologyPresence} from '../src/lib/him-technology-presence.mjs';
test('no minimum footprint or location count: all five positive technologies are included',()=>{const network=Object.fromEntries(['fiber','cable','fixed_wireless','satellite','dsl'].map(t=>[t,['Example',0.0001,1,1000000]]));const r=summarizeTechnologyPresence([{period:'2025-12-31',network},{period:'2025-12-31',network:{fiber:['None',0,0,100]}}]);assert.equal(r.measured,2);assert.equal(r.rows.length,5);assert(r.rows.every(v=>v.count===1));assert.equal(summarizeTechnologyPresence([{period:'2025-12-31',network:{fiber:['None',0,0,100]}}]).rows.length,0);assert(technologyPresence(['01002']).rows.some(v=>v.type==='fiber'));});

test('all positive reporting names remain discoverable, even a single served location rounded to zero percent',()=>{const rows=[['Big Fiber',0,0,'fiber',99,9900,10000],['Tiny Fiber',0,0,'fiber',0,1,10000],['Zero Fiber',0,0,'fiber',0,0,10000],['Tiny Wireless',0,0,'fixed_wireless',.01,1,10000]];assert.deepEqual(editorialNetworkGroups(rows).map(g=>[g.type,g.names]),[['fiber',['Big Fiber','Tiny Fiber']],['fixed_wireless',['Tiny Wireless']]]);});

import {additionalProviderRows,cardModel} from '../src/lib/additional-provider-model.mjs';
test('positive reports outside featured inventory get official discovery links without invented offers',()=>{const names=[['Metronet Holdings','fiber'],['Frontier','fiber'],['Texas Windstream, Inc.','fiber'],['AT&T','fiber'],['Optimum','cable'],['Xfinity','fiber']];const network=names.map(([name,t])=>[name,name,0,t,.01,1,10000,'2025-12-31']);const cards=additionalProviderRows({network},[]).map(cardModel);assert.equal(cards.length,6);assert(cards.every(c=>c.discoveryOnly&&c.url.startsWith('https://')&&!c.plans.length&&c.price===null));assert.equal(additionalProviderRows({network},[],['tmobile-fiber','frontier','kinetic','att-fiber','optimum','xfinity']).length,0);});

test('adaptive match rows always fill the layout without reordering or artificial slots',()=>{for(let n=0;n<=100;n++)for(const capacity of [1,2,3,4]){const rows=matchRowSizes(n,capacity);assert.equal(rows.reduce((a,b)=>a+b,0),n);assert(rows.every(r=>r>=1&&r<=capacity));if(rows.length)assert(Math.max(...rows)-Math.min(...rows)<=1);}assert.deepEqual(matchRowSizes(1,4),[1]);assert.deepEqual(matchRowSizes(5,4),[3,2]);assert.deepEqual(matchRowSizes(7,4),[4,3]);assert.deepEqual(matchRowSizes(8,4),[4,4]);assert.deepEqual(matchRowSizes(10,4),[4,3,3]);});
