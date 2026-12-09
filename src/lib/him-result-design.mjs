import {approvedDesignReleaseEnabled} from './him-approved-design-release.mjs';
// Explicit preview opt-in. Publication and order-enabled contexts remain excluded.
export function resultDesignEnabled(path,env=process.env){
 if(!approvedDesignReleaseEnabled(env)&&(env.HIM_RESULT_DESIGN_PREVIEW!=='true'||env.HIM_RELEASE_AUTHORIZED==='true'||env.HIM_ORDER_SUBMISSION_ENABLED==='true'||env.CONTEXT==='production'))return false;
 const p=path.replace(/\/+$/,'')||'/';
 return p==='/zip-results'||p==='/check-availability'||p==='/providers'||p==='/compare'||/^\/internet-providers\/.+/.test(p)||/^\/provider\/[^/]+(?:\/[^/]+)?$/.test(p)||/^\/compare\/[^/]+$/.test(p);
}
