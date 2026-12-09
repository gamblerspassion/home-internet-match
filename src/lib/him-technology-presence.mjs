/** A technology is present when a dated source reports any positive served-location count.
 * No percentage, population, minimum speed or minimum-location cutoff.
 * This is evidence of local presence, never an address-level retail qualification.
 */
import {zipResearchProfile} from './fin-research.mjs';
export const connectionTypes=[['fiber','Fiber'],['cable','Cable'],['fixed_wireless','Home wireless'],['satellite','Satellite'],['dsl','DSL']];
export const positiveReport=n=>Array.isArray(n)&&Number.isFinite(n[2])&&n[2]>0&&Number.isFinite(n[3])&&n[3]>=n[2];
export function summarizeTechnologyPresence(profiles){
 const counts=Object.fromEntries(connectionTypes.map(([t])=>[t,0]));let measured=0;
 for(const p of profiles){if(!p||p.period!=='2025-12-31')continue;measured++;for(const [t] of connectionTypes)if(positiveReport(p.network?.[t]))counts[t]++;}
 return {measured,counts,rows:connectionTypes.filter(([t])=>counts[t]>0).map(([t,name])=>({type:t,name,count:counts[t]}))};
}
const cache=new Map(),zipCache=new Map();
export function technologyPresence(zips){
 const unique=[...new Set(zips)].sort();const key=unique.join(',');
 if(cache.has(key))return cache.get(key);
 const profiles=unique.map(z=>{if(!zipCache.has(z)){const p=zipResearchProfile(z);zipCache.set(z,p?{period:p.period,network:p.network}:null);}return zipCache.get(z);});
 const result=summarizeTechnologyPresence(profiles);if(cache.size>=256)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
}
