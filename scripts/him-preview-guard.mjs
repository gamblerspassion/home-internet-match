import {requireBuild,publicationMode} from '../src/lib/him-publication-mode.mjs';
import {approvedDesignReleaseEnabled,HIM_PRODUCTION_SITE_ID} from '../src/lib/him-approved-design-release.mjs';
requireBuild();
// Never replace the live site with a legacy-design or crawler-blocked preview.
if(process.env.NETLIFY==='true'&&process.env.CONTEXT==='production'&&process.env.SITE_ID===HIM_PRODUCTION_SITE_ID){
 if(publicationMode()!=='production'||!approvedDesignReleaseEnabled())throw Error('Home Internet Match production requires the approved design and public release configuration');
}
