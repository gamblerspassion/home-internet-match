import {approvedDesignReleaseEnabled} from './him-approved-design-release.mjs';
// Deliberately limited, non-production reference rollout. No changes to public eligibility.
import {resultDesignEnabled} from './him-result-design.mjs';
import {listTemplatePaths} from './template-market.mjs';
import {listRecoveredCityPaths} from './recovered-city-shopping.mjs';
const requestedReferences=[
 '/internet-providers/hawaii','/internet-providers/arkansas','/internet-providers/texas',
 '/internet-providers/new-york-ny','/internet-providers/waynesboro-ga','/internet-providers/crater-lake-or',
 '/internet-providers/oh/cincinnati-avondale','/internet-providers/fl/coral-springs-applewood','/internet-providers/fl/coral-springs-arro-condo',
 '/internet-providers/ca/san-francisco-seacliff','/internet-providers/al/birmingham-east-birmingham','/internet-providers/az/tucson-antigua-village','/internet-providers/mo/kansas-city-blue-vue-hills','/internet-providers/sc/charleston-navy-yard','/internet-providers/ca/avalon-gardens','/internet-providers/ca/santa-rosa-scenic-brush-creek',
 '/internet-providers/zip/01002','/internet-providers/zip/33067','/internet-providers/zip/33076',
 '/provider/verizon-fios/new-york-ny','/provider/xfinity/waynesboro-ga','/provider/tmobile-fiber/davenport-ia',
 '/provider/frontier/texas','/provider/tmobile-fiber/indiana'
];
const families=['state','city','neighborhood','zip','provider-city','provider-state'];
const inventory=Object.fromEntries(families.map(f=>[f,[...new Set([...listTemplatePaths(f),...(f==='city'?listRecoveredCityPaths():[])])].sort()]));
const available=new Set(Object.values(inventory).flat());
const chosen=new Set(requestedReferences.filter(p=>available.has(p)));
const targets={state:3,city:3,neighborhood:10,zip:3,'provider-city':3,'provider-state':2};
const preferred={state:['/internet-providers/california','/internet-providers/florida','/internet-providers/ohio'],city:['/internet-providers/phoenix-az','/internet-providers/atlanta-ga','/internet-providers/davenport-ia'],neighborhood:['/internet-providers/oh/cincinnati-avondale'],zip:['/internet-providers/zip/45238','/internet-providers/zip/47170'],'provider-city':['/provider/spectrum/cincinnati-oh','/provider/att-fiber/dallas-tx','/provider/xfinity/chicago-il'],'provider-state':['/provider/spectrum/ohio','/provider/att-fiber/texas']};
for(const f of families){
 const present=()=>inventory[f].filter(p=>chosen.has(p)).length;
 for(const p of [...preferred[f],...inventory[f].filter((_,i)=>i%Math.max(1,Math.floor(inventory[f].length/12))===0),...inventory[f]]){
  if(present()>=targets[f])break;
  if(inventory[f].includes(p))chosen.add(p);
 }
}
export const editorialReferences=Object.freeze([...chosen]);
export const editorialReferenceSelection=Object.freeze({requested:requestedReferences,selected:editorialReferences,unavailable:requestedReferences.filter(p=>!available.has(p)),byFamily:Object.fromEntries(families.map(f=>[f,inventory[f].filter(p=>chosen.has(p))]))});
const paths=new Set(editorialReferences);
export const editorialInventory=Object.freeze([...available].sort());
export function editorialReferenceEnabled(path,env=process.env){return (approvedDesignReleaseEnabled(env)||env.HIM_EDITORIAL_REFERENCE_PREVIEW==='true')&&resultDesignEnabled(path,env)&&(approvedDesignReleaseEnabled(env)||env.HIM_EDITORIAL_NATIONWIDE_PREVIEW==='true'?available:paths).has(path.replace(/\/+$/,''));}
