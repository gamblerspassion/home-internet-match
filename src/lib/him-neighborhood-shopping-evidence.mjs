/** Neighborhood research is postal evidence, not measured polygon coverage. */
import {routeScope,postal,postalShoppingUrl,exactLookupUrl} from './geographic-scope.mjs';
import {getSeoDisposition} from './seo-publication.mjs';
import {getSupplementalMarket} from './supplemental-market.mjs';
export function neighborhoodShoppingEvidence(path){
 const scope=routeScope(path);if(scope?.family!=='neighborhood')return null;
 const parent=scope.parent?routeScope(scope.parent):null;
 const shared=parent?.family==='city'&&parent.state===scope.state?scope.zips.filter(z=>parent.zips.includes(z)):[];
 const parentLink=shared.length&&['INDEX','NOINDEX_FOLLOW'].includes(getSeoDisposition(parent.path)?.decision)?{path:parent.path,name:parent.name,shared:shared.length}:null;
 const rows=scope.zips.map(zip=>{
  const p=postal(zip);if(!p||p.state!==scope.state)throw Error('Invalid neighborhood ZIP '+path+' '+zip);
  const supplemental=getSupplementalMarket([zip]);
  return {zip,postalName:p.name,href:postalShoppingUrl(zip),lookup:exactLookupUrl(zip),wired:p.commercial.map(v=>({slug:v.slug,technologies:v.technologies})),supplemental:supplemental.map(v=>v.slug),fiber:p.commercial.filter(v=>v.technologies.includes('fiber')).length};
 });
 return {name:scope.name,state:scope.state,parent:parentLink,rows,kind:rows.length===1?'single-zip':'multi-zip'};
}
