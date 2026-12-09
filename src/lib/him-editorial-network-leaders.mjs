/** Exact positive reporting records only. Coverage percentage never gates discovery. */
const valid=r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0].trim()&&Number.isFinite(r[4])&&r[4]>=0&&r[4]<=100&&Number.isFinite(r[5])&&r[5]>0&&Number.isFinite(r[6])&&r[6]>=r[5];
const types=['fiber','cable','fixed_wireless','satellite','dsl'];
export function editorialNetworkGroups(records){
 const ranked=records.filter(valid).sort((a,b)=>b[4]-a[4]||b[5]-a[5]||String(a[0]).localeCompare(String(b[0])));
 return types.map(type=>{const rows=ranked.filter(r=>r[3]===type);const names=[...new Set(rows.map(r=>r[0]))];return {type,leader:rows[0],names};}).filter(g=>g.leader);
}
export function editorialNetworkLeaders(records){return editorialNetworkGroups(records).map(g=>g.leader);}
