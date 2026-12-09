// Deliberately limited, non-production reference rollout. No changes to public eligibility.
import {resultDesignEnabled} from './him-result-design.mjs';
export const editorialReferences=Object.freeze([
 '/internet-providers/hawaii','/internet-providers/arkansas','/internet-providers/texas',
 '/internet-providers/new-york-ny','/internet-providers/waynesboro-ga','/internet-providers/crater-lake-or',
 '/internet-providers/oh/cincinnati-avondale','/internet-providers/fl/coral-springs-applewood','/internet-providers/fl/coral-springs-arro-condo',
 '/internet-providers/zip/01002','/internet-providers/zip/33067','/internet-providers/zip/33076',
 '/provider/verizon-fios/new-york-ny','/provider/xfinity/waynesboro-ga','/provider/tmobile-fiber/davenport-ia',
 '/provider/frontier/texas','/provider/tmobile-fiber/indiana'
]);
const paths=new Set(editorialReferences);
export function editorialReferenceEnabled(path,env=process.env){return env.HIM_EDITORIAL_REFERENCE_PREVIEW==='true'&&resultDesignEnabled(path,env)&&paths.has(path.replace(/\/+$/,''));}
