import {approvedDesignReleaseEnabled} from './him-approved-design-release.mjs';
// Explicit private national profile/directory reference flag. No production or live orders.
export function nationalDirectoryEnabled(path,env=process.env){
 if(!approvedDesignReleaseEnabled(env)&&(env.HIM_NATIONAL_DIRECTORY_PREVIEW!=='true'||env.HIM_RESULT_DESIGN_PREVIEW!=='true'||env.HIM_RELEASE_AUTHORIZED==='true'||env.HIM_ORDER_SUBMISSION_ENABLED==='true'||env.CONTEXT==='production'))return false;
 const p=path.replace(/\/+$/,'')||'/';
 return p==='/providers'||p==='/internet-providers'||/^\/provider\/[^/]+$/.test(p);
}
