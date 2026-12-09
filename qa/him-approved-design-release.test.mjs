import {test} from 'node:test';
import assert from 'node:assert/strict';
import {approvedDesignReleaseEnabled,APPROVED_DESIGN_REVISION,HIM_PRODUCTION_SITE_ID} from '../src/lib/him-approved-design-release.mjs';
import {listViasatExpansionPaths} from '../src/lib/supplemental-local.mjs';
import {publicationMode} from '../src/lib/him-publication-mode.mjs';
import {resultDesignEnabled} from '../src/lib/him-result-design.mjs';
import {editorialInventory,editorialReferenceEnabled} from '../src/lib/him-editorial-reference.mjs';
import {supplementalEditorialInventory,supplementalEditorialEnabled} from '../src/lib/him-supplemental-editorial-reference.mjs';
import {nationalDirectoryEnabled} from '../src/lib/him-national-directory-preview.mjs';
import {SITE_ORIGIN} from '../src/lib/site-identity.mjs';
const approval={HIM_APPROVED_DESIGN_RELEASE:APPROVED_DESIGN_REVISION};
const production={HIM_RELEASE_AUTHORIZED:'true',NETLIFY:'true',CONTEXT:'production',URL:SITE_ORIGIN,SITE_ID:HIM_PRODUCTION_SITE_ID,HIM_APPROVED_SITE_ID:HIM_PRODUCTION_SITE_ID};
const rehearsal={HIM_PRIVATE_PUBLICATION_REHEARSAL:'true'};
test('approval does not itself authorize publication or change default preview',()=>{
 assert.equal(publicationMode(approval),'preview');
 assert(!approvedDesignReleaseEnabled(approval));
 assert(!resultDesignEnabled('/zip-results/',approval));
 assert(!approvedDesignReleaseEnabled(production));
 assert(!resultDesignEnabled('/zip-results/',production));
});
test('only independently authorized exact project or isolated rehearsal uses accepted design',()=>{
 for(const e of [{...approval,...production},{...approval,...rehearsal}]){
  assert(approvedDesignReleaseEnabled(e));
  assert(resultDesignEnabled('/zip-results/',e));
  assert(!resultDesignEnabled('/',e));
  assert(nationalDirectoryEnabled('/providers/',e));
  assert(nationalDirectoryEnabled('/internet-providers/',e));
  assert(editorialInventory.every(p=>editorialReferenceEnabled(p,e)));
  assert(supplementalEditorialInventory.every(p=>supplementalEditorialEnabled(p,e)));
  assert.equal(editorialInventory.length,36126);
  assert.equal(supplementalEditorialInventory.length,19938+listViasatExpansionPaths().filter(p=>p!=='/provider/viasat').length);
 }
});
test('wrong site, domain, revision, mixed release or order flags fail closed',()=>{
 for(const overrides of [{SITE_ID:'different-site'},{HIM_APPROVED_SITE_ID:'different-site'},{URL:'https://internet-4-all.com'},{NETLIFY:'false'},{CONTEXT:'deploy-preview'},{HIM_APPROVED_DESIGN_RELEASE:'unapproved'},{HIM_PRIVATE_PUBLICATION_REHEARSAL:'true'},{I4A_RELEASE_AUTHORIZED:'true'},{HIM_ORDER_SUBMISSION_ENABLED:'true'}]){
  const e={...approval,...production,...overrides,HIM_RESULT_DESIGN_PREVIEW:'true',HIM_EDITORIAL_REFERENCE_PREVIEW:'true',HIM_NATIONAL_DIRECTORY_PREVIEW:'true'};
  assert(!approvedDesignReleaseEnabled(e),JSON.stringify(overrides));
  assert(!resultDesignEnabled('/zip-results/',e));
  assert(!nationalDirectoryEnabled('/providers/',e));
 }
 for(const overrides of [{NETLIFY:'true'},{CONTEXT:'production'},{HIM_ORDER_SUBMISSION_ENABLED:'true'},{I4A_RELEASE_AUTHORIZED:'true'}])assert(!approvedDesignReleaseEnabled({...approval,...rehearsal,...overrides}));
});
console.log('APPROVED_DESIGN_RELEASE_INVENTORY',JSON.stringify({original:editorialInventory.length,supplemental:supplementalEditorialInventory.length,revision:APPROVED_DESIGN_REVISION}));
