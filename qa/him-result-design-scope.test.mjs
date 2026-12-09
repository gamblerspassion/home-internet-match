import assert from 'node:assert/strict';
import {resultDesignEnabled} from '../src/lib/him-result-design.mjs';
import {test} from 'node:test';
test('result preview only covers intended families and cannot enable production',()=>{
const e={HIM_RESULT_DESIGN_PREVIEW:'true'};
for(const p of ['/internet-providers/ohio/','/internet-providers/cincinnati-oh/','/internet-providers/oh/cincinnati-avondale/','/internet-providers/zip/01002/','/zip-results/','/check-availability/','/provider/spectrum/','/provider/spectrum/ohio/','/provider/spectrum/cincinnati-oh/','/compare/spectrum-vs-brightspeed/','/providers/'])assert(resultDesignEnabled(p,e),p);
for(const p of ['/','/internet-providers/','/blog/','/deals/','/compare/','/privacy/','/cheap-internet/'])assert(!resultDesignEnabled(p,e),p);
for(const flags of [{HIM_RELEASE_AUTHORIZED:'true'},{HIM_ORDER_SUBMISSION_ENABLED:'true'},{CONTEXT:'production'}])assert(!resultDesignEnabled('/zip-results/',{...e,...flags}));
assert(!resultDesignEnabled('/zip-results/',{}));
});

import {matchColumns} from '../src/lib/result-match-layout.mjs';
test('balanced matching grid',()=>{assert.equal(matchColumns(0),1);assert.equal(matchColumns(1),1);assert.equal(matchColumns(4),4);assert.equal(matchColumns(5),3);assert.equal(matchColumns(6),3);assert.equal(matchColumns(8),4);assert.equal(matchColumns(9),3);});

import {editorialNetworkLeaders} from '../src/lib/him-editorial-network-leaders.mjs';
test('editorial chart features one true leading record per technology',()=>{const rows=[['Satellite A',0,0,'satellite',100],['Satellite B',0,0,'satellite',100],['Fiber A',0,0,'fiber',20],['Cable A',0,0,'cable',95],['Fiber B',0,0,'fiber',30],['Wireless A',0,0,'fixed_wireless',60],['Invalid',0,0,'fiber',101]];assert.deepEqual(editorialNetworkLeaders(rows).map(r=>r[0]),['Fiber B','Cable A','Wireless A','Satellite A']);assert.equal(editorialNetworkLeaders([]).length,0);});

import {summarizeTechnologyPresence,technologyPresence} from '../src/lib/him-technology-presence.mjs';
test('no minimum footprint or location count: all five positive technologies are included',()=>{const network=Object.fromEntries(['fiber','cable','fixed_wireless','satellite','dsl'].map(t=>[t,['Example',0.0001,1,1000000]]));const r=summarizeTechnologyPresence([{period:'2025-12-31',network},{period:'2025-12-31',network:{fiber:['None',0,0,100]}}]);assert.equal(r.measured,2);assert.equal(r.rows.length,5);assert(r.rows.every(v=>v.count===1));assert.equal(summarizeTechnologyPresence([{period:'2025-12-31',network:{fiber:['None',0,0,100]}}]).rows.length,0);assert(technologyPresence(['01002']).rows.some(v=>v.type==='fiber'));});
