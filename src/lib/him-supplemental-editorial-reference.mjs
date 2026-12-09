import {approvedDesignReleaseEnabled} from './him-approved-design-release.mjs';
/** Supplemental geography is modeled ZIP evidence, not address-level eligibility. */
import {listSupplementalExpansionPaths,getSupplementalExpansionFamily,supplementalGeography} from './supplemental-local.mjs';
import {resultDesignEnabled} from './him-result-design.mjs';
const families=['state','city','provider-state','provider-city'];
const inventory=listSupplementalExpansionPaths();
const chosen=new Set();
const preferred=['/internet-providers/hawaii','/internet-providers/alaska','/provider/starlink/hawaii','/provider/tmobile-5g/texas','/provider/att-air/new-york-ny','/provider/starlink/anchorage-ak','/provider/tmobile-5g/phoenix-az'];
for(const path of preferred)if(families.includes(getSupplementalExpansionFamily(path)))chosen.add(path);
for(const family of families){
 const paths=inventory.filter(p=>getSupplementalExpansionFamily(p)===family).sort();
 const selected=()=>[...chosen].filter(p=>getSupplementalExpansionFamily(p)===family);
 for(const p of [paths[0],paths[Math.floor(paths.length/2)],paths.at(-1),...paths]){
  if(selected().length>=2)break;
  if(p)chosen.add(p);
 }
}
export const supplementalEditorialReferences=Object.freeze([...chosen]);
const paths=new Set(supplementalEditorialReferences);
export const supplementalEditorialInventory=Object.freeze(inventory.filter(p=>families.includes(getSupplementalExpansionFamily(p))).sort());
const eligible=new Set(supplementalEditorialInventory);
export function supplementalEditorialEnabled(path,env=process.env){
 return (approvedDesignReleaseEnabled(env)||env.HIM_EDITORIAL_REFERENCE_PREVIEW==='true')&&resultDesignEnabled(path,env)&&(approvedDesignReleaseEnabled(env)||env.HIM_EDITORIAL_NATIONWIDE_PREVIEW==='true'?eligible:paths).has(path.replace(/\/+$/,''));
}
export const supplementalEditorialSelection=()=>supplementalEditorialReferences.map(path=>({path,...supplementalGeography(path)}));
