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
