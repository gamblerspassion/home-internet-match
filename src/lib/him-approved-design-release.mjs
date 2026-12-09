import {publicationMode} from './him-publication-mode.mjs';
/** Explicit revision approval, not a publication or checkout authorization. */
export const APPROVED_DESIGN_REVISION='premium-2026-12-09';
export const HIM_PRODUCTION_SITE_ID='f19beb5f-234d-4972-9acc-08fd8a0ba56e';
export function approvedDesignReleaseEnabled(env=process.env){
 if(env.HIM_APPROVED_DESIGN_RELEASE!==APPROVED_DESIGN_REVISION)return false;
 if(env.HIM_ORDER_SUBMISSION_ENABLED==='true'||env.I4A_RELEASE_AUTHORIZED==='true')return false;
 try {
  const mode=publicationMode(env);
  if(mode==='production')return env.SITE_ID===HIM_PRODUCTION_SITE_ID&&env.HIM_APPROVED_SITE_ID===HIM_PRODUCTION_SITE_ID;
  // This mode is already restricted by the isolated publication script.
  if(mode==='private-rehearsal')return env.NETLIFY!=='true'&&env.CONTEXT!=='production';
  return false;
 } catch{return false;}
}
